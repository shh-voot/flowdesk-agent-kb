import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, unlink, rename } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { basename, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_KNOWLEDGE_BASE_ID, knowledgeStoreFromEnvironment } from './knowledge-store.js';
import { apiBaseUrl, createEmbeddings, defaultEmbeddingModel, defaultLanguageModel, defaultRerankModel, embedInBatches, isConfigured, isRerankConfigured, rerank, requestJson } from './model-client.js';
import { createRunStore } from './run-store.js';
import { createRunBus } from './run-bus.js';
import { createWorkflowEngine } from './workflow-engine.js';

const root = fileURLToPath(new URL('.', import.meta.url));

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
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      if (process.env[key] === undefined) process.env[key] = value;
    }
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
}

await loadLocalEnvironment(join(root, '.env.local'));

const dataDir = join(root, 'data');
const workflowFile = join(dataDir, 'workflow.json');
const workflowsFile = join(dataDir, 'workflows.json');
const knowledgeFile = join(dataDir, 'knowledge-base.json');
const uploadsDir = join(dataDir, 'uploads');
const port = Number(process.argv[2] || process.env.PORT || 4176);
let knowledgeCache = null;
let hybridKnowledgeStore = null;

const runStore = createRunStore(root);
const runBus = createRunBus();
const workflowEngine = createWorkflowEngine({ runStore, runBus });

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
};

function sendJson(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(value));
}

async function readBody(request) {
  // 按字节收集再统一解码：body += chunk 的隐式 utf8 解码会把切在多字节序列中间的
  // chunk 变成替换字符，中文请求体（工作流保存、LLM prompt）必坏。
  const chunks = [];
  let total = 0;
  for await (const chunk of request) {
    total += chunk.length;
    if (total > 24_000_000) throw new Error('request too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

async function readKnowledgeBase() {
  if (knowledgeCache) return knowledgeCache;
  let raw = null;
  try {
    raw = await readFile(knowledgeFile, 'utf8');
  } catch (error) {
    // 只有「文件不存在」才允许落到空知识库；读失败/损坏必须抛出，
    // 否则下一次写入会用空数据覆盖整个 knowledge-base.json。
    if (error?.code !== 'ENOENT') throw error;
  }
  if (raw !== null) {
    const data = JSON.parse(raw);
    const knowledgeBases = Array.isArray(data.knowledgeBases) && data.knowledgeBases.length
      ? data.knowledgeBases
      : [{ id: DEFAULT_KNOWLEDGE_BASE_ID, name: '我的知识库', description: '默认知识库', color: '#8CCDC6', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }];
    const documents = (Array.isArray(data.documents) ? data.documents : []).map((item) => ({ ...item, knowledgeBaseId: item.knowledgeBaseId || DEFAULT_KNOWLEDGE_BASE_ID }));
    knowledgeCache = { knowledgeBases, documents, chunks: Array.isArray(data.chunks) ? data.chunks : [] };
  } else {
    const now = new Date().toISOString();
    knowledgeCache = {
      knowledgeBases: [{ id: DEFAULT_KNOWLEDGE_BASE_ID, name: '我的知识库', description: '默认知识库', color: '#8CCDC6', createdAt: now, updatedAt: now }],
      documents: [],
      chunks: [],
    };
  }
  return knowledgeCache;
}

async function writeKnowledgeBase(data) {
  await mkdir(dataDir, { recursive: true });
  await writeFile(knowledgeFile, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  knowledgeCache = data;
}

function normalizeText(text) {
  return String(text || '').replace(/\r\n?/g, '\n').replace(/[\t ]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

function chunkText(text, size = 850, overlap = 120) {
  const normalized = normalizeText(text);
  if (!normalized) return [];
  const chunks = [];
  let start = 0;
  while (start < normalized.length) {
    let end = Math.min(normalized.length, start + size);
    if (end < normalized.length) {
      const boundary = Math.max(normalized.lastIndexOf('\n', end), normalized.lastIndexOf('。', end), normalized.lastIndexOf('；', end));
      if (boundary > start + size * 0.55) end = boundary + 1;
    }
    const content = normalized.slice(start, end).trim();
    if (content) chunks.push(content);
    if (end >= normalized.length) break;
    start = Math.max(start + 1, end - overlap);
  }
  return chunks;
}

async function extractDocumentText(payload) {
  const extension = extname(payload.name || '').toLowerCase();
  if (payload.encoding === 'text') return normalizeText(payload.content);
  const buffer = Buffer.from(payload.content || '', 'base64');
  if (!buffer.length) throw new Error('文件内容为空');
  if (extension === '.pdf') {
    const pdfModule = await import('pdf-parse/lib/pdf-parse.js');
    const parsePdf = pdfModule.default || pdfModule;
    const result = await parsePdf(buffer);
    return normalizeText(result.text);
  }
  if (extension === '.docx') {
    const mammothModule = await import('mammoth');
    const mammoth = mammothModule.default || mammothModule;
    const result = await mammoth.extractRawText({ buffer });
    return normalizeText(result.value);
  }
  throw new Error('仅支持 PDF、DOCX、TXT、MD、CSV 和 JSON 文件');
}


function cosineSimilarity(left, right) {
  if (!left?.length || left.length !== right?.length) return -1;
  let dot = 0, leftNorm = 0, rightNorm = 0;
  for (let index = 0; index < left.length; index += 1) { dot += left[index] * right[index]; leftNorm += left[index] ** 2; rightNorm += right[index] ** 2; }
  return dot / (Math.sqrt(leftNorm) * Math.sqrt(rightNorm) || 1);
}

function publicDocument(documentItem) {
  return { id: documentItem.id, knowledgeBaseId: documentItem.knowledgeBaseId || DEFAULT_KNOWLEDGE_BASE_ID, name: documentItem.name, extension: documentItem.extension, chunks: documentItem.chunks, embeddingModel: documentItem.embeddingModel, createdAt: documentItem.createdAt };
}

function publicKnowledgeBase(item, documents = [], chunks = []) {
  const baseDocuments = documents.filter((documentItem) => (documentItem.knowledgeBaseId || DEFAULT_KNOWLEDGE_BASE_ID) === item.id);
  const documentIds = new Set(baseDocuments.map((documentItem) => documentItem.id));
  return {
    id: item.id,
    name: item.name,
    description: item.description || '',
    color: item.color || '#8CCDC6',
    documents: baseDocuments.length,
    chunks: chunks.filter((chunk) => documentIds.has(chunk.documentId)).length,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

async function persistKnowledgeDocument(payload, text) {
  const knowledgeBaseId = String(payload.knowledgeBaseId || DEFAULT_KNOWLEDGE_BASE_ID);
  const embeddingModel = payload.embeddingModel && payload.embeddingModel !== 'auto'
    ? String(payload.embeddingModel)
    : defaultEmbeddingModel();
  const kb = hybridKnowledgeStore ? null : await readKnowledgeBase();
  if (hybridKnowledgeStore) {
    if (!await hybridKnowledgeStore.knowledgeBaseExists(knowledgeBaseId)) throw new Error('目标知识库不存在');
  } else if (!kb.knowledgeBases.some((item) => item.id === knowledgeBaseId)) {
    throw new Error('目标知识库不存在');
  }

  if (String(text || '').trim().length < 2) throw new Error('文件中没有可索引的文本');
  const pieces = chunkText(text);
  if (!pieces.length) throw new Error('文件中没有可索引的文本');
  if (pieces.length > 500) throw new Error('单个文件切块超过 500，请拆分文件后上传');
  const embeddings = await embedInBatches(embeddingModel, pieces);
  const documentId = crypto.randomUUID();
  const originalName = String(payload.name || '').trim().slice(0, 180) || '未命名文件';
  const extension = extname(originalName).slice(1).toUpperCase() || 'TXT';
  const safeName = basename(originalName).replace(/[^\p{L}\p{N}._-]+/gu, '_');
  const storageName = `${documentId}-${safeName || 'document.txt'}`;
  const createdAt = new Date().toISOString();
  const documentItem = { id: documentId, knowledgeBaseId, name: originalName, storageName, extension, chunks: pieces.length, embeddingModel, createdAt };
  const chunkIds = pieces.map(() => crypto.randomUUID());
  const originalBuffer = payload.encoding === 'text'
    ? Buffer.from(payload.content || '', 'utf8')
    : Buffer.from(payload.content || '', 'base64');
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(join(uploadsDir, storageName), originalBuffer);
  try {
    if (hybridKnowledgeStore) {
      await hybridKnowledgeStore.addDocument(documentItem, pieces, embeddings, chunkIds);
    } else {
      kb.documents.push(documentItem);
      pieces.forEach((content, index) => kb.chunks.push({ id: chunkIds[index], documentId, index, content, embeddingModel, embedding: embeddings[index] }));
      const collection = kb.knowledgeBases.find((item) => item.id === knowledgeBaseId);
      if (collection) collection.updatedAt = createdAt;
      await writeKnowledgeBase(kb);
    }
  } catch (error) {
    try { await unlink(join(uploadsDir, storageName)); } catch {}
    throw error;
  }
  return { documentId, chunks: pieces.length, embeddingModel };
}

async function persistKnowledgeBatch(payload) {
  if (!Array.isArray(payload.files) || !payload.files.length) throw new Error('至少选择一个文件');
  if (payload.files.length > 20) throw new Error('单批最多上传 20 个文件');
  const knowledgeBaseId = String(payload.knowledgeBaseId || DEFAULT_KNOWLEDGE_BASE_ID);
  const embeddingModel = payload.embeddingModel && payload.embeddingModel !== 'auto'
    ? String(payload.embeddingModel)
    : defaultEmbeddingModel();
  const results = [];
  for (const [index, item] of payload.files.entries()) {
    const filePayload = item && typeof item === 'object' ? { ...item, knowledgeBaseId, embeddingModel } : { knowledgeBaseId, embeddingModel };
    const name = String(item?.name || `文件 ${index + 1}`).trim();
    try {
      const text = await extractDocumentText(filePayload);
      const result = await persistKnowledgeDocument(filePayload, text);
      results.push({ index, name, ok: true, ...result });
    } catch (error) {
      results.push({ index, name, ok: false, error: error.message || '文件处理失败' });
    }
  }
  const succeeded = results.filter((item) => item.ok).length;
  return {
    ok: succeeded === results.length,
    knowledgeBaseId,
    total: results.length,
    succeeded,
    failed: results.length - succeeded,
    results,
  };
}

async function retrieveKnowledgeMatches({ knowledgeBaseId, query, embeddingModel, topK, threshold, candidateLimit }) {
  const kb = hybridKnowledgeStore ? null : await readKnowledgeBase();
  const candidates = hybridKnowledgeStore
    ? await hybridKnowledgeStore.chunksWithEmbeddings({ knowledgeBaseId, embeddingModel, limit: 4000 })
    : (() => {
        const documentIds = new Set(kb.documents
          .filter((item) => item.knowledgeBaseId === knowledgeBaseId)
          .map((item) => item.id));
        return kb.chunks.filter((chunk) => documentIds.has(chunk.documentId)
          && (!embeddingModel || chunk.embeddingModel === embeddingModel));
      })();
  if (!candidates.length) {
    const detail = embeddingModel ? `没有使用 ${embeddingModel} 建立的索引` : '知识库中还没有可检索的索引';
    throw new Error(`${detail}，请检查知识库或嵌入模型设置`);
  }

  const byModel = new Map();
  for (const chunk of candidates) {
    const model = chunk.embeddingModel || defaultEmbeddingModel();
    const group = byModel.get(model) || [];
    group.push(chunk);
    byModel.set(model, group);
  }

  const limit = Math.min(100, Math.max(topK, Number(candidateLimit) || Math.max(30, topK * 8)));
  const perModelLimit = Math.max(topK, Math.ceil(limit / byModel.size));
  const vectorMatches = [];
  const embeddingModels = [];
  const skippedEmbeddingModels = [];
  for (const [model, chunks] of byModel) {
    try {
      const [queryEmbedding] = await createEmbeddings(model, [query]);
      const matches = chunks.map((chunk) => ({ ...chunk, vectorScore: cosineSimilarity(queryEmbedding, chunk.embedding) }))
        .filter((chunk) => chunk.embedding?.length === queryEmbedding?.length && chunk.vectorScore >= threshold)
        .sort((left, right) => right.vectorScore - left.vectorScore)
        .slice(0, perModelLimit);
      vectorMatches.push(...matches);
      if (matches.length) embeddingModels.push(model);
    } catch {
      skippedEmbeddingModels.push(model);
    }
  }
  if (!vectorMatches.length) {
    if (skippedEmbeddingModels.length) throw new Error(`无法为索引模型生成查询向量：${skippedEmbeddingModels.join(', ')}`);
    throw new Error('没有找到达到相关度阈值的资料片段，请降低阈值或换一种问法');
  }

  vectorMatches.sort((left, right) => right.vectorScore - left.vectorScore);
  const selected = vectorMatches.slice(0, limit);
  let ranked;
  const reranked = isRerankConfigured();
  if (reranked) {
    const results = await rerank(query, selected.map((chunk) => chunk.content), topK);
    ranked = results.map((result) => ({ ...selected[result.index], score: result.score }))
      .filter((chunk) => chunk.id)
      .slice(0, topK);
    if (!ranked.length) throw new Error('重排接口没有返回可用的资料片段');
  } else {
    ranked = selected.slice(0, topK).map((chunk) => ({ ...chunk, score: chunk.vectorScore }));
  }

  return { ranked, embeddingModels, skippedEmbeddingModels, reranked };
}

async function handleKnowledgeApi(request, response, pathname, searchParams) {
  if (pathname === '/api/kb/collections' && request.method === 'GET') {
    if (hybridKnowledgeStore) {
      sendJson(response, 200, { knowledgeBases: await hybridKnowledgeStore.listKnowledgeBases() });
      return true;
    }
    const kb = await readKnowledgeBase();
    sendJson(response, 200, { knowledgeBases: kb.knowledgeBases.map((item) => publicKnowledgeBase(item, kb.documents, kb.chunks)) });
    return true;
  }

  if (pathname === '/api/kb/collections' && request.method === 'POST') {
    try {
      const payload = await readBody(request);
      const name = String(payload.name || '').trim().slice(0, 120);
      if (!name) throw new Error('知识库名称不能为空');
      if (hybridKnowledgeStore) {
        const knowledgeBase = await hybridKnowledgeStore.createKnowledgeBase({ name, description: payload.description, color: payload.color });
        sendJson(response, 201, { ok: true, knowledgeBase });
        return true;
      }
      const kb = await readKnowledgeBase();
      if (kb.knowledgeBases.length >= 50) throw new Error('知识库数量已达到上限');
      const now = new Date().toISOString();
      const knowledgeBase = {
        id: crypto.randomUUID(),
        name,
        description: String(payload.description || '').trim().slice(0, 500),
        color: /^#[0-9A-Fa-f]{6}$/.test(payload.color) ? payload.color.toUpperCase() : '#8CCDC6',
        createdAt: now,
        updatedAt: now,
      };
      kb.knowledgeBases.push(knowledgeBase);
      await writeKnowledgeBase(kb);
      sendJson(response, 201, { ok: true, knowledgeBase: publicKnowledgeBase(knowledgeBase) });
    } catch (error) {
      sendJson(response, 400, { ok: false, error: error.message });
    }
    return true;
  }

  const collectionDeleteMatch = pathname.match(/^\/api\/kb\/collections\/([^/]+)$/);
  if (collectionDeleteMatch && request.method === 'DELETE') {
    try {
      const knowledgeBaseId = decodeURIComponent(collectionDeleteMatch[1]);
      if (hybridKnowledgeStore) {
        const deleted = await hybridKnowledgeStore.deleteKnowledgeBase(knowledgeBaseId);
        sendJson(response, deleted ? 200 : 404, { ok: deleted });
        return true;
      }
      if (knowledgeBaseId === DEFAULT_KNOWLEDGE_BASE_ID) throw new Error('默认知识库不能删除');
      const kb = await readKnowledgeBase();
      const hasDocuments = kb.documents.some((item) => item.knowledgeBaseId === knowledgeBaseId);
      if (hasDocuments) throw new Error('请先删除知识库中的文档');
      const before = kb.knowledgeBases.length;
      kb.knowledgeBases = kb.knowledgeBases.filter((item) => item.id !== knowledgeBaseId);
      if (kb.knowledgeBases.length === before) {
        sendJson(response, 404, { ok: false });
        return true;
      }
      await writeKnowledgeBase(kb);
      sendJson(response, 200, { ok: true });
      return true;
    } catch (error) {
      sendJson(response, 400, { ok: false, error: error.message || '无法删除知识库' });
      return true;
    }
  }

  if (pathname === '/api/kb/status' && request.method === 'GET') {
    const knowledgeBaseId = searchParams.get('knowledgeBaseId') || DEFAULT_KNOWLEDGE_BASE_ID;
    if (hybridKnowledgeStore) {
      const status = await hybridKnowledgeStore.status(knowledgeBaseId);
      sendJson(response, 200, {
        knowledgeBaseId,
        configured: isConfigured(),
        rerankConfigured: isRerankConfigured(),
        apiBaseUrl: apiBaseUrl(),
        documents: status.documents.map(publicDocument),
        chunks: status.chunks,
        storage: status.storage,
        defaults: { embeddingModel: defaultEmbeddingModel(), languageModel: defaultLanguageModel(), rerankModel: defaultRerankModel() },
      });
      return true;
    }
    const kb = await readKnowledgeBase();
    const documents = kb.documents.filter((item) => item.knowledgeBaseId === knowledgeBaseId);
    const documentIds = new Set(documents.map((item) => item.id));
    sendJson(response, 200, { knowledgeBaseId, configured: isConfigured(), rerankConfigured: isRerankConfigured(), apiBaseUrl: apiBaseUrl(), documents: documents.map(publicDocument), chunks: kb.chunks.filter((item) => documentIds.has(item.documentId)).length, defaults: { embeddingModel: defaultEmbeddingModel(), languageModel: defaultLanguageModel(), rerankModel: defaultRerankModel() } });
    return true;
  }

  if (pathname === '/api/agent/search' && request.method === 'POST') {
    try {
      const payload = await readBody(request);
      const query = String(payload.query || '').trim();
      if (!query) throw new Error('问题不能为空');
      const knowledgeBaseId = String(payload.knowledgeBaseId || DEFAULT_KNOWLEDGE_BASE_ID);
      const topK = Math.min(20, Math.max(1, Number(payload.topK) || 5));
      const threshold = Math.min(0.9, Math.max(-1, Number(payload.threshold) || 0));
      const requestedModel = payload.embeddingModel && payload.embeddingModel !== 'auto'
        ? String(payload.embeddingModel)
        : undefined;
      const result = await retrieveKnowledgeMatches({ knowledgeBaseId, query, embeddingModel: requestedModel, topK, threshold, candidateLimit: payload.candidateLimit });
      const kb = hybridKnowledgeStore ? null : await readKnowledgeBase();
      const documentsById = new Map((kb?.documents || []).map((item) => [item.id, item]));
      sendJson(response, 200, {
        ok: true,
        knowledgeBaseId,
        reranked: result.reranked,
        models: { embeddingModels: result.embeddingModels, rerankModel: result.reranked ? defaultRerankModel() : null },
        skippedEmbeddingModels: result.skippedEmbeddingModels,
        sources: result.ranked.map((chunk) => ({
          documentId: chunk.documentId,
          document: chunk.document || documentsById.get(chunk.documentId)?.name || '未知文件',
          chunk: chunk.index + 1,
          score: Number(chunk.score.toFixed(4)),
          vectorScore: Number(chunk.vectorScore.toFixed(4)),
          embeddingModel: chunk.embeddingModel,
          content: chunk.content,
        })),
      });
    } catch (error) {
      sendJson(response, error.status ? 502 : 400, { ok: false, error: error.message });
    }
    return true;
  }

  if (pathname === '/api/agent/documents' && request.method === 'POST') {
    try {
      const payload = await readBody(request);
      if (typeof payload.content !== 'string' || !payload.content.trim()) throw new Error('文本内容不能为空');
      payload.encoding = 'text';
      const result = await persistKnowledgeDocument(payload, normalizeText(payload.content));
      sendJson(response, 201, { ok: true, ...result });
    } catch (error) {
      sendJson(response, error.status ? 502 : 400, { ok: false, error: error.message });
    }
    return true;
  }

  if ((pathname === '/api/agent/documents/batch' || pathname === '/api/kb/documents/batch') && request.method === 'POST') {
    try {
      const payload = await readBody(request);
      const result = await persistKnowledgeBatch(payload);
      sendJson(response, 200, result);
    } catch (error) {
      sendJson(response, error.status ? 502 : 400, { ok: false, error: error.message });
    }
    return true;
  }

  if (pathname === '/api/kb/documents' && request.method === 'POST') {
    try {
      const payload = await readBody(request);
      const text = await extractDocumentText(payload);
      const result = await persistKnowledgeDocument(payload, text);
      sendJson(response, 201, { ok: true, ...result });
    } catch (error) {
      sendJson(response, 400, { ok: false, error: error.message });
    }
    return true;
  }

  if (pathname === '/api/kb/map' && request.method === 'GET') {
    const knowledgeBaseId = searchParams.get('knowledgeBaseId') || DEFAULT_KNOWLEDGE_BASE_ID;
    const kb = hybridKnowledgeStore ? null : await readKnowledgeBase();
    const status = hybridKnowledgeStore ? await hybridKnowledgeStore.status(knowledgeBaseId) : null;
    const documentsById = new Map((kb?.documents || status?.documents || []).map((item) => [item.id, item]));
    const selected = hybridKnowledgeStore
      ? await hybridKnowledgeStore.chunksWithEmbeddings({ knowledgeBaseId, limit: 250 })
      : (() => {
          const documentIds = new Set(kb.documents.filter((item) => item.knowledgeBaseId === knowledgeBaseId).map((item) => item.id));
          return kb.chunks.filter((item) => documentIds.has(item.documentId)).slice(-250);
        })();
    const totalChunks = status?.chunks ?? selected.length;
    const nodes = selected.map((chunk) => ({ id: chunk.id, documentId: chunk.documentId, document: chunk.document || documentsById.get(chunk.documentId)?.name || '未知文件', chunk: chunk.index + 1, preview: chunk.content.slice(0, 320), model: chunk.embeddingModel }));
    // 相似度矩阵：余弦对称，只算上三角（计算量减半），并按行分块让出事件循环 ——
    // 否则 250²×1536 维的同步浮点循环会阻塞整个进程几百毫秒，SSE 运行推送会跟着冻结。
    const count = selected.length;
    const scores = new Float32Array(count * count);
    for (let left = 0; left < count; left += 1) {
      if (left % 8 === 7) await new Promise((resolve) => setImmediate(resolve));
      for (let right = left + 1; right < count; right += 1) {
        const score = cosineSimilarity(selected[left].embedding, selected[right].embedding);
        scores[left * count + right] = score;
        scores[right * count + left] = score;
      }
    }
    const edges = [];
    const seen = new Set();
    for (let left = 0; left < count; left += 1) {
      const nearest = [];
      for (let right = 0; right < count; right += 1) {
        if (left === right) continue;
        const score = scores[left * count + right];
        if (score > 0.2) nearest.push({ right, score });
      }
      nearest.sort((a, b) => b.score - a.score).slice(0, 2).forEach(({ right, score }) => {
        const first = selected[left].id;
        const second = selected[right].id;
        const key = [first, second].sort().join(':');
        if (!seen.has(key)) { seen.add(key); edges.push({ id: key, source: first, target: second, score: Number(score.toFixed(4)) }); }
      });
    }
    sendJson(response, 200, { nodes, edges, truncated: totalChunks > selected.length, storage: hybridKnowledgeStore ? 'mysql+vector-files' : 'json' });
    return true;
  }

  if (pathname.startsWith('/api/kb/documents/') && request.method === 'DELETE') {
    const documentId = decodeURIComponent(pathname.slice('/api/kb/documents/'.length));
    const knowledgeBaseId = searchParams.get('knowledgeBaseId') || undefined;
    if (hybridKnowledgeStore) {
      const documentItem = await hybridKnowledgeStore.deleteDocument(documentId, knowledgeBaseId);
      if (!documentItem) { sendJson(response, 404, { ok: false, error: '文件不存在' }); return true; }
      if (documentItem.storageName) {
        try { await unlink(join(uploadsDir, documentItem.storageName)); } catch {}
      }
      sendJson(response, 200, { ok: true });
      return true;
    }
    const kb = await readKnowledgeBase();
    const exists = kb.documents.some((item) => item.id === documentId);
    if (!exists) { sendJson(response, 404, { ok: false, error: '文件不存在' }); return true; }
    const documentItem = kb.documents.find((item) => item.id === documentId);
    kb.documents = kb.documents.filter((item) => item.id !== documentId);
    kb.chunks = kb.chunks.filter((item) => item.documentId !== documentId);
    if (documentItem?.storageName) {
      try { await unlink(join(uploadsDir, documentItem.storageName)); } catch {}
    }
    await writeKnowledgeBase(kb);
    sendJson(response, 200, { ok: true });
    return true;
  }

  if (pathname === '/api/kb/query' && request.method === 'POST') {
    try {
      const payload = await readBody(request);
      const knowledgeBaseId = String(payload.knowledgeBaseId || DEFAULT_KNOWLEDGE_BASE_ID);
      const query = String(payload.query || '').trim();
      if (!query) throw new Error('问题不能为空');
      const languageModel = payload.languageModel || defaultLanguageModel();
      const topK = Math.min(10, Math.max(2, Number(payload.topK) || 5));
      const threshold = Math.min(0.9, Math.max(-1, Number(payload.threshold) || 0));
      const requestedModel = payload.embeddingModel && payload.embeddingModel !== 'auto'
        ? String(payload.embeddingModel)
        : undefined;
      const result = await retrieveKnowledgeMatches({ knowledgeBaseId, query, embeddingModel: requestedModel, topK, threshold, candidateLimit: payload.candidateLimit });
      const ranked = result.ranked;
      const embeddingModel = result.embeddingModels.length === 1 ? result.embeddingModels[0] : result.embeddingModels.join(', ');
      const kb = hybridKnowledgeStore ? null : await readKnowledgeBase();
      const documentsById = new Map((kb?.documents || []).map((item) => [item.id, item]));
      const documentName = (chunk) => chunk.document || documentsById.get(chunk.documentId)?.name || '未知文件';
      const context = ranked.map((chunk, index) => `[${index + 1}] 文件：${documentName(chunk)}\n${chunk.content}`).join('\n\n');
      const completion = await requestJson('/v1/chat/completions', {
        model: languageModel,
        messages: [
          { role: 'system', content: '你是个人知识库助手。只能依据提供的检索片段回答。准确保留学号、编号、姓名、日期等原始字段，不得猜测。每个事实后使用 [数字] 标注来源。如果片段不能支持答案，明确说资料不足。' },
          { role: 'user', content: `检索片段：\n${context}\n\n问题：${query}` },
        ],
        stream: false,
      });
      const answer = completion.choices?.[0]?.message?.content;
      if (!answer) throw new Error('语言模型没有返回有效回答');
      const sources = ranked.map((chunk) => ({ document: documentName(chunk), chunk: chunk.index + 1, score: Number(chunk.score.toFixed(4)), vectorScore: Number(chunk.vectorScore.toFixed(4)), preview: chunk.content.slice(0, 180) }));
      sendJson(response, 200, { ok: true, answer, sources, models: { embeddingModel, embeddingModels: result.embeddingModels, languageModel, rerankModel: result.reranked ? defaultRerankModel() : null }, reranked: result.reranked });
    } catch (error) {
      sendJson(response, error.status ? 502 : 400, { ok: false, error: error.message });
    }
    return true;
  }
  return false;
}

function validateWorkflow(workflow) {
  if (!workflow || typeof workflow !== 'object') return '工作流格式无效';
  if (!Array.isArray(workflow.nodes) || !Array.isArray(workflow.edges)) return '缺少节点或连接数据';
  if (workflow.nodes.length > 300 || workflow.edges.length > 800) return '工作流规模超过限制';
  const ids = new Set();
  for (const node of workflow.nodes) {
    if (!node.instanceId || ids.has(node.instanceId)) return '节点标识无效或重复';
    if (!Number.isFinite(Number(node.x)) || !Number.isFinite(Number(node.y))) return '节点坐标无效';
    ids.add(node.instanceId);
  }
  for (const edge of workflow.edges) {
    if (!edge.id || !ids.has(edge.from) || !ids.has(edge.to) || edge.from === edge.to) return '连接关系无效';
  }
  return null;
}

function publicWorkflowSummary(workflow) {
  return {
    id: workflow.id,
    name: workflow.name,
    nodes: workflow.nodes.length,
    edges: workflow.edges.length,
    createdAt: workflow.createdAt,
    updatedAt: workflow.updatedAt,
  };
}

function normalizeWorkflowRecord(workflow, fallbackName = '未命名工作流') {
  const now = new Date().toISOString();
  return {
    ...workflow,
    id: String(workflow?.id || randomUUID()),
    name: String(workflow?.name || fallbackName).trim().slice(0, 64) || fallbackName,
    nodes: Array.isArray(workflow?.nodes) ? workflow.nodes : [],
    edges: Array.isArray(workflow?.edges) ? workflow.edges : [],
    view: workflow?.view && typeof workflow.view === 'object' ? workflow.view : { x: 80, y: 65, zoom: 1 },
    theme: workflow?.theme && typeof workflow.theme === 'object' ? workflow.theme : {},
    selectedNode: null,
    selectedEdge: null,
    createdAt: workflow?.createdAt || now,
    updatedAt: workflow?.updatedAt || now,
  };
}

async function writeWorkflowCollection(collection) {
  // 原子写：先落 tmp 再 rename，进程中途崩溃不会留下截断的 workflows.json
  await mkdir(dataDir, { recursive: true });
  const tempFile = `${workflowsFile}.tmp`;
  await writeFile(tempFile, `${JSON.stringify(collection, null, 2)}\n`, 'utf8');
  await rename(tempFile, workflowsFile);
}

// 所有「读-改-写」必须串行：450ms 防抖自动保存 + 多标签页并发 PUT 会整集合互相覆盖
let workflowMutationChain = Promise.resolve();
function withWorkflowLock(task) {
  const run = workflowMutationChain.then(task, task);
  workflowMutationChain = run.then(() => {}, () => {});
  return run;
}

async function readWorkflowCollection() {
  let raw = null;
  try {
    raw = await readFile(workflowsFile, 'utf8');
  } catch (error) {
    // 只有「文件不存在」才走首次初始化。读失败（EBUSY、权限、截断……）一律抛出：
    // 旧实现在这里用 data/workflow.json 的 4 节点快照静默重建整个集合，会抹掉全部现有工作流。
    if (error?.code !== 'ENOENT') throw error;
  }
  if (raw !== null) {
    const collection = JSON.parse(raw);
    if (!Array.isArray(collection.workflows) || !collection.workflows.length) throw new Error('工作流集合为空或已损坏，拒绝自动重建；请检查 data/workflows.json');
    collection.workflows = collection.workflows.map((workflow) => normalizeWorkflowRecord(workflow));
    if (!collection.workflows.some((workflow) => workflow.id === collection.activeId)) collection.activeId = collection.workflows[0].id;
    return collection;
  }
  let legacy = null;
  try { legacy = JSON.parse(await readFile(workflowFile, 'utf8')); } catch {}
  const migrated = normalizeWorkflowRecord(legacy || { name: '我的第一个工作流', nodes: [], edges: [] }, '我的第一个工作流');
  const collection = { version: 1, activeId: migrated.id, workflows: [migrated] };
  await writeWorkflowCollection(collection);
  return collection;
}

async function handleApi(request, response, pathname, searchParams) {
  if (await handleKnowledgeApi(request, response, pathname, searchParams)) return true;
  if (pathname === '/api/health' && request.method === 'GET') {
    sendJson(response, 200, { ok: true, service: 'flowdesk' });
    return true;
  }
  if (pathname === '/api/workflows' && request.method === 'GET') {
    const collection = await readWorkflowCollection();
    sendJson(response, 200, {
      activeId: collection.activeId,
      workflows: collection.workflows.map(publicWorkflowSummary),
    });
    return true;
  }
  if (pathname === '/api/workflows' && request.method === 'POST') {
    try {
      const payload = await readBody(request);
      await withWorkflowLock(async () => {
        const collection = await readWorkflowCollection();
        if (collection.workflows.length >= 100) throw new Error('工作流数量已达到上限');
        const workflow = normalizeWorkflowRecord({
          ...(payload.workflow || {}),
          name: payload.name || payload.workflow?.name || '未命名工作流',
          id: randomUUID(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        const error = validateWorkflow(workflow);
        if (error) throw new Error(error);
        collection.workflows.unshift(workflow);
        collection.activeId = workflow.id;
        await writeWorkflowCollection(collection);
        sendJson(response, 201, { ok: true, workflow, summary: publicWorkflowSummary(workflow) });
      });
    } catch (error) {
      sendJson(response, 400, { ok: false, error: error.message || '无法创建工作流' });
    }
    return true;
  }
  const workflowMatch = pathname.match(/^\/api\/workflows\/([^/]+)$/);
  if (workflowMatch && request.method === 'GET') {
    const collection = await readWorkflowCollection();
    const workflow = collection.workflows.find((item) => item.id === decodeURIComponent(workflowMatch[1]));
    if (!workflow) sendJson(response, 404, { error: '工作流不存在' });
    else sendJson(response, 200, workflow);
    return true;
  }
  if (workflowMatch && request.method === 'PUT') {
    try {
      const workflowId = decodeURIComponent(workflowMatch[1]);
      const payload = await readBody(request);
      // normalize 会把缺失的 nodes/edges 静默置成 []，导致 PUT 一个 {} 就清空整个工作流。
      // 在 normalize 之前把结构问题拒绝掉。
      if (!Array.isArray(payload?.nodes) || !Array.isArray(payload?.edges)) throw new Error('请求体缺少节点或连线数组');
      await withWorkflowLock(async () => {
        const collection = await readWorkflowCollection();
        const index = collection.workflows.findIndex((item) => item.id === workflowId);
        if (index < 0) throw new Error('工作流不存在');
        const workflow = normalizeWorkflowRecord({
          ...payload,
          id: workflowId,
          createdAt: collection.workflows[index].createdAt,
          updatedAt: new Date().toISOString(),
        });
        const error = validateWorkflow(workflow);
        if (error) throw new Error(error);
        collection.workflows[index] = workflow;
        collection.activeId = workflowId;
        await writeWorkflowCollection(collection);
        sendJson(response, 200, { ok: true, workflow, summary: publicWorkflowSummary(workflow) });
      });
    } catch (error) {
      sendJson(response, 400, { ok: false, error: error.message || '无法保存工作流' });
    }
    return true;
  }
  if (workflowMatch && request.method === 'DELETE') {
    try {
      const workflowId = decodeURIComponent(workflowMatch[1]);
      await withWorkflowLock(async () => {
        const collection = await readWorkflowCollection();
        if (collection.workflows.length <= 1) throw new Error('至少需要保留一个工作流');
        const before = collection.workflows.length;
        collection.workflows = collection.workflows.filter((item) => item.id !== workflowId);
        if (collection.workflows.length === before) throw new Error('工作流不存在');
        if (collection.activeId === workflowId) collection.activeId = collection.workflows[0].id;
        await writeWorkflowCollection(collection);
        sendJson(response, 200, { ok: true, activeId: collection.activeId });
      });
    } catch (error) {
      sendJson(response, 400, { ok: false, error: error.message || '无法删除工作流' });
    }
    return true;
  }
  const activateWorkflowMatch = pathname.match(/^\/api\/workflows\/([^/]+)\/activate$/);
  if (activateWorkflowMatch && request.method === 'POST') {
    try {
      const workflowId = decodeURIComponent(activateWorkflowMatch[1]);
      await withWorkflowLock(async () => {
        const collection = await readWorkflowCollection();
        if (!collection.workflows.some((item) => item.id === workflowId)) throw new Error('工作流不存在');
        collection.activeId = workflowId;
        await writeWorkflowCollection(collection);
        sendJson(response, 200, { ok: true, activeId: workflowId });
      });
    } catch (error) {
      sendJson(response, 400, { ok: false, error: error.message || '无法切换工作流' });
    }
    return true;
  }
  // ---- 工作流执行引擎 ----
  if (pathname === '/api/runs' && request.method === 'POST') {
    try {
      const payload = await readBody(request);
      const collection = await readWorkflowCollection();
      const workflow = collection.workflows.find((item) => item.id === payload.workflowId);
      if (!workflow) throw new Error('工作流不存在，请先保存');
      const { runId } = await workflowEngine.startRun(workflow, { input: String(payload.input || '') });
      sendJson(response, 201, { ok: true, runId });
    } catch (error) {
      sendJson(response, 400, { ok: false, error: error.message || '无法启动运行' });
    }
    return true;
  }
  if (pathname === '/api/runs' && request.method === 'GET') {
    sendJson(response, 200, { ok: true, runs: await runStore.listRuns() });
    return true;
  }
  const runEventsMatch = pathname.match(/^\/api\/runs\/([^/]+)\/events$/);
  if (runEventsMatch && request.method === 'GET') {
    const runId = decodeURIComponent(runEventsMatch[1]);
    response.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    request.socket.setNoDelay(true);
    const lastSeq = Number(request.headers['last-event-id'] || searchParams.get('lastEventId') || 0);
    const write = (event) => response.write(`id: ${event.seq}\ndata: ${JSON.stringify(event)}\n\n`);
    for (const event of runBus.replay(runId, lastSeq)) write(event);
    const unsubscribe = runBus.subscribe(runId, write);
    const ping = setInterval(() => response.write(':ping\n\n'), 15_000);
    request.on('close', () => { clearInterval(ping); unsubscribe(); });
    return true;
  }
  const runCancelMatch = pathname.match(/^\/api\/runs\/([^/]+)\/cancel$/);
  if (runCancelMatch && request.method === 'POST') {
    const runId = decodeURIComponent(runCancelMatch[1]);
    const accepted = workflowEngine.cancelRun(runId);
    sendJson(response, accepted ? 200 : 404, { ok: accepted, error: accepted ? undefined : '运行不存在或已结束' });
    return true;
  }
  const runPayloadMatch = pathname.match(/^\/api\/runs\/([^/]+)\/payloads\/([^/]+)$/);
  if (runPayloadMatch && request.method === 'GET') {
    const content = await runStore.readLargePayload(decodeURIComponent(runPayloadMatch[1]), decodeURIComponent(runPayloadMatch[2]));
    if (content === null) sendJson(response, 404, { error: 'not found' });
    else {
      response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
      response.end(content);
    }
    return true;
  }
  const runDetailMatch = pathname.match(/^\/api\/runs\/([^/]+)$/);
  if (runDetailMatch && request.method === 'GET') {
    const runId = decodeURIComponent(runDetailMatch[1]);
    const active = workflowEngine.getActiveRun(runId);
    const run = active ? workflowEngine.serializeRun(active) : await runStore.getRun(runId);
    if (!run) sendJson(response, 404, { error: '运行不存在' });
    else sendJson(response, 200, run);
    return true;
  }
  if (pathname === '/api/run' && request.method === 'POST') {
    try {
      const workflow = await readBody(request);
      const error = validateWorkflow(workflow);
      if (error) {
        // 注意：sendJson 无返回值。此前写成 `return sendJson(...)` 会让 handleApi 返回
        // undefined，请求掉进静态分支二次 writeHead，ERR_HTTP_HEADERS_SENT 直接打死进程。
        sendJson(response, 400, { ok: false, error });
        return true;
      }
      const linked = new Set(workflow.edges.flatMap((edge) => [edge.from, edge.to]));
      const report = {
        ok: workflow.nodes.length > 0,
        duration: workflow.nodes.reduce((sum, node) => sum + Number(node.duration || 0), 0),
        isolated: workflow.nodes.filter((node) => !linked.has(node.instanceId)).length,
        approvals: workflow.nodes.filter((node) => node.approval).length,
        checkedAt: new Date().toISOString(),
      };
      sendJson(response, 200, report);
    } catch (error) {
      sendJson(response, 400, { ok: false, error: error.message });
    }
    return true;
  }
  return false;
}

try {
  hybridKnowledgeStore = knowledgeStoreFromEnvironment(root);
  await hybridKnowledgeStore.init();
  console.log('Knowledge storage: MySQL metadata + binary vector files');
} catch (error) {
  hybridKnowledgeStore = null;
  try {
    await readKnowledgeBase();
  } catch (kbError) {
    console.error(`data/knowledge-base.json 无法读取（${kbError.message}）。为避免后续写入覆盖现有数据，拒绝启动。`);
    process.exit(1);
  }
  console.warn(`Knowledge storage fallback: JSON (${error.message})`);
}

const server = createServer(async (request, response) => {
  // 顶层兜底：畸形 URL（decodeURIComponent 抛 URIError）、GET 分支未捕获的异常、
  // MySQL 掉线等都会走到这里，返回 500 而不是让进程带着未处理拒绝退出。
  try {
    const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
    if (await handleApi(request, response, url.pathname, url.searchParams)) return;

    const requested = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
    const safePath = normalize(requested).replace(/^(\.\.[/\\])+/, '');
    const pathSegments = safePath.split(/[/\\]+/).filter(Boolean);
    const privateRoots = new Set(['data', 'node_modules', '.local']);
    if (
      pathSegments.some((segment) => segment.startsWith('.'))
      || privateRoots.has(pathSegments[0])
    ) {
      return sendJson(response, 404, { error: 'not found' });
    }
    const filePath = join(root, safePath);
    if (!filePath.startsWith(root)) return sendJson(response, 403, { error: 'forbidden' });
    try {
      const content = await readFile(filePath);
      response.writeHead(200, {
        'Content-Type': mimeTypes[extname(filePath)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      response.end(content);
    } catch {
      sendJson(response, 404, { error: 'not found' });
    }
  } catch (error) {
    console.error('[flowdesk] request failed:', error?.message || error);
    if (!response.headersSent) sendJson(response, 500, { error: 'internal error' });
    else response.end();
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`FlowDesk running at http://127.0.0.1:${port}`);
});
