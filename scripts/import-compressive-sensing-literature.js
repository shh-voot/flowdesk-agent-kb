import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { readFile, readdir, stat, writeFile, mkdir } from 'node:fs/promises';
import { basename, dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const root = fileURLToPath(new URL('../', import.meta.url));
const serviceUrl = (process.env.FLOWDESK_URL || 'http://127.0.0.1:4176').replace(/\/$/, '');
const zoteroRoot = 'C:/Users/yoush/Zotero/storage';
const localLiteratureRoot = 'D:/medicine/literature';
const targetName = process.env.KNOWLEDGE_BASE_NAME || '压缩感知';
const binaryLimit = 10 * 1024 * 1024;
const batchLimit = 14 * 1024 * 1024;
const batchFileLimit = 8;
const execFileAsync = promisify(execFile);
const excludedZoteroPatterns = [
  /retrieval[- ]augmented generation/i,
  /distal.*structure-agnostic/i,
  /certifiably robust rag/i,
  /timesnet/i,
  /matched mri.*histopathologic.*lung cancer/i,
  /^基于压缩感知和深度学习的磁共振图像重建算法研究/i,
];
const translatedPattern = /\.no_watermark\.zh-cn|\.mono\.pdf|\.lr_dual\.pdf|中文|双语|translated|translation/i;

function log(event) {
  process.stdout.write(`${JSON.stringify({ at: new Date().toISOString(), ...event })}\n`);
}

async function walk(directory, files = []) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) await walk(fullPath, files);
    else files.push(fullPath);
  }
  return files;
}

function isPdf(filePath) {
  return extname(filePath).toLowerCase() === '.pdf';
}

function sourceOf(filePath) {
  const normalizedPath = filePath.replaceAll('\\', '/').toLowerCase();
  return normalizedPath.startsWith(zoteroRoot.toLowerCase()) ? 'zotero' : '论文会话本地目录';
}

function titleKey(fileName) {
  return fileName
    .replace(/\.pdf$/i, '')
    .replace(/\.no_watermark\.zh-cn(?:\.lr_dual|\.mono)?$/i, '')
    .replace(/\.(?:lr_dual|mono)$/i, '')
    .replace(/(?:[_-](?:biorxiv|europepmc|preprint|author_version|paper))$/i, '')
    .replace(/[_-]20\d{2}$/i, '')
    .replace(/[^\p{L}\p{N}]+/gu, '')
    .toLowerCase();
}

function preferredDuplicate(filePaths) {
  return [...filePaths].sort((left, right) => {
    const leftName = basename(left).toLowerCase();
    const rightName = basename(right).toLowerCase();
    const score = (name) => (name.includes('siiD_2025'.toLowerCase()) ? 20 : 0) + (name.includes('author_version') ? 5 : 0);
    return score(rightName) - score(leftName) || right.length - left.length;
  })[0];
}

async function sha256(filePath) {
  return createHash('sha256').update(await readFile(filePath)).digest('hex');
}

async function collectCandidates() {
  const all = [
    ...(await walk(zoteroRoot)).filter(isPdf),
    ...(await walk(localLiteratureRoot)).filter(isPdf),
  ];
  const selected = [];
  const excluded = [];
  for (const filePath of all) {
    const name = basename(filePath);
    const source = sourceOf(filePath);
    if (source === 'zotero' && translatedPattern.test(name)) {
      excluded.push({ source, filePath, reason: '中文翻译或中英对照版本' });
      continue;
    }
    if (source === 'zotero' && excludedZoteroPatterns.some((pattern) => pattern.test(name))) {
      excluded.push({ source, filePath, reason: '与压缩感知知识库主题无关' });
      continue;
    }
    selected.push({ source, filePath, name });
  }

  const byHash = new Map();
  for (const item of selected) {
    const hash = await sha256(item.filePath);
    const group = byHash.get(hash) || [];
    group.push({ ...item, hash });
    byHash.set(hash, group);
  }
  const unique = [];
  for (const group of byHash.values()) {
    const chosen = preferredDuplicate(group.map((item) => item.filePath));
    const keep = group.find((item) => item.filePath === chosen);
    unique.push(keep);
    for (const item of group) {
      if (item.filePath !== chosen) excluded.push({ ...item, reason: '同一 PDF 的重复副本' });
    }
  }
  const byTitle = new Map();
  for (const item of unique) {
    const key = titleKey(item.name);
    const group = byTitle.get(key) || [];
    group.push(item);
    byTitle.set(key, group);
  }
  const titleUnique = [];
  for (const group of byTitle.values()) {
    const chosen = preferredDuplicate(group.map((item) => item.filePath));
    const keep = group.find((item) => item.filePath === chosen);
    titleUnique.push(keep);
    for (const item of group) {
      if (item.filePath !== chosen) excluded.push({ ...item, reason: '同一文献的预印本或重复版本' });
    }
  }
  return { selected: titleUnique.sort((left, right) => left.name.localeCompare(right.name)), excluded };
}

async function request(path, options) {
  const response = await fetch(`${serviceUrl}${path}`, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `FlowDesk returned HTTP ${response.status}`);
  return data;
}

async function findTargetKnowledgeBase() {
  const data = await request('/api/kb/collections');
  const knowledgeBases = data.knowledgeBases || [];
  const exact = knowledgeBases.filter((item) => item.name === targetName);
  const fuzzy = knowledgeBases.filter((item) => item.name.includes(targetName) || targetName.includes(item.name));
  const matches = exact.length ? exact : fuzzy;
  if (matches.length > 1) throw new Error(`知识库名称匹配到多个结果：${matches.map((item) => item.name).join('、')}`);
  const target = matches[0];
  if (!target) throw new Error(`找不到知识库：${targetName}`);
  return target;
}

async function extractText(filePath) {
  const normalize = (text) => String(text || '').replace(/\r\n?/g, '\n').replace(/[\t ]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  try {
    const pdfModule = await import('pdf-parse/lib/pdf-parse.js');
    const parsePdf = pdfModule.default || pdfModule;
    const result = await parsePdf(await readFile(filePath));
    const text = normalize(result.text);
    if (text.length >= 2) return text;
  } catch (error) {
    log({ event: 'pdf-parse-fallback', file: basename(filePath), error: error.message || String(error) });
  }
  const fallback = await execFileAsync('pdftotext', [filePath, '-'], { encoding: 'utf8', maxBuffer: 40 * 1024 * 1024 });
  const text = normalize(fallback.stdout);
  if (text.length < 2) throw new Error('PDF 未提取出可索引文本');
  return text;
}

function splitText(text, name) {
  const maxCharacters = 360000;
  if (text.length <= maxCharacters) return [{ name, encoding: 'text', content: text }];
  const stem = name.replace(/\.pdf$/i, '').replace(/\.txt$/i, '');
  const parts = [];
  for (let start = 0, index = 1; start < text.length; start += maxCharacters, index += 1) {
    parts.push({ name: `${stem}.part-${String(index).padStart(2, '0')}.txt`, encoding: 'text', content: text.slice(start, start + maxCharacters) });
  }
  return parts;
}

async function preparePayloads(item) {
  const file = await readFile(item.filePath);
  if (file.length <= binaryLimit) return [{ name: item.name, encoding: 'base64', content: file.toString('base64') }];
  log({ event: 'extract-large-pdf', file: item.name, bytes: file.length });
  const text = await extractText(item.filePath);
  if (text.length < 2) throw new Error('PDF 未提取出可索引文本');
  return splitText(text, item.name);
}

function estimatePayload(payload) {
  return Buffer.byteLength(payload.content || '', 'utf8') + 1200;
}

async function main() {
  const execute = process.argv.includes('--execute');
  const { selected, excluded } = await collectCandidates();
  const target = await findTargetKnowledgeBase();
  const status = await request(`/api/kb/status?knowledgeBaseId=${encodeURIComponent(target.id)}`);
  const existingNames = new Set((status.documents || []).map((item) => item.name));
  const isPresent = (item) => existingNames.has(item.name)
    || (item.name === '04_DiMo_TMI_2025_author_version.pdf' && existingNames.has('04_DiMo_TMI_2025_PMC_fulltext.txt'));
  const pending = selected.filter((item) => !isPresent(item));
  const alreadyPresent = selected.filter(isPresent);
  const summary = {
    target: { id: target.id, name: target.name },
    selectedFiles: selected.length,
    pendingFiles: pending.length,
    alreadyPresent: alreadyPresent.map((item) => item.name),
    excludedCount: excluded.length,
    excluded: excluded.map(({ source, filePath, reason }) => ({ source, filePath, reason })),
    pending: pending.map(({ source, filePath, name }) => ({ source, filePath, name })),
  };
  log({ event: 'plan', ...summary });
  if (!execute) return;

  const results = [];
  let payloadBatch = [];
  let estimated = 0;
  async function flush() {
    if (!payloadBatch.length) return;
    const data = await request('/api/kb/documents/batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ knowledgeBaseId: target.id, embeddingModel: 'auto', files: payloadBatch }),
    });
    results.push(...(data.results || []));
    log({ event: 'batch-complete', total: data.total, succeeded: data.succeeded, failed: data.failed, results: data.results });
    payloadBatch = [];
    estimated = 0;
  }

  for (let index = 0; index < pending.length; index += 1) {
    const item = pending[index];
    log({ event: 'prepare', index: index + 1, total: pending.length, file: item.name });
    try {
      const payloads = await preparePayloads(item);
      for (const payload of payloads) {
        const nextSize = estimatePayload(payload);
        if (payloadBatch.length && (payloadBatch.length >= batchFileLimit || estimated + nextSize > batchLimit)) await flush();
        payloadBatch.push(payload);
        estimated += nextSize;
      }
    } catch (error) {
      results.push({ name: item.name, ok: false, error: error.message || '文件准备失败' });
      log({ event: 'prepare-failed', file: item.name, error: error.message });
    }
  }
  await flush();
  const report = { ...summary, uploaded: results.filter((item) => item.ok).length, failed: results.filter((item) => !item.ok).length, results };
  await mkdir(join(root, '.local'), { recursive: true });
  await writeFile(join(root, '.local', 'literature-import-report.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  log({ event: 'complete', uploaded: report.uploaded, failed: report.failed, report: join(root, '.local', 'literature-import-report.json') });
}

main().catch((error) => {
  log({ event: 'fatal', error: error.message || String(error) });
  process.exitCode = 1;
});
