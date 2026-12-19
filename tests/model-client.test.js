import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmbeddings, defaultEmbeddingModel, defaultRerankModel, rerank } from '../model-client.js';

const envKeys = [
  'ZHONGZHUAN_BASE_URL', 'ZHONGZHUAN_API_KEY',
  'EMBEDDING_BASE_URL', 'EMBEDDING_API_KEY', 'EMBEDDING_MODEL',
  'RERANK_BASE_URL', 'RERANK_API_KEY', 'RERANK_MODEL',
];

test('separate model providers preserve legacy embeddings and use the DashScope rerank route', async () => {
  const savedEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
  const originalFetch = globalThis.fetch;
  const calls = [];
  Object.assign(process.env, {
    ZHONGZHUAN_BASE_URL: 'https://chat.example',
    ZHONGZHUAN_API_KEY: 'chat-secret',
    EMBEDDING_BASE_URL: 'https://embed.example/v1/',
    EMBEDDING_API_KEY: 'embedding-secret',
    EMBEDDING_MODEL: 'gemini-embedding-2-preview',
    RERANK_BASE_URL: 'https://rerank.example/compatible-mode/v1/',
    RERANK_API_KEY: 'rerank-secret',
    RERANK_MODEL: 'qwen3.7-text-rerank',
  });
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    const body = JSON.parse(init.body);
    if (body.input?.documents) {
      return Response.json({ output: { results: [
        { index: 1, relevance_score: 0.91 },
        { index: 0, relevance_score: 0.24 },
      ] } });
    }
    return Response.json({ data: body.input.map((_, index) => ({ index, embedding: [1, 0] })) });
  };

  try {
    assert.equal(defaultEmbeddingModel(), 'gemini-embedding-2-preview');
    assert.equal(defaultRerankModel(), 'qwen3.7-text-rerank');
    await createEmbeddings(defaultEmbeddingModel(), ['new document']);
    await createEmbeddings('text-embedding-3-small', ['existing document']);
    const ranked = await rerank('query', ['first', 'second'], 1);

    assert.equal(new URL(calls[0].url).href, 'https://embed.example/v1/embeddings');
    assert.equal(calls[0].init.headers.Authorization, 'Bearer embedding-secret');
    assert.equal(new URL(calls[1].url).href, 'https://chat.example/v1/embeddings');
    assert.equal(calls[1].init.headers.Authorization, 'Bearer chat-secret');
    assert.equal(new URL(calls[2].url).pathname, '/api/v1/services/rerank/text-rerank/text-rerank');
    assert.equal(calls[2].init.headers.Authorization, 'Bearer rerank-secret');
    assert.equal(JSON.parse(calls[2].init.body).model, 'qwen3.7-text-rerank');
    assert.deepEqual(ranked, [{ index: 1, score: 0.91 }, { index: 0, score: 0.24 }]);
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of envKeys) {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    }
  }
});
