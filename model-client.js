// Model credentials stay on the server and are read on each request so local
// environment files are loaded before the first model call.
export const apiBaseUrl = () => (process.env.ZHONGZHUAN_BASE_URL || 'https://api.zhongzhuan.vip').replace(/\/+$/, '');
const apiKey = () => process.env.ZHONGZHUAN_API_KEY || '';

export const defaultEmbeddingModel = () => process.env.EMBEDDING_MODEL || 'text-embedding-3-small';
export const defaultLanguageModel = () => process.env.LANGUAGE_MODEL || 'gpt-5.4-nano';
export const defaultRerankModel = () => process.env.RERANK_MODEL || '';

const rerankApiKey = () => process.env.RERANK_API_KEY || apiKey();

export function isConfigured() {
  return Boolean(apiKey());
}

export function isRerankConfigured() {
  return Boolean(defaultRerankModel() && rerankApiKey());
}

export async function requestJson(pathname, body, { baseUrl = apiBaseUrl(), key = apiKey(), absolute = false } = {}) {
  if (!key) throw new Error('后端未配置当前模型服务的 API Key');
  const base = String(baseUrl).replace(/\/+$/, '');
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const url = absolute ? new URL(path, baseUrl).href : `${base}${path}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify(body),
  });
  const raw = await response.text();
  let data;
  try { data = JSON.parse(raw); } catch { data = { error: { message: raw.slice(0, 500) } }; }
  if (!response.ok) {
    const rawMessage = data.error?.message || data.message || `模型接口返回 ${response.status}`;
    const message = key ? String(rawMessage).split(key).join('[REDACTED]') : String(rawMessage);
    const error = new Error(message);
    error.status = response.status;
    error.retryable = response.status === 429 || response.status >= 500;
    throw error;
  }
  return data;
}

export async function chatCompletion({ model, messages, temperature, responseFormat }) {
  const body = { model: model || defaultLanguageModel(), messages, stream: false };
  if (temperature !== undefined) body.temperature = temperature;
  if (responseFormat) body.response_format = responseFormat;
  const completion = await requestJson('/v1/chat/completions', body);
  const message = completion.choices?.[0]?.message?.content;
  if (!message) throw new Error('语言模型没有返回有效回答');
  return { text: message, usage: completion.usage || null };
}

function embeddingProvider(model) {
  const dedicatedProviderConfigured = Boolean(process.env.EMBEDDING_BASE_URL || process.env.EMBEDDING_API_KEY);
  if (dedicatedProviderConfigured && model === defaultEmbeddingModel()) {
    return {
      baseUrl: process.env.EMBEDDING_BASE_URL || apiBaseUrl(),
      key: process.env.EMBEDDING_API_KEY || apiKey(),
    };
  }
  return { baseUrl: apiBaseUrl(), key: apiKey() };
}

export async function createEmbeddings(model, inputs) {
  if (!inputs.length) return [];
  const provider = embeddingProvider(model || defaultEmbeddingModel());
  const endpoint = /\/v1\/?$/i.test(provider.baseUrl) ? '/embeddings' : '/v1/embeddings';
  const data = await requestJson(endpoint, {
    model: model || defaultEmbeddingModel(),
    input: inputs,
    encoding_format: 'float',
  }, provider);
  if (!Array.isArray(data.data) || data.data.length !== inputs.length) throw new Error('嵌入接口返回的数据数量不匹配');
  return [...data.data].sort((a, b) => a.index - b.index).map((item) => item.embedding);
}

export async function embedInBatches(model, texts) {
  const embeddings = [];
  for (let index = 0; index < texts.length; index += 20) embeddings.push(...await createEmbeddings(model, texts.slice(index, index + 20)));
  return embeddings;
}

export async function rerank(query, documents, topN) {
  if (!documents.length) return [];
  if (!isRerankConfigured()) throw new Error('后端未配置重排模型');
  const data = await requestJson('/api/v1/services/rerank/text-rerank/text-rerank', {
    model: defaultRerankModel(),
    input: { query, documents },
    parameters: { top_n: Math.min(documents.length, Math.max(1, Number(topN) || documents.length)), return_documents: false },
  }, {
    baseUrl: process.env.RERANK_BASE_URL || apiBaseUrl(),
    key: rerankApiKey(),
    absolute: true,
  });
  const results = data.output?.results;
  if (!Array.isArray(results)) throw new Error('重排接口没有返回有效结果');
  return results.map((item) => ({
    index: Number(item.index),
    score: Number(item.relevance_score ?? item.score),
  })).filter((item) => Number.isInteger(item.index) && item.index >= 0 && item.index < documents.length && Number.isFinite(item.score));
}
