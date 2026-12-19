import { access, copyFile, mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createEmbeddings, defaultEmbeddingModel } from '../model-client.js';
import { knowledgeStoreFromEnvironment } from '../knowledge-store.js';

const root = fileURLToPath(new URL('../', import.meta.url));

async function loadLocalEnvironment(filePath) {
  try {
    const source = await readFile(filePath, 'utf8');
    for (const rawLine of source.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const separator = line.indexOf('=');
      if (separator < 1) continue;
      const key = line.slice(0, separator).trim();
      let value = line.slice(separator + 1).trim();
      if (!/^[A-Z_][A-Z0-9_]*$/i.test(key)) continue;
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      if (process.env[key] === undefined) process.env[key] = value;
    }
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
}

function parseOptions(args) {
  const dryRun = args.includes('--dry-run');
  const limitIndex = args.indexOf('--limit-documents');
  const limitValue = limitIndex >= 0 ? Number(args[limitIndex + 1]) : Infinity;
  if (limitIndex >= 0 && (!Number.isInteger(limitValue) || limitValue < 1)) throw new Error('--limit-documents requires a positive integer');
  const knowledgeBaseIndex = args.indexOf('--knowledge-base');
  const knowledgeBaseId = knowledgeBaseIndex >= 0 ? args[knowledgeBaseIndex + 1] : undefined;
  if (knowledgeBaseIndex >= 0 && (!knowledgeBaseId || knowledgeBaseId.startsWith('--'))) throw new Error('--knowledge-base requires an ID');
  const allowed = new Set(['--dry-run', '--limit-documents', '--knowledge-base']);
  const unknown = args.filter((argument) => argument.startsWith('--') && !allowed.has(argument));
  if (unknown.length) throw new Error(`Unknown option: ${unknown[0]}`);
  return { dryRun, limit: limitValue, knowledgeBaseId };
}

async function createEmbeddingsWithRetry(model, texts) {
  const embeddings = [];
  for (let index = 0; index < texts.length; index += 20) {
    let attempt = 0;
    while (true) {
      try {
        embeddings.push(...await createEmbeddings(model, texts.slice(index, index + 20)));
        break;
      } catch (error) {
        if (!error.retryable || attempt >= 3) throw error;
        await new Promise((resolve) => setTimeout(resolve, 1000 * (2 ** attempt)));
        attempt += 1;
      }
    }
  }
  return embeddings;
}

function chunksByDocument(chunks) {
  const result = new Map();
  for (const chunk of chunks) {
    const group = result.get(chunk.documentId) || [];
    group.push(chunk);
    result.set(chunk.documentId, group);
  }
  for (const group of result.values()) group.sort((left, right) => left.index - right.index);
  return result;
}

async function reindexHybridStore(store, targetModel, { dryRun, limit, knowledgeBaseId }) {
  const bases = await store.listKnowledgeBases();
  const documentsById = new Map();
  const allChunks = [];
  for (const base of bases) {
    if (knowledgeBaseId && base.id !== knowledgeBaseId) continue;
    const status = await store.status(base.id);
    for (const document of status.documents) documentsById.set(document.id, document);
    if (status.chunks) allChunks.push(...await store.chunksWithEmbeddings({ knowledgeBaseId: base.id, limit: status.chunks }));
  }

  const groups = chunksByDocument(allChunks);
  const pending = [...groups.entries()].filter(([, chunks]) => chunks.some((chunk) => chunk.embeddingModel !== targetModel));
  pending.sort((left, right) => left[1].length - right[1].length);
  const pendingChunks = pending.reduce((count, [, chunks]) => count + chunks.length, 0);
  console.log(`STORE=mysql documents=${documentsById.size} chunks=${allChunks.length} target=${targetModel}`);
  console.log(`PENDING documents=${pending.length} chunks=${pendingChunks}`);
  if (dryRun) return;

  const work = pending.slice(0, limit);
  for (let index = 0; index < work.length; index += 1) {
    const [documentId, chunks] = work[index];
    const embeddings = await createEmbeddingsWithRetry(targetModel, chunks.map((chunk) => chunk.content));
    await store.replaceDocumentEmbeddings(documentId, targetModel, embeddings);
    console.log(`REINDEXED document=${index + 1}/${work.length} chunks=${chunks.length}`);
  }
  console.log(`COMPLETE reindexed=${work.length} remaining=${pending.length - work.length}`);
}

async function reindexJsonStore(targetModel, { dryRun, limit, knowledgeBaseId }) {
  const sourcePath = join(root, 'data', 'knowledge-base.json');
  const data = JSON.parse(await readFile(sourcePath, 'utf8'));
  const groups = chunksByDocument(data.chunks || []);
  const documentsById = new Map((data.documents || []).map((document) => [document.id, document]));
  const pending = [...groups.entries()].filter(([documentId, chunks]) => {
    const document = documentsById.get(documentId);
    const inSelectedBase = !knowledgeBaseId || (document?.knowledgeBaseId || 'default') === knowledgeBaseId;
    return inSelectedBase && chunks.some((chunk) => chunk.embeddingModel !== targetModel);
  });
  pending.sort((left, right) => left[1].length - right[1].length);
  const pendingChunks = pending.reduce((count, [, chunks]) => count + chunks.length, 0);
  console.log(`STORE=json documents=${documentsById.size} chunks=${data.chunks?.length || 0} target=${targetModel}`);
  console.log(`PENDING documents=${pending.length} chunks=${pendingChunks}`);
  if (dryRun) return;

  const work = pending.slice(0, limit);
  for (let index = 0; index < work.length; index += 1) {
    const [documentId, chunks] = work[index];
    const embeddings = await createEmbeddingsWithRetry(targetModel, chunks.map((chunk) => chunk.content));
    chunks.forEach((chunk, chunkIndex) => {
      chunk.embedding = embeddings[chunkIndex];
      chunk.embeddingModel = targetModel;
    });
    const document = documentsById.get(documentId);
    if (document) document.embeddingModel = targetModel;
    console.log(`REINDEXED document=${index + 1}/${work.length} chunks=${chunks.length}`);
  }

  if (work.length) {
    const backupDir = join(root, '.local', 'backups');
    const backupPath = join(backupDir, `knowledge-base-before-${targetModel}.json`);
    const temporaryPath = `${sourcePath}.reindex.tmp`;
    const swapPath = `${sourcePath}.before-reindex-${Date.now()}`;
    await mkdir(backupDir, { recursive: true });
    try { await access(backupPath); } catch { await copyFile(sourcePath, backupPath); }
    await writeFile(temporaryPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    await rename(sourcePath, swapPath);
    try {
      await rename(temporaryPath, sourcePath);
    } catch (error) {
      await rename(swapPath, sourcePath);
      throw error;
    }
    await unlink(swapPath);
  }
  console.log(`COMPLETE reindexed=${work.length} remaining=${pending.length - work.length}`);
}

await loadLocalEnvironment(join(root, '.env.local'));
const options = parseOptions(process.argv.slice(2));
const targetModel = defaultEmbeddingModel();
const store = knowledgeStoreFromEnvironment(root);
let hybridAvailable = false;
try {
  await store.init();
  hybridAvailable = true;
} catch (error) {
  console.warn(`MySQL unavailable; using JSON storage (${error.code || error.message})`);
} finally {
  if (!hybridAvailable) await store.close();
}

try {
  if (hybridAvailable) await reindexHybridStore(store, targetModel, options);
  else await reindexJsonStore(targetModel, options);
} finally {
  await store.close();
}
