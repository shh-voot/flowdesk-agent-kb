import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { knowledgeStoreFromEnvironment } from '../knowledge-store.js';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const legacyFile = join(projectRoot, 'data', 'knowledge-base.json');
const store = knowledgeStoreFromEnvironment(projectRoot);

try {
  await store.init();
  const existing = await store.status();
  if (existing.documents.length || existing.chunks) {
    console.log(JSON.stringify({
      ok: true,
      skipped: true,
      reason: 'MySQL knowledge store is not empty',
      documents: existing.documents.length,
      chunks: existing.chunks,
    }));
    process.exitCode = 0;
  } else {
    const legacy = JSON.parse(await readFile(legacyFile, 'utf8'));
    const chunksByDocument = new Map();
    for (const chunk of legacy.chunks || []) {
      if (!chunksByDocument.has(chunk.documentId)) chunksByDocument.set(chunk.documentId, []);
      chunksByDocument.get(chunk.documentId).push(chunk);
    }

    let importedDocuments = 0;
    let importedChunks = 0;
    for (const documentItem of legacy.documents || []) {
      const chunks = (chunksByDocument.get(documentItem.id) || []).sort((left, right) => left.index - right.index);
      if (!chunks.length) continue;
      await store.addDocument(
        documentItem,
        chunks.map((chunk) => chunk.content),
        chunks.map((chunk) => chunk.embedding),
        chunks.map((chunk) => chunk.id),
      );
      importedDocuments += 1;
      importedChunks += chunks.length;
      console.log(`Imported ${importedDocuments}/${legacy.documents.length}: ${documentItem.name} (${chunks.length} chunks)`);
    }

    console.log(JSON.stringify({
      ok: true,
      skipped: false,
      documents: importedDocuments,
      chunks: importedChunks,
      vectorDirectory: join(projectRoot, 'data', 'vectors'),
    }));
  }
} finally {
  await store.close();
}
