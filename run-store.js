// 工作流运行数据的持久化：data/runs/ 目录，JSON 文件，原子写。
// 有意不进 MySQL（知识库存储会降级，运行数据不能跟着不可用），
// 也绝不写进 data/workflows.json（那是画布数据，写路径要保持低频）。
import { mkdir, readFile, readdir, rename, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const MAX_RUNS = 50;
const MAX_AGE_DAYS = 7;
const INLINE_PAYLOAD_LIMIT = 8 * 1024; // 超过 8KB 的节点输出外置成 .txt

export function createRunStore(rootDir) {
  const runsDir = join(rootDir, 'data', 'runs');
  const indexFile = join(runsDir, 'index.json');
  let indexCache = null;
  let mutationChain = Promise.resolve();

  function withLock(task) {
    const run = mutationChain.then(task, task);
    mutationChain = run.then(() => {}, () => {});
    return run;
  }

  async function atomicWrite(filePath, content) {
    await mkdir(runsDir, { recursive: true });
    const tempFile = `${filePath}.tmp`;
    await writeFile(tempFile, content, 'utf8');
    await rename(tempFile, filePath);
  }

  async function readIndex() {
    if (indexCache) return indexCache;
    try {
      indexCache = JSON.parse(await readFile(indexFile, 'utf8'));
      if (!Array.isArray(indexCache.runs)) indexCache = { runs: [] };
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error;
      indexCache = { runs: [] };
    }
    return indexCache;
  }

  function runSummary(run) {
    return {
      id: run.id,
      workflowId: run.workflowId,
      workflowName: run.workflowName,
      status: run.status,
      startedAt: run.startedAt,
      finishedAt: run.finishedAt || null,
      stepsUsed: run.stepsUsed || 0,
      nodeCount: run.nodeRuns ? Object.keys(run.nodeRuns).length : 0,
      error: run.error || null,
    };
  }

  async function pruneLocked(index) {
    const cutoff = Date.now() - MAX_AGE_DAYS * 86_400_000;
    const keep = [];
    const drop = [];
    for (const item of index.runs) {
      const terminal = !['queued', 'running'].includes(item.status);
      const tooOld = Date.parse(item.startedAt || 0) < cutoff;
      if (terminal && (tooOld || keep.filter((k) => !['queued', 'running'].includes(k.status)).length >= MAX_RUNS)) drop.push(item);
      else keep.push(item);
    }
    for (const item of drop) {
      try { await unlink(join(runsDir, `${item.id}.json`)); } catch {}
    }
    index.runs = keep;
  }

  return {
    async saveRun(run) {
      return withLock(async () => {
        const index = await readIndex();
        await atomicWrite(join(runsDir, `${run.id}.json`), `${JSON.stringify(run, null, 2)}\n`);
        const summary = runSummary(run);
        const existing = index.runs.findIndex((item) => item.id === run.id);
        if (existing >= 0) index.runs[existing] = summary;
        else index.runs.unshift(summary);
        await pruneLocked(index);
        await atomicWrite(indexFile, `${JSON.stringify(index, null, 2)}\n`);
      });
    },

    async getRun(runId) {
      try {
        return JSON.parse(await readFile(join(runsDir, `${String(runId).replace(/[^a-zA-Z0-9_-]/g, '')}.json`), 'utf8'));
      } catch (error) {
        if (error?.code === 'ENOENT') return null;
        throw error;
      }
    },

    async listRuns() {
      const index = await readIndex();
      return index.runs;
    },

    async writeLargePayload(runId, nodeId, attempt, content) {
      const dir = join(runsDir, String(runId).replace(/[^a-zA-Z0-9_-]/g, ''));
      await mkdir(dir, { recursive: true });
      const fileName = `${String(nodeId).replace(/[^a-zA-Z0-9_-]/g, '')}.${attempt}.txt`;
      await writeFile(join(dir, fileName), content, 'utf8');
      return `/api/runs/${runId}/payloads/${fileName}`;
    },

    async readLargePayload(runId, fileName) {
      const safeRun = String(runId).replace(/[^a-zA-Z0-9_-]/g, '');
      const safeFile = String(fileName).replace(/[^a-zA-Z0-9_.-]/g, '');
      try {
        return await readFile(join(runsDir, safeRun, safeFile), 'utf8');
      } catch (error) {
        if (error?.code === 'ENOENT') return null;
        throw error;
      }
    },

    INLINE_PAYLOAD_LIMIT,
  };
}
