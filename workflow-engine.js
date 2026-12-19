// 工作流执行引擎：token 传递式调度 + 变量池 + LLM/判定节点 + 环路保护。
// 模型调用只经 model-client.js（API Key 不在本文件出现）。
// 现有画布数据零改动即可执行：无 exec 字段的节点按 title/description 派生行为。
import { randomUUID } from 'node:crypto';
import { chatCompletion, defaultLanguageModel, isConfigured } from './model-client.js';

const MAX_NODE_ITERATIONS = 3;   // 用户拍板：环路上单节点最多执行 3 轮
const MAX_RUN_STEPS = 120;       // 运行级步数预算
const RUN_TIMEOUT_MS = 300_000;  // 运行级墙钟 5 分钟
const DECISION_RETRY = 1;        // 判定解析失败重试次数；仍失败则整条 run 失败（不猜分支）

// ---- 节点执行语义派生（读时派生，绝不写回画布数据） ----
export function normalizeExecutable(node) {
  if (node.exec && typeof node.exec === 'object' && node.exec.type) {
    return { type: node.exec.type, typeVersion: node.exec.typeVersion || 1, params: node.exec.params || {} };
  }
  if (node.kind === 'decision') {
    return { type: 'decision', typeVersion: 1, params: { question: node.description || node.title || '是否满足条件？', mode: 'llm' } };
  }
  return { type: 'llm', typeVersion: 1, params: {} };
}

// ---- 变量引用：{{ input.text }} / {{ node.<id>.text }} / {{ node.<id>.pass }} / {{ run.input }} ----
function resolveTemplate(template, context, warn) {
  return String(template).replace(/\{\{\s*([\w.-]+(?:\.[\w.-]+)*)\s*\}\}/g, (match, path) => {
    const segments = path.split('.');
    let value;
    if (segments[0] === 'input') value = digPath(context.input, segments.slice(1));
    else if (segments[0] === 'run') value = digPath({ input: context.runInput }, segments.slice(1));
    else if (segments[0] === 'node') value = digPath(context.pool.get(segments[1]), segments.slice(2));
    if (value === undefined || value === null) {
      warn(`变量 ${match} 未命中，已替换为空`);
      return '';
    }
    return typeof value === 'string' ? value : JSON.stringify(value);
  });
}

function digPath(base, segments) {
  let current = base;
  for (const key of segments) {
    if (current === undefined || current === null) return undefined;
    current = current[key];
  }
  return current;
}

// ---- 保存期静态校验：环上必须有 decision 节点（唯一能终止循环的东西） ----
export function validateGraphForRun(nodes, edges) {
  if (!nodes.length) return '画布为空，没有可执行的节点';
  const byId = new Map(nodes.map((node) => [node.instanceId, node]));
  for (const edge of edges) {
    if (!byId.has(edge.from) || !byId.has(edge.to)) return `连线 ${edge.id} 指向不存在的节点`;
  }
  // 迭代式 Tarjan 求强连通分量
  const graph = new Map(nodes.map((node) => [node.instanceId, []]));
  for (const edge of edges) graph.get(edge.from).push(edge.to);
  let counter = 0;
  const indexOf = new Map();
  const lowOf = new Map();
  const onStack = new Set();
  const stack = [];
  const cycles = [];
  for (const start of graph.keys()) {
    if (indexOf.has(start)) continue;
    const work = [[start, 0]];
    while (work.length) {
      const frame = work[work.length - 1];
      const [nodeId] = frame;
      if (frame[1] === 0) {
        indexOf.set(nodeId, counter);
        lowOf.set(nodeId, counter);
        counter += 1;
        stack.push(nodeId);
        onStack.add(nodeId);
      }
      const neighbors = graph.get(nodeId);
      let advanced = false;
      while (frame[1] < neighbors.length) {
        const next = neighbors[frame[1]];
        frame[1] += 1;
        if (!indexOf.has(next)) {
          work.push([next, 0]);
          advanced = true;
          break;
        }
        if (onStack.has(next)) lowOf.set(nodeId, Math.min(lowOf.get(nodeId), indexOf.get(next)));
      }
      if (advanced) continue;
      if (lowOf.get(nodeId) === indexOf.get(nodeId)) {
        const component = [];
        let popped;
        do { popped = stack.pop(); onStack.delete(popped); component.push(popped); } while (popped !== nodeId);
        if (component.length > 1) cycles.push(component);
      }
      work.pop();
      if (work.length) {
        const parent = work[work.length - 1][0];
        lowOf.set(parent, Math.min(lowOf.get(parent), lowOf.get(nodeId)));
      }
    }
  }
  // 自环
  for (const edge of edges) if (edge.from === edge.to) cycles.push([edge.from]);
  for (const component of cycles) {
    const hasDecision = component.some((id) => normalizeExecutable(byId.get(id)).type === 'decision');
    if (!hasDecision) {
      const names = component.map((id) => byId.get(id)?.title || id).join(' → ');
      return `检测到不含判断节点的环路（${names}）：这样的环没有出口，拒绝执行`;
    }
  }
  return null;
}

// ---- 引擎 ----
export function createWorkflowEngine({ runStore, runBus }) {
  const activeRuns = new Map(); // runId -> run 状态（内存权威）

  function emit(run, type, payload = {}) {
    const event = runBus.emit(run.id, type, payload);
    run.events.push({ seq: event.seq, type, at: event.at, ...payload });
    if (run.events.length > 400) run.events.shift();
    return event;
  }

  async function persistNodeBoundary(run) {
    try { await runStore.saveRun(run); } catch (error) {
      console.error('[engine] 运行数据落盘失败:', error?.message || error);
    }
  }

  async function storeOutput(run, nodeRun, text) {
    if (typeof text === 'string' && text.length > runStore.INLINE_PAYLOAD_LIMIT) {
      nodeRun.outputTruncated = true;
      nodeRun.outputPreview = text.slice(0, 600);
      try {
        nodeRun.outputUrl = await runStore.writeLargePayload(run.id, nodeRun.nodeId, nodeRun.iteration, text);
      } catch {}
    } else {
      nodeRun.outputPreview = text;
    }
  }

  async function runLlmNode(run, node, exec, input) {
    const promptTemplate = exec.params.prompt
      || `上游产出：\n{{ input.text }}\n\n请完成本节点的职责，直接给出这一步的工作成果。`;
    const warn = (message) => emit(run, 'node_warn', { nodeId: node.instanceId, message });
    const userContent = resolveTemplate(promptTemplate, { input, pool: run.pool, runInput: run.input }, warn);
    const { text, usage } = await chatCompletion({
      model: exec.params.model || defaultLanguageModel(),
      messages: [
        {
          role: 'system',
          content: `你是流程「${run.workflowName}」中的自动执行单元，负责节点「${node.title}」。节点职责：${node.description || node.title}。基于输入完成职责，只输出这一步的成果本身，简洁、不解释角色、不加前后缀。`,
        },
        { role: 'user', content: userContent },
      ],
    });
    return { text, usage };
  }

  async function runDecisionNode(run, node, exec, input) {
    const question = exec.params.question || node.description || node.title;
    const warn = (message) => emit(run, 'node_warn', { nodeId: node.instanceId, message });
    const evidence = resolveTemplate('{{ input.text }}', { input, pool: run.pool, runInput: run.input }, warn);
    let lastRaw = '';
    for (let attempt = 0; attempt <= DECISION_RETRY; attempt += 1) {
      const { text, usage } = await chatCompletion({
        model: exec.params.model || defaultLanguageModel(),
        temperature: 0,
        responseFormat: { type: 'json_object' },
        messages: [
          { role: 'system', content: '你是流程判定器。只输出 JSON，不要任何解释。格式：{"pass": true|false, "reason": "不超过40字"}' },
          {
            role: 'user',
            content: `判定条件：${question}\n上游产出：\n${evidence}${attempt > 0 ? '\n\n注意：上次输出无法解析，这次只输出 JSON。' : ''}`,
          },
        ],
      });
      lastRaw = text;
      try {
        const parsed = JSON.parse(text);
        if (typeof parsed.pass === 'boolean') {
          return { pass: parsed.pass, reason: String(parsed.reason || ''), usage, raw: text };
        }
      } catch {}
    }
    const error = new Error('判定节点输出无法解析为 {pass, reason}');
    error.type = 'decision_unparseable';
    error.raw = lastRaw;
    throw error;
  }

  async function executeRun(run) {
    const byId = new Map(run.graph.nodes.map((node) => [node.instanceId, node]));
    const outEdges = new Map(run.graph.nodes.map((node) => [node.instanceId, []]));
    for (const edge of run.graph.edges) outEdges.get(edge.from).push(edge);
    const hasIncoming = new Set(run.graph.edges.map((edge) => edge.to));
    const queue = run.graph.nodes
      .filter((node) => !hasIncoming.has(node.instanceId))
      .map((node) => ({ nodeId: node.instanceId, input: { text: run.input || '' }, fromNodeId: null }));
    if (!queue.length) {
      throw Object.assign(new Error('没有找到入口节点（每个节点都有入边）'), { type: 'no_entry' });
    }
    const deadline = Date.now() + RUN_TIMEOUT_MS;

    while (queue.length) {
      if (run.cancelRequested) {
        run.status = 'canceled';
        return;
      }
      if (run.stepsUsed >= MAX_RUN_STEPS) {
        throw Object.assign(new Error(`超出运行步数预算（${MAX_RUN_STEPS}）`), { type: 'step_budget' });
      }
      if (Date.now() > deadline) {
        throw Object.assign(new Error('运行超时（5 分钟）'), { type: 'timeout' });
      }
      const token = queue.shift();
      const node = byId.get(token.nodeId);
      const exec = normalizeExecutable(node);
      run.iterations[node.instanceId] = (run.iterations[node.instanceId] || 0) + 1;
      const iteration = run.iterations[node.instanceId];
      const maxIterations = Number(exec.params.maxIterations) || MAX_NODE_ITERATIONS;
      if (iteration > maxIterations) {
        throw Object.assign(
          new Error(`节点「${node.title}」已执行 ${maxIterations} 轮，疑似死循环，已停止`),
          { type: 'loop_limit', nodeId: node.instanceId },
        );
      }
      run.stepsUsed += 1;
      const nodeRun = {
        nodeId: node.instanceId,
        title: node.title,
        execType: exec.type,
        iteration,
        status: 'running',
        startedAt: new Date().toISOString(),
        inputPreview: String(token.input?.text || '').slice(0, 600),
      };
      run.nodeRuns.push(nodeRun);
      emit(run, 'node_started', { nodeId: node.instanceId, iteration, execType: exec.type, title: node.title });
      await persistNodeBoundary(run);

      try {
        let outputText = '';
        let branch = null;
        if (exec.type === 'decision') {
          const verdict = await runDecisionNode(run, node, exec, token.input);
          branch = verdict.pass ? 'yes' : 'no';
          outputText = `${verdict.pass ? '是' : '否'}：${verdict.reason}`;
          nodeRun.pass = verdict.pass;
          nodeRun.reason = verdict.reason;
          nodeRun.tokens = verdict.usage?.total_tokens || null;
          run.pool.set(node.instanceId, { text: outputText, pass: verdict.pass, reason: verdict.reason });
        } else if (exec.type === 'noop') {
          outputText = token.input?.text || '';
          run.pool.set(node.instanceId, { text: outputText });
        } else {
          const result = await runLlmNode(run, node, exec, token.input);
          outputText = result.text;
          nodeRun.tokens = result.usage?.total_tokens || null;
          run.pool.set(node.instanceId, { text: outputText });
        }
        nodeRun.status = 'success';
        nodeRun.finishedAt = new Date().toISOString();
        await storeOutput(run, nodeRun, outputText);
        emit(run, 'node_finished', {
          nodeId: node.instanceId,
          iteration,
          status: 'success',
          pass: nodeRun.pass ?? null,
          outputPreview: String(outputText).slice(0, 240),
          tokens: nodeRun.tokens || null,
        });

        // 分发 token：decision 按判定走 yes/no 口；其余节点全部出边并行分叉
        const edges = outEdges.get(node.instanceId) || [];
        const activated = exec.type === 'decision'
          ? edges.filter((edge) => (edge.fromPort || 'output') === branch)
          : edges.filter((edge) => (edge.fromPort || 'output') !== 'yes' && (edge.fromPort || 'output') !== 'no');
        for (const edge of activated) {
          emit(run, 'edge_taken', { edgeId: edge.id, from: edge.from, to: edge.to, kind: edge.kind || null });
          queue.push({ nodeId: edge.to, input: { text: outputText }, fromNodeId: node.instanceId });
        }
        if (exec.type === 'decision') {
          for (const edge of edges.filter((e) => !activated.includes(e))) {
            emit(run, 'edge_skipped', { edgeId: edge.id, from: edge.from, to: edge.to });
          }
        }
      } catch (error) {
        nodeRun.status = 'failed';
        nodeRun.finishedAt = new Date().toISOString();
        nodeRun.error = error?.message || String(error);
        nodeRun.errorType = error?.type || 'node_error';
        if (error?.raw) nodeRun.rawOutput = String(error.raw).slice(0, 2000);
        emit(run, 'node_finished', { nodeId: node.instanceId, iteration, status: 'failed', error: nodeRun.error });
        throw Object.assign(new Error(`节点「${node.title}」执行失败：${nodeRun.error}`), {
          type: error?.type || 'node_error',
          nodeId: node.instanceId,
        });
      }
      await persistNodeBoundary(run);
    }
    run.status = 'success';
  }

  return {
    async startRun(workflow, { input = '' } = {}) {
      if (!isConfigured()) throw new Error('后端未配置模型 API Key，无法执行工作流');
      const graphError = validateGraphForRun(workflow.nodes || [], workflow.edges || []);
      if (graphError) throw new Error(graphError);
      const run = {
        id: `run-${randomUUID()}`,
        workflowId: workflow.id,
        workflowName: workflow.name || '未命名工作流',
        status: 'running',
        input,
        startedAt: new Date().toISOString(),
        finishedAt: null,
        stepsUsed: 0,
        iterations: {},
        nodeRuns: [],
        events: [],
        error: null,
        // 图快照冻结：边跑边改画布不影响本次运行，历史可复现
        graph: {
          hash: null,
          nodes: JSON.parse(JSON.stringify(workflow.nodes)),
          edges: JSON.parse(JSON.stringify(workflow.edges)),
        },
        pool: new Map(),
        cancelRequested: false,
      };
      activeRuns.set(run.id, run);
      emit(run, 'run_started', { workflowId: run.workflowId, workflowName: run.workflowName, nodeCount: run.graph.nodes.length });
      await persistNodeBoundary(run);

      (async () => {
        try {
          await executeRun(run);
        } catch (error) {
          run.status = ['step_budget', 'timeout'].includes(error?.type) ? 'timeout' : 'failed';
          if (error?.type === 'loop_limit') run.status = 'failed';
          run.error = { message: error?.message || String(error), type: error?.type || 'run_error', nodeId: error?.nodeId || null };
        } finally {
          // 清扫：终态时不能留任何 running 节点（防“永久转圈”）
          for (const nodeRun of run.nodeRuns) {
            if (nodeRun.status === 'running') {
              nodeRun.status = 'canceled';
              nodeRun.finishedAt = new Date().toISOString();
            }
          }
          if (run.status === 'running') run.status = 'failed';
          run.finishedAt = new Date().toISOString();
          const executed = new Set(run.nodeRuns.map((item) => item.nodeId));
          run.skippedNodes = run.graph.nodes.filter((node) => !executed.has(node.instanceId)).map((node) => node.instanceId);
          emit(run, 'run_finished', { status: run.status, error: run.error, stepsUsed: run.stepsUsed, skippedNodes: run.skippedNodes });
          run.poolSnapshot = Object.fromEntries(run.pool);
          delete run.pool;
          await persistNodeBoundary(run);
          activeRuns.delete(run.id);
          runBus.release(run.id);
        }
      })();

      return { runId: run.id };
    },

    cancelRun(runId) {
      const run = activeRuns.get(runId);
      if (!run) return false;
      run.cancelRequested = true;
      return true;
    },

    getActiveRun(runId) {
      return activeRuns.get(runId) || null;
    },

    serializeRun(run) {
      const { pool, ...rest } = run;
      return rest;
    },
  };
}
