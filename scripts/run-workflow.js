// CLI 引擎验证：node scripts/run-workflow.js [workflowId] [--input "启动输入"]
// 不起 HTTP 服务，直接驱动引擎，打印节点执行顺序与分支走向。
import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// 先加载 .env.local 再 import 依赖 process.env 的模块
try {
  const source = await readFile(join(root, '.env.local'), 'utf8');
  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const separator = line.indexOf('=');
    if (separator < 1) continue;
    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    if (process.env[key] === undefined) process.env[key] = value;
  }
} catch {}

const { createRunStore } = await import('../run-store.js');
const { createRunBus } = await import('../run-bus.js');
const { createWorkflowEngine } = await import('../workflow-engine.js');

const args = process.argv.slice(2);
const inputFlag = args.indexOf('--input');
const runInput = inputFlag >= 0 ? args[inputFlag + 1] : '';
const workflowIdArg = args.find((a, i) => !a.startsWith('--') && (inputFlag < 0 || (i !== inputFlag && i !== inputFlag + 1)));

const collection = JSON.parse(await readFile(join(root, 'data', 'workflows.json'), 'utf8'));
const workflow = workflowIdArg
  ? collection.workflows.find((w) => w.id === workflowIdArg)
  : collection.workflows.find((w) => w.id === collection.activeId) || collection.workflows[0];
if (!workflow) {
  console.error('找不到工作流', workflowIdArg);
  process.exit(1);
}
console.log(`▶ 执行「${workflow.name}」（${workflow.nodes.length} 节点 / ${workflow.edges.length} 连线）`);

const runStore = createRunStore(root);
const runBus = createRunBus();
const engine = createWorkflowEngine({ runStore, runBus });

const started = Date.now();
const { runId } = await engine.startRun(workflow, { input: runInput });
console.log(`  runId = ${runId}`);

const unsubscribe = runBus.subscribe(runId, (event) => {
  const t = ((Date.now() - started) / 1000).toFixed(1).padStart(6);
  if (event.type === 'node_started') console.log(`  [${t}s] ▷ ${event.title}（第 ${event.iteration} 轮，${event.execType}）`);
  else if (event.type === 'node_finished' && event.status === 'success') {
    const passInfo = event.pass === null || event.pass === undefined ? '' : `  判定=${event.pass ? '是' : '否'}`;
    console.log(`  [${t}s] ✓ 完成${passInfo}  ${String(event.outputPreview || '').replace(/\n/g, ' ').slice(0, 80)}`);
  } else if (event.type === 'node_finished') console.log(`  [${t}s] ✗ 失败：${event.error}`);
  else if (event.type === 'edge_taken' && event.kind === 'return') console.log(`  [${t}s] ↩ 走回流边`);
  else if (event.type === 'node_warn') console.log(`  [${t}s] ⚠ ${event.message}`);
  else if (event.type === 'run_finished') {
    console.log(`  [${t}s] ■ run ${event.status}${event.error ? `：${event.error.message}` : ''}（共 ${event.stepsUsed} 步，未走到节点 ${event.skippedNodes.length} 个）`);
  }
});

// 等 run 终态
await new Promise((resolve) => {
  const timer = setInterval(async () => {
    const stored = await runStore.getRun(runId);
    if (stored && !['queued', 'running'].includes(stored.status)) {
      clearInterval(timer);
      unsubscribe();
      console.log(`\n最终状态：${stored.status}，节点执行记录 ${stored.nodeRuns.length} 条`);
      for (const nr of stored.nodeRuns) {
        console.log(`  - ${nr.title}#${nr.iteration}: ${nr.status}${nr.pass !== undefined ? `（判定 ${nr.pass ? '是' : '否'}：${nr.reason}）` : ''}${nr.tokens ? `  ${nr.tokens} tokens` : ''}`);
      }
      resolve();
    }
  }, 500);
});
