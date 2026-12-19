import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { HybridKnowledgeStore } from '../knowledge-store.js';

test('replacing embeddings writes a new float vector file and commits chunk offsets', async () => {
  const root = await mkdtemp(join(tmpdir(), 'flowdesk-reindex-'));
  const store = new HybridKnowledgeStore({ root });
  const calls = [];
  await import('node:fs/promises').then(({ mkdir }) => mkdir(store.vectorDir, { recursive: true }));
  store.pool = {
    async query(sql) {
      calls.push(sql);
      return [[
        { id: 'chunk-a', chunk_index: 0, knowledge_base_id: 'default' },
        { id: 'chunk-b', chunk_index: 1, knowledge_base_id: 'default' },
      ], []];
    },
    async getConnection() {
      return {
        async beginTransaction() { calls.push('BEGIN'); },
        async query(sql, parameters) { calls.push({ sql, parameters }); return [[], []]; },
        async commit() { calls.push('COMMIT'); },
        async rollback() { calls.push('ROLLBACK'); },
        release() { calls.push('RELEASE'); },
      };
    },
  };

  try {
    const result = await store.replaceDocumentEmbeddings('doc-id', 'gemini-embedding-2-preview', [[1, 2], [3, 4]]);
    assert.deepEqual(result, { documentId: 'doc-id', chunks: 2, embeddingModel: 'gemini-embedding-2-preview' });
    const vectorFile = [...store.vectorBuffers.keys()][0];
    const bytes = await readFile(join(store.vectorDir, vectorFile));
    assert.equal(bytes.length, 16);
    assert.deepEqual([0, 4, 8, 12].map((offset) => bytes.readFloatLE(offset)), [1, 2, 3, 4]);
    assert.deepEqual(await store.readVector(vectorFile, 8, 2), [3, 4]);
    assert.ok(calls.some((call) => typeof call === 'object' && call.sql.includes('CASE chunk_index') && call.parameters.includes(8)));
    assert.ok(calls.includes('COMMIT'));
    assert.ok(!calls.includes('ROLLBACK'));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
