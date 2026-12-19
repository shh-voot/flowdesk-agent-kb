const catalog = [
  { id: 'brief', category: 'input', icon: '文', title: '需求说明', short: '目标、范围和现有材料', description: '梳理项目目标、现有材料、预期结果与明确不做的范围。', duration: '0.5' },
  { id: 'code', category: 'input', icon: '</>', title: '代码与环境', short: '仓库、报错和运行环境', description: '检查代码仓库、依赖版本、运行方式和当前报错信息。', duration: '1' },
  { id: 'data', category: 'input', icon: 'DB', title: '数据准备', short: '数据清洗、划分与检查', description: '确认数据来源、字段、划分方式以及质量问题。', duration: '2' },
  { id: 'development', category: 'work', icon: '⌘', title: '功能开发', short: '实现或补充具体功能', description: '按确认后的边界实现功能，并保留清晰的改动说明。', duration: '3' },
  { id: 'model', category: 'work', icon: 'AI', title: '模型实验', short: '训练、微调、评估与复现', description: '配置并运行模型实验，记录参数、指标和可复现条件。', duration: '5' },
  { id: 'interface', category: 'work', icon: 'UI', title: '交互界面', short: '页面、动效与响应式布局', description: '完成界面布局、核心交互、状态反馈和移动端适配。', duration: '3' },
  { id: 'decision', category: 'work', kind: 'decision', icon: '?', title: '条件判断', short: '是否满足指定条件', description: '判断条件是否成立，并分别连接到“是”与“否”两个后续路径。', duration: '0.5' },
  { id: 'testing', category: 'output', icon: '✓', title: '测试验收', short: '运行检查与问题修复', description: '按验收条件测试核心流程，并记录已知限制与结果。', duration: '1', approval: true },
  { id: 'delivery', category: 'output', icon: '⇩', title: '交付说明', short: '文件、运行方法和修改记录', description: '整理交付文件、运行说明、修改清单与后续维护建议。', duration: '0.5', approval: true },
];

const themes = [
  { id: 'soft-sage-light', mode: 'light', name: '柔和鼠尾草', note: 'soft-sage · 浅色', shell: '#F3F5F4', panel: '#FFFFFF', canvas: '#FAFBFA', grid: '#E6E6E6', ink: '#2B2B2B', muted: '#666666', line: '#D8DEDA', accent: '#A5A3C3', complement: '#E3AE98', palette: ['#A5A3C3', '#AFDEF3', '#B9D2C8', '#E3AE98', '#F5EFBA'] },
  { id: 'ocean-mint-light', mode: 'light', name: '海洋薄荷', note: 'ocean-mint · 浅色', shell: '#EEF3F4', panel: '#FFFFFF', canvas: '#F8FBFB', grid: '#DDE7E7', ink: '#2B2B2B', muted: '#666666', line: '#D3DEDE', accent: '#598EBB', complement: '#E5A77D', palette: ['#598EBB', '#8CCDC6', '#948EC1', '#9CC896', '#E5A77D'] },
  { id: 'pastel-signal-light', mode: 'light', name: '马卡龙信号', note: 'pastel-signal · 浅色', shell: '#F5F3EF', panel: '#FFFFFF', canvas: '#FCFBF8', grid: '#E8E4DC', ink: '#2B2B2B', muted: '#666666', line: '#DED9CF', accent: '#95CEBE', complement: '#D4897E', palette: ['#D4897E', '#EDBF97', '#D1CB62', '#DAEAD7', '#95CEBE'] },
  { id: 'ocean-mint-dark', mode: 'dark', name: '深海薄荷', note: 'ocean-mint · 深色', shell: '#171B1E', panel: '#1E2427', canvas: '#101416', grid: '#293236', ink: '#EEF3F2', muted: '#93A19E', line: '#354044', accent: '#8CCDC6', complement: '#D59B74', palette: ['#598EBB', '#8CCDC6', '#948EC1', '#9CC896', '#D59B74'] },
  { id: 'cool-lilac-dark', mode: 'dark', name: '深色丁香', note: 'cool-lilac · 深色', shell: '#1A1920', panel: '#24222B', canvas: '#111016', grid: '#302E39', ink: '#F1EEF3', muted: '#9D98A5', line: '#3B3845', accent: '#B0C2E4', complement: '#D6B66F', palette: ['#7788B4', '#B0C2E4', '#D9BCCD', '#D6B66F', '#75AAD2'] },
  { id: 'terracotta-dark', mode: 'dark', name: '陶土夜色', note: 'terracotta-focus · 深色', shell: '#1C1A19', panel: '#262321', canvas: '#121110', grid: '#332F2C', ink: '#F2EFEB', muted: '#A39B94', line: '#403A36', accent: '#EBA48F', complement: '#75B8B0', palette: ['#61847D', '#A6C9C1', '#EED5BE', '#EBA48F', '#75B8B0'] },
];

const templates = [
  { name: '代码调试与交付', description: '报错修复、环境配置和功能补充', ids: ['brief', 'code', 'development', 'testing', 'delivery'] },
  { name: '模型训练与复现', description: '数据、训练、评估和实验交付', ids: ['brief', 'data', 'code', 'model', 'testing', 'delivery'] },
  { name: '交互页面开发', description: '界面设计、开发、测试和交付', ids: ['brief', 'interface', 'testing', 'delivery'] },
  { name: '试卷命题与审批', description: '命题、试做、审批、印刷检查和异常回流', kind: 'exam', count: 15 },
];

const $ = (selector) => document.querySelector(selector);
const els = {
  name: $('#workflow-name'), save: $('#save-state'), library: $('#module-library'), search: $('#module-search'), libraryCount: $('#library-count'), libraryEmpty: $('#library-empty'),
  workflowSelector: $('#workflow-library-selector'), workflowActiveName: $('#workflow-active-name'), workflowMenu: $('#workflow-library-menu'), workflowList: $('#workflow-library-list'), workflowCreateDialog: $('#workflow-create-dialog'), workflowCreateForm: $('#workflow-create-form'),
  viewport: $('#canvas-viewport'), stage: $('#canvas-stage'), nodes: $('#node-layer'), edges: $('#edge-layer'), empty: $('#empty-canvas'), stats: $('#canvas-stats'), zoom: $('#zoom-value'),
  inspector: $('.inspector-panel'), inspectorEmpty: $('#inspector-empty'), form: $('#inspector-form'), inspectorTitle: $('#inspector-title'), title: $('#step-title'), description: $('#step-description'), duration: $('#step-duration'), priority: $('#step-priority'), approval: $('#step-approval'), nodeColor: $('#node-color'), nodeAccent: $('#node-accent'), nodeText: $('#node-text'), total: $('#total-duration'), connections: $('#connection-count'),
  undo: $('#undo-button'), redo: $('#redo-button'), backdrop: $('#backdrop'), themeDrawer: $('#theme-drawer'), templateDrawer: $('#template-drawer'), toast: $('#toast'), run: $('#run-overlay'),
  workflowWorkspace: $('#workflow-workspace'), knowledgeWorkspace: $('#knowledge-workspace'), kbFileInput: $('#kb-file-input'), kbDropzone: $('#kb-dropzone'), kbSourceList: $('#kb-source-list'), kbSourceEmpty: $('#kb-source-empty'), kbDocumentCount: $('#kb-document-count'), kbUploadProgress: $('#upload-progress'), kbHealth: $('#kb-health'), modelStatus: $('#model-status'), chatFeed: $('#chat-feed'), chatEmpty: $('#chat-empty'), queryForm: $('#query-form'), queryInput: $('#query-input'), querySend: $('#query-send'), embeddingModel: $('#embedding-model'), languageModel: $('#language-model'), topK: $('#top-k'), threshold: $('#similarity-threshold'), kbLibrarySelector: $('#kb-library-selector'), kbLibraryMenu: $('#kb-library-menu'), kbLibraryList: $('#kb-library-list'), kbCreateDialog: $('#kb-create-dialog'), kbCreateForm: $('#kb-create-form'),
  commandOverlay: $('#command-overlay'), commandSearch: $('#command-search'), commandList: $('#command-list'), commandButton: $('#command-button'), knowledgeContext: $('.knowledge-context'), knowledgeContextSummary: $('#knowledge-context-summary'),
  vectorView: $('#vector-view'), vectorCanvas: $('#vector-canvas'), vectorLoading: $('#vector-loading'), vectorEmpty: $('#vector-empty'), vectorTip: $('#vector-tip'), vectorInspector: $('#vector-inspector'), profileButton: $('#profile-button'), loginScreen: $('#login-screen'), loginScene: $('.login-scene'), loginForm: $('#login-form'), loginEmail: $('#login-email'), loginPassword: $('#login-password'), loginError: $('#login-error'), loginCanvas: $('#login-network-canvas'), loginThemeToggle: $('#login-theme-toggle'), loginDestOptions: $('#login-dest-options'), loginDestKnowledge: $('#login-destination-knowledge'), loginDestWorkflow: $('#login-destination-workflow'), loginKbMeta: $('#login-kb-meta'), loginKbStatus: $('#login-kb-status'),
};

let state = {
  name: '交互页面开发', nodes: [], edges: [], selectedNode: null, selectedEdge: null,
  view: { x: 80, y: 65, zoom: 1 }, theme: { ...themes[0], showGrid: true, nodeStyle: 'glass' },
};
let history = [];
let future = [];
let activeCategory = 'all';
let activeThemeMode = 'light';
let activeTool = 'select';
let linkSource = null;
let linkSourcePort = 'output';
let interaction = null;
let toastTimer;
let saveTimer;
let serverAvailable = false;
// 工作流执行的前端可视化状态（SSE 事件驱动；定义提前到状态区避免渲染函数先于声明引用）
const runViz = { runId: null, active: false, lastSeq: 0, nodeStates: new Map(), edgeStates: new Map(), source: null, frame: 0 };
// 框选多选集合：纯运行时状态，不进快照与撤销栈
const multiSelection = new Set();
const legacyStorageKey = 'flowdesk-canvas-v3';
const workflowIndexKey = 'flowdesk-workflow-index-v1';
let workflowState = { workflows: [], activeId: localStorage.getItem('flowdesk-active-workflow') || null };
let kbState = { knowledgeBases: [], activeId: localStorage.getItem('flowdesk-active-kb') || 'default', documents: [], chunks: 0, configured: false };
let currentWorkspace = 'workflow';
let recentNodeId = null;
let recentEdgeId = null;
let commandIndex = 0;
let activeKnowledgeView = 'chat';
let vectorGraph = null;
let vectorResizeFrame = 0;
let loginAnimationFrame = 0;
let loginField = { x: 0, y: 0, active: false, warp: null };
let loginIdleTimer = 0;
let umbrellaPoleFrame = 0;
let umbrellaPoleResizeObserver = null;

const makeId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
const snapshot = (value = state) => JSON.stringify(value);
const formatDuration = (value) => Number(value) === .5 ? '半天' : `${Number(value)} 天`;
const workflowStorageKey = (workflowId) => `${legacyStorageKey}:${workflowId || 'local-default'}`;

function normalizeWorkflowState(saved = {}) {
  const next = {
    ...saved,
    name: String(saved.name || '未命名工作流').trim().slice(0, 64) || '未命名工作流',
    nodes: Array.isArray(saved.nodes) ? saved.nodes : [],
    edges: Array.isArray(saved.edges) ? saved.edges : [],
    view: { x: 35, y: 25, zoom: .82, ...(saved.view || {}) },
    theme: { ...themes[0], ...(saved.theme || {}) },
    selectedNode: null,
    selectedEdge: null,
  };
  if (!Array.isArray(next.theme.palette) || !next.theme.palette.length) next.theme.palette = [...themes[0].palette];
  if (!['macaron', 'glass'].includes(next.theme.nodeStyle)) next.theme.nodeStyle = 'glass';
  if (!['curve', 'ortho', 'straight', 'classic'].includes(next.edgeStyle)) next.edgeStyle = 'curve';
  return next;
}

function saveWorkflowIndex() {
  localStorage.setItem(workflowIndexKey, JSON.stringify(workflowState.workflows));
  if (workflowState.activeId) localStorage.setItem('flowdesk-active-workflow', workflowState.activeId);
}

function upsertWorkflowSummary(summary) {
  const index = workflowState.workflows.findIndex((item) => item.id === summary.id);
  if (index >= 0) workflowState.workflows[index] = { ...workflowState.workflows[index], ...summary };
  else workflowState.workflows.unshift(summary);
  saveWorkflowIndex();
}

function currentWorkflowSummary() {
  return workflowState.workflows.find((item) => item.id === workflowState.activeId) || null;
}

function nodeFromCatalog(catalogId, x, y) {
  const base = catalog.find((item) => item.id === catalogId);
  const colorIndex = Math.max(0, catalog.findIndex((item) => item.id === catalogId)) % state.theme.palette.length;
  const fill = state.theme.palette[colorIndex];
  return { ...base, instanceId: makeId(), x, y, priority: 'normal', approval: Boolean(base.approval), color: fill, accent: fill, text: '#2B2B2B' };
}

function createExamWorkflowData(name = '试卷命题与审批') {
  // 主链左右交错成阶梯状下行，弧线连线随之左右摆动，避免一根直线到底
  const definitions = [
    ['brief', '完成 A、B 两版命题', '专业课教师完成试卷命题，形成 A、B 两版试卷。', 520, 120],
    ['testing', '组织教师试做', '组织其他教师试做，检查题量、试题质量、参考答案和评分标准。', 1000, 240],
    ['testing', '试做教师签字', '试做教师在《命题审批表》上签字确认。', 520, 360],
    ['development', '系主任收齐材料', '各系主任收齐 A 卷和《命题审批表》。', 1000, 480],
    ['delivery', '提交考务秘书', '以系为单位，将试卷与审批材料交考务秘书。', 520, 600],
    ['data', '汇总试卷与审批表', '考务秘书汇总 A 卷和《命题审批表》，检查材料完整性。', 1000, 720],
    ['testing', '教学院长审批', '提交教学院长审批并签字确认。', 520, 840],
    ['delivery', '移交教务科', '考务秘书将试卷及签字后的审批表交教务科。', 1000, 960],
    ['development', '预约试卷印刷', '与教务科确认并预约试卷印刷时间。', 520, 1080],
    ['brief', '主考教师提前到场', '正式考试前，主考教师提前 1 小时到发卷教室。', 1000, 1200],
    ['testing', '检查试卷印刷质量', '主考教师再次检查试卷印刷质量、页码、题目和装订情况。', 520, 1340],
    ['decision', '试卷是否无误？', '判断试卷内容与印刷质量是否满足正式考试要求。', 760, 1540],
    ['testing', '签署核对确认表', '确认无误后，在《试卷核对确认表》上签字。', 420, 1800],
    ['development', '联系相关部门处理', '联系考务秘书和教务科处理问题，处理后重新检查试卷。', 1100, 1800],
    ['delivery', '正常发卷考试', '按照考试安排完成试卷交接，并正常发卷考试。', 420, 2020],
  ];
  const nodes = definitions.map(([catalogId, title, description, x, y], index) => ({
    ...nodeFromCatalog(catalogId, x, y),
    title,
    description,
    duration: index === 11 ? '0.5' : index === 14 ? '1' : '0.5',
    approval: ['testing', 'delivery'].includes(catalogId),
  }));
  const edges = nodes.slice(0, 11).map((node, index) => ({ id: makeId(), from: node.instanceId, to: nodes[index + 1].instanceId, fromPort: 'output' }));
  edges.push(
    { id: makeId(), from: nodes[11].instanceId, to: nodes[12].instanceId, fromPort: 'yes' },
    { id: makeId(), from: nodes[12].instanceId, to: nodes[14].instanceId, fromPort: 'output' },
    { id: makeId(), from: nodes[11].instanceId, to: nodes[13].instanceId, fromPort: 'no' },
    { id: makeId(), from: nodes[13].instanceId, to: nodes[10].instanceId, fromPort: 'output', kind: 'return' },
  );
  return normalizeWorkflowState({
    name,
    nodes,
    edges,
    view: { x: 40, y: 25, zoom: .48 },
    theme: { ...state.theme, nodeStyle: state.theme.nodeStyle || 'glass' },
  });
}

function commit(mutator, message) {
  if (runViz.active) { showToast('工作流运行中，画布暂为只读'); return; }
  if (runViz.runId && !runViz.active) clearRunViz();
  history.push(snapshot());
  if (history.length > 50) history.shift();
  future = [];
  mutator();
  scheduleSave();
  render();
  if (message) showToast(message);
}

function scheduleSave() {
  els.save.textContent = '保存中';
  clearTimeout(saveTimer);
  const workflowId = workflowState.activeId;
  const payload = snapshot();
  localStorage.setItem(workflowStorageKey(workflowId), payload);
  if (workflowId) {
    upsertWorkflowSummary({
      id: workflowId,
      name: state.name,
      nodes: state.nodes.length,
      edges: state.edges.length,
      updatedAt: new Date().toISOString(),
    });
  }
  saveTimer = setTimeout(() => saveToServer(workflowId, payload), 450);
}

async function saveToServer(workflowId = workflowState.activeId, payload = snapshot()) {
  if (!workflowId) return;
  localStorage.setItem(workflowStorageKey(workflowId), payload);
  try {
    if (workflowId.startsWith('local-')) throw new Error('local workflow');
    const response = await fetch(`/api/workflows/${encodeURIComponent(workflowId)}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: payload });
    if (!response.ok) throw new Error('save failed');
    const data = await response.json();
    serverAvailable = true;
    if (data.summary) upsertWorkflowSummary(data.summary);
    els.save.textContent = '服务端已保存';
    renderWorkflowLibrary();
  } catch {
    serverAvailable = false;
    els.save.textContent = '本机已保存';
  }
}

async function loadState() {
  let loaded = false;
  try {
    const response = await fetch('/api/workflows', { cache: 'no-store' });
    if (!response.ok) throw new Error('workflow list failed');
    const data = await response.json();
    workflowState.workflows = Array.isArray(data.workflows) ? data.workflows : [];
    const preferredId = workflowState.workflows.some((item) => item.id === workflowState.activeId) ? workflowState.activeId : data.activeId || workflowState.workflows[0]?.id;
    if (!preferredId) throw new Error('empty workflow list');
    const workflowResponse = await fetch(`/api/workflows/${encodeURIComponent(preferredId)}`, { cache: 'no-store' });
    if (!workflowResponse.ok) throw new Error('workflow load failed');
    state = normalizeWorkflowState(await workflowResponse.json());
    workflowState.activeId = preferredId;
    localStorage.setItem(workflowStorageKey(preferredId), snapshot());
    saveWorkflowIndex();
    if (preferredId !== data.activeId) fetch(`/api/workflows/${encodeURIComponent(preferredId)}/activate`, { method: 'POST' }).catch(() => {});
    serverAvailable = true;
    loaded = true;
  } catch {
    try {
      workflowState.workflows = JSON.parse(localStorage.getItem(workflowIndexKey) || '[]');
      workflowState.activeId = workflowState.workflows.some((item) => item.id === workflowState.activeId) ? workflowState.activeId : workflowState.workflows[0]?.id || 'local-default';
      const saved = JSON.parse(localStorage.getItem(workflowStorageKey(workflowState.activeId)) || localStorage.getItem(legacyStorageKey) || 'null');
      if (saved?.nodes) {
        state = normalizeWorkflowState(saved);
        loaded = true;
      }
    } catch {}
  }
  if (!loaded) {
    state = normalizeWorkflowState(state);
    applyTemplateData(2, false);
    workflowState.activeId = workflowState.activeId || 'local-default';
  }
  if (!workflowState.workflows.some((item) => item.id === workflowState.activeId)) {
    workflowState.workflows.unshift({ id: workflowState.activeId, name: state.name, nodes: state.nodes.length, edges: state.edges.length, updatedAt: new Date().toISOString() });
  }
  saveWorkflowIndex();
  render();
  if (!loaded) scheduleSave();
}

function renderWorkflowLibrary() {
  const active = currentWorkflowSummary();
  els.workflowActiveName.textContent = state.name || active?.name || '未命名工作流';
  els.name.value = state.name || active?.name || '未命名工作流';
  els.workflowList.innerHTML = workflowState.workflows.map((workflow) => {
    const isActive = workflow.id === workflowState.activeId;
    const nodeCount = isActive ? state.nodes.length : Number(workflow.nodes || 0);
    const edgeCount = isActive ? state.edges.length : Number(workflow.edges || 0);
    return `<div class="workflow-library-option ${isActive ? 'is-active' : ''}" role="option" aria-selected="${isActive}" tabindex="0" data-workflow-id="${escapeHtml(workflow.id)}"><i>⌘</i><span><strong>${escapeHtml(isActive ? state.name : workflow.name)}</strong><small>${nodeCount} 个模块 · ${edgeCount} 条连接</small></span><button class="workflow-delete-button" type="button" data-delete-workflow="${escapeHtml(workflow.id)}" aria-label="删除 ${escapeHtml(workflow.name)}" ${workflowState.workflows.length <= 1 ? 'disabled' : ''}>×</button></div>`;
  }).join('');
}

async function switchWorkflow(workflowId) {
  if (!workflowId || workflowId === workflowState.activeId) {
    els.workflowMenu.hidden = true;
    els.workflowSelector.setAttribute('aria-expanded', 'false');
    return;
  }
  const previousId = workflowState.activeId;
  clearTimeout(saveTimer);
  if (previousId) await saveToServer(previousId, snapshot());
  els.save.textContent = '正在切换';
  try {
    let saved;
    try {
      const response = await fetch(`/api/workflows/${encodeURIComponent(workflowId)}`, { cache: 'no-store' });
      if (!response.ok) throw new Error('load failed');
      saved = await response.json();
      await fetch(`/api/workflows/${encodeURIComponent(workflowId)}/activate`, { method: 'POST' });
      serverAvailable = true;
    } catch {
      saved = JSON.parse(localStorage.getItem(workflowStorageKey(workflowId)) || 'null');
      if (!saved) throw new Error('无法读取这个工作流');
      serverAvailable = false;
    }
    state = normalizeWorkflowState(saved);
    workflowState.activeId = workflowId;
    history = [];
    future = [];
    saveWorkflowIndex();
    render();
    els.save.textContent = serverAvailable ? '服务端已保存' : '本机已保存';
    showToast(`已进入“${state.name}”`);
  } catch (error) {
    els.save.textContent = '切换失败';
    showToast(error.message);
  } finally {
    els.workflowMenu.hidden = true;
    els.workflowSelector.setAttribute('aria-expanded', 'false');
  }
}

function renderLibrary() {
  const query = els.search.value.trim().toLowerCase();
  const visible = catalog.filter((item) => (activeCategory === 'all' || item.category === activeCategory) && (!query || `${item.title}${item.short}`.toLowerCase().includes(query)));
  els.library.innerHTML = visible.map((item) => `<button class="library-module" type="button" draggable="true" data-module-id="${item.id}"><span class="module-icon">${item.icon}</span><span><strong>${item.title}</strong><small>${item.short}</small></span></button>`).join('');
  els.libraryCount.textContent = visible.length;
  els.libraryEmpty.hidden = visible.length > 0;
}

function renderNodes() {
  els.nodes.innerHTML = state.nodes.map((node) => {
    const isDecision = node.kind === 'decision';
    const outputPorts = isDecision
      ? ''
      : '<span class="node-port output" data-port="output" title="输出连接点"></span>';
    // 是/否端口内嵌在分支行里：端口随内容流移动，字号或行高变化时连线锚点不再错位。
    const decisionRows = isDecision
      ? '<div class="decision-branches" aria-label="判断分支"><span class="decision-branch decision-branch--yes"><b>是</b><small>条件成立</small><span class="node-port output decision-output decision-output--yes" data-port="yes" title="是分支连接点"></span></span><span class="decision-branch decision-branch--no"><b>否</b><small>条件不成立</small><span class="node-port output decision-output decision-output--no" data-port="no" title="否分支连接点"></span></span></div>'
      : '';
    const runState = runViz.nodeStates.get(node.instanceId);
    const runAttr = runState ? ` data-run-state="${runState.state}"` : '';
    const runBadge = runState && runState.state !== 'skipped'
      ? `<span class="node-run-badge" data-state="${runState.state}">${runState.state === 'running' ? `第 ${runState.iteration} 轮` : runState.state === 'success' ? (runState.pass === true ? '判定：是' : runState.pass === false ? '判定：否' : '完成') : '失败'}</span>`
      : '';
    const sizeStyle = `${node.w ? `width:${node.w}px;` : ''}${node.h ? `min-height:${node.h}px;` : ''}`;
    return `<article class="workflow-node ${isDecision ? 'workflow-node--decision' : ''} ${node.instanceId === state.selectedNode || multiSelection.has(node.instanceId) ? 'is-selected' : ''} ${node.instanceId === linkSource ? 'is-link-source' : ''} ${node.instanceId === recentNodeId ? 'node-arrive' : ''} ${interaction?.type === 'node' && interaction.id === node.instanceId ? 'is-dragging' : ''}"${runAttr} data-node-id="${node.instanceId}" style="left:${node.x}px;top:${node.y}px;${sizeStyle}--node-color:${node.color};--node-accent:${node.accent};--node-text:${node.text}" tabindex="0" role="button" aria-label="模块 ${escapeHtml(node.title)}"><span class="node-port input" data-port="input" title="输入连接点"></span><header class="node-header"><span class="module-icon">${node.icon}</span><strong>${escapeHtml(node.title)}</strong><span class="node-meta">${formatDuration(node.duration)}</span></header><section class="node-body"><small class="node-description">${escapeHtml(node.description)}</small>${decisionRows}</section>${outputPorts}${node.approval ? '<span class="approval-badge">确认</span>' : ''}${runBadge}<span class="node-resize" data-resize title="拖动调整大小"></span></article>`;
  }).join('');
  els.empty.hidden = state.nodes.length > 0;
}

function nodeCenter(id, side, port = 'output') {
  const node = state.nodes.find((item) => item.instanceId === id);
  if (!node) return null;
  // 优先读端口的真实布局位置（render() 先跑 renderNodes 再跑 renderEdges，DOM 已就绪）：
  // 字号、行高、内容长度变化都不会让连线脱靶。用 offset 链而非 getBoundingClientRect，
  // 使锚点对 is-dragging 缩放、hover 位移、入场动画等 transform 一律免疫。
  const nodeEl = els.nodes.querySelector(`[data-node-id="${node.instanceId}"]`);
  const portEl = nodeEl?.querySelector(side === 'input' ? '[data-port="input"]' : `[data-port="${port}"]`);
  if (portEl) {
    // .node-port 固定 top:50% + translateY(-50%)：offsetTop 已落在视觉中心，y 不再加半高
    let x = portEl.offsetLeft + portEl.offsetWidth / 2;
    let y = portEl.offsetTop;
    let cur = portEl.offsetParent;
    while (cur && cur !== nodeEl && nodeEl.contains(cur)) {
      x += cur.offsetLeft;
      y += cur.offsetTop;
      cur = cur.offsetParent;
    }
    return { x: node.x + x, y: node.y + y };
  }
  // 首帧等 DOM 未建时的几何兜底
  const isDecision = node.kind === 'decision';
  const y = side === 'output' && isDecision
    ? node.y + (port === 'no' ? 116 : 86)
    : node.y + (isDecision ? 78 : 62);
  return { x: node.x + (side === 'output' ? (node.w || 230) : 0), y };
}

function trim1(value) { return Math.round(value * 10) / 10; }

function nodeBox(node) {
  const el = els.nodes.querySelector(`[data-node-id="${node.instanceId}"]`);
  const height = el?.offsetHeight || node.h || (node.kind === 'decision' ? 156 : 125);
  const width = el?.offsetWidth || node.w || 230;
  return { left: node.x, right: node.x + width, top: node.y, bottom: node.y + height };
}

// 回流线要横穿回目标节点上方，这里找出目标正上方最近一张卡片，把横向通道放进两者的空隙里，
// 避免像旧实现那样直接从目标卡片身上压过去（节点层在连线层之后，会把线盖掉）。
function returnLaneY(target) {
  const box = nodeBox(target);
  let ceiling = -Infinity;
  state.nodes.forEach((node) => {
    if (node.instanceId === target.instanceId) return;
    const other = nodeBox(node);
    if (other.bottom > box.top) return;
    if (other.right < box.left - 140 || other.left > box.right + 140) return;
    ceiling = Math.max(ceiling, other.bottom);
  });
  const gap = ceiling === -Infinity ? 96 : box.top - ceiling;
  return box.top - Math.min(38, Math.max(12, gap / 2));
}

function roundedRoute(points, radius = 24) {
  let d = `M ${trim1(points[0].x)} ${trim1(points[0].y)}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const prev = points[i - 1];
    const corner = points[i];
    const next = points[i + 1];
    const inLen = Math.hypot(corner.x - prev.x, corner.y - prev.y);
    const outLen = Math.hypot(next.x - corner.x, next.y - corner.y);
    const r = Math.min(radius, inLen / 2, outLen / 2);
    if (!(r > 0.5)) { d += ` L ${trim1(corner.x)} ${trim1(corner.y)}`; continue; }
    const enter = { x: corner.x + ((prev.x - corner.x) / inLen) * r, y: corner.y + ((prev.y - corner.y) / inLen) * r };
    const exit = { x: corner.x + ((next.x - corner.x) / outLen) * r, y: corner.y + ((next.y - corner.y) / outLen) * r };
    d += ` L ${trim1(enter.x)} ${trim1(enter.y)} Q ${trim1(corner.x)} ${trim1(corner.y)}, ${trim1(exit.x)} ${trim1(exit.y)}`;
  }
  const end = points[points.length - 1];
  return `${d} L ${trim1(end.x)} ${trim1(end.y)}`;
}

function backwardRoute(edge, a, b, radius) {
  const target = state.nodes.find((node) => node.instanceId === edge.to);
  const laneY = target ? returnLaneY(target) : Math.min(a.y, b.y) - 76;
  return roundedRoute([
    { x: a.x, y: a.y },
    { x: a.x + 92, y: a.y },
    { x: a.x + 92, y: laneY },
    { x: b.x - 88, y: laneY },
    { x: b.x - 88, y: b.y },
    { x: b.x, y: b.y },
  ], radius);
}

// 四种连线风格：curve 圆滑弧线 / ortho 直角走线 / straight 直连线段 / classic 经典右侧绕行
function edgePath(edge) {
  const a = nodeCenter(edge.from, 'output', edge.fromPort);
  const b = nodeCenter(edge.to, 'input');
  if (!a || !b) return '';
  const style = state.edgeStyle || 'curve';
  if (style === 'straight') return `M ${trim1(a.x)} ${trim1(a.y)} L ${trim1(b.x)} ${trim1(b.y)}`;
  const forward = b.x >= a.x + 30;
  if (style === 'classic') {
    // 改造前的原版算法原样保留：竖排 / 回流时沿右侧 90px 竖直走廊双段贝塞尔绕行，
    // 长任务链竖着排的时候观感是"一条线顺右边下来"。
    if (forward) {
      const bend = Math.max(60, Math.abs(b.x - a.x) * .45);
      return `M ${a.x} ${a.y} C ${a.x + bend} ${a.y}, ${b.x - bend} ${b.y}, ${b.x} ${b.y}`;
    }
    const detourX = Math.max(a.x, b.x) + 90;
    const midY = a.y + (b.y - a.y) / 2;
    return `M ${a.x} ${a.y} C ${detourX} ${a.y}, ${detourX} ${a.y}, ${detourX} ${midY} C ${detourX} ${b.y}, ${b.x - 70} ${b.y}, ${b.x} ${b.y}`;
  }
  if (style === 'curve') {
    if (forward) {
      const bend = Math.max(60, Math.abs(b.x - a.x) * .45);
      return `M ${a.x} ${a.y} C ${a.x + bend} ${a.y}, ${b.x - bend} ${b.y}, ${b.x} ${b.y}`;
    }
    return backwardRoute(edge, a, b, 56);
  }
  if (forward) {
    const midX = (a.x + b.x) / 2;
    return roundedRoute([{ x: a.x, y: a.y }, { x: midX, y: a.y }, { x: midX, y: b.y }, { x: b.x, y: b.y }], 14);
  }
  return backwardRoute(edge, a, b, 14);
}

// defs 必须跟着一起重建：renderEdges 用 innerHTML 整层替换，写在 index.html 里的 marker 会被抹掉。
const EDGE_MARKER_DEFS = '<defs><marker id="edge-arrow" viewBox="0 0 12 12" refX="10.6" refY="6" markerWidth="13" markerHeight="13" markerUnits="userSpaceOnUse" orient="auto"><path class="edge-arrow" d="M1.4 1.8 L11 6 L1.4 10.2 Z" /></marker></defs>';

function renderEdges() {
  els.edges.innerHTML = EDGE_MARKER_DEFS + state.edges.map((edge) => {
    const d = edgePath(edge);
    const branchClass = edge.kind === 'return' ? 'branch-return' : edge.fromPort === 'yes' ? 'branch-yes' : edge.fromPort === 'no' ? 'branch-no' : '';
    const edgeState = runViz.edgeStates.get(edge.id);
    const stateAttr = edgeState ? ` data-edge-state="${edgeState}"` : '';
    return `<g data-edge-id="${edge.id}"${stateAttr}><path class="edge-hit" d="${d}"></path><path class="edge ${branchClass} ${edge.id === state.selectedEdge ? 'is-selected' : ''} ${edge.id === recentEdgeId ? 'is-recent' : ''}" d="${d}" marker-end="url(#edge-arrow)"></path></g>`;
  }).join('');
}

function applyTheme() {
  const root = document.documentElement;
  const t = state.theme;
  root.style.setProperty('--shell', t.shell);
  root.style.setProperty('--panel', t.panel);
  root.style.setProperty('--canvas', t.canvas);
  root.style.setProperty('--grid', t.grid);
  root.style.setProperty('--ink', t.ink);
  root.style.setProperty('--muted', t.muted);
  root.style.setProperty('--line', t.line);
  root.style.setProperty('--panel-soft', t.mode === 'light' ? '#EEF1F0' : '#2A2F31');
  root.style.setProperty('--line-strong', t.mode === 'light' ? '#AEBBB5' : '#56605C');
  root.style.setProperty('--accent', t.accent);
  root.style.setProperty('--accent-soft', `${t.accent}24`);
  root.style.setProperty('--accent-complement', t.complement || t.palette?.[3] || t.accent);
  root.style.setProperty('--accent-complement-soft', `${t.complement || t.palette?.[3] || t.accent}24`);
  (t.palette || []).slice(0, 5).forEach((color, index) => root.style.setProperty(`--palette-${index + 1}`, color));
  root.dataset.nodeStyle = t.nodeStyle === 'macaron' ? 'macaron' : 'glass';
  document.documentElement.style.colorScheme = t.mode;
  els.viewport.classList.toggle('no-grid', !t.showGrid);
  $('.color-dot').style.background = t.accent;
}

function renderInspector() {
  const node = state.nodes.find((item) => item.instanceId === state.selectedNode);
  els.inspectorEmpty.hidden = Boolean(node);
  els.form.hidden = !node;
  els.inspector.classList.toggle('has-selection', Boolean(node));
  if (node) {
    els.inspectorTitle.textContent = node.title;
    els.title.value = node.title;
    els.description.value = node.description;
    els.duration.value = node.duration;
    els.priority.value = node.priority;
    els.approval.checked = node.approval;
    els.nodeColor.value = node.color;
    els.nodeAccent.value = node.accent;
    els.nodeText.value = node.text;
  }
  els.total.textContent = formatDuration(state.nodes.reduce((sum, nodeItem) => sum + Number(nodeItem.duration), 0));
  els.connections.textContent = `${state.edges.length} 条`;
}

// 画布网格画在 viewport 背景上，不在变换层里：这里让网格的尺寸与相位跟随视图，任何缩放级别都与节点坐标对齐
function applyViewTransform() {
  const { x, y, zoom } = state.view;
  els.stage.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`;
  const cell = 20 * zoom;
  els.viewport.style.backgroundSize = `${cell}px ${cell}px`;
  els.viewport.style.backgroundPosition = `${x}px ${y}px`;
}

function render() {
  applyTheme();
  renderWorkflowLibrary();
  applyViewTransform();
  els.zoom.textContent = `${Math.round(state.view.zoom * 100)}%`;
  renderLibrary(); renderNodes(); renderEdges(); renderInspector();
  document.querySelectorAll('[data-edge-style]').forEach((button) => button.classList.toggle('is-active', button.dataset.edgeStyle === (state.edgeStyle || 'curve')));
  els.stats.textContent = `${state.nodes.length} 个模块 · ${state.edges.length} 条连接`;
  els.undo.disabled = history.length === 0; els.redo.disabled = future.length === 0;
}

function selectNode(id) {
  state.selectedNode = id; state.selectedEdge = null; renderNodes(); renderEdges(); renderInspector();
}

function addNode(catalogId, clientX, clientY) {
  const rect = els.viewport.getBoundingClientRect();
  const x = (clientX - rect.left - state.view.x) / state.view.zoom - 115;
  const y = (clientY - rect.top - state.view.y) / state.view.zoom - 62;
  commit(() => { const node = nodeFromCatalog(catalogId, Math.max(20, x), Math.max(20, y)); state.nodes.push(node); state.selectedNode = node.instanceId; }, '模块已添加');
  recentNodeId = state.selectedNode;
  renderNodes();
  setTimeout(() => { recentNodeId = null; }, 420);
}

function connectNodes(from, to, fromPort = 'output') {
  if (!from || !to || from === to) return;
  if (state.edges.some((edge) => edge.from === from && edge.to === to && (edge.fromPort || 'output') === fromPort)) { showToast('这个分支已经连接到目标模块'); return; }
  commit(() => { const edge = { id: makeId(), from, to, fromPort }; state.edges.push(edge); recentEdgeId = edge.id; }, fromPort === 'yes' ? '“是”分支连接已创建' : fromPort === 'no' ? '“否”分支连接已创建' : '连接已创建');
  setTimeout(() => { recentEdgeId = null; }, 1400);
}

function applyTemplateData(index, shouldCommit = true) {
  const template = templates[index];
  const build = () => {
    if (template.kind === 'exam') {
      state = createExamWorkflowData(template.name);
      return;
    }
    state.name = template.name;
    state.nodes = template.ids.map((id, i) => nodeFromCatalog(id, 180 + (i % 2) * 330, 230 + Math.floor(i / 2) * 180));
    state.edges = state.nodes.slice(0, -1).map((node, i) => ({ id: makeId(), from: node.instanceId, to: state.nodes[i + 1].instanceId }));
    state.selectedNode = null; state.selectedEdge = null; state.view = { x: 35, y: 25, zoom: .82 };
  };
  if (shouldCommit) commit(build, `已应用“${template.name}”`); else build();
}

function showToast(message) { clearTimeout(toastTimer); els.toast.classList.remove('is-visible'); void els.toast.offsetWidth; els.toast.textContent = message; els.toast.classList.add('is-visible'); toastTimer = setTimeout(() => els.toast.classList.remove('is-visible'), 1700); }
function closeDrawers() { document.querySelectorAll('.side-drawer').forEach((drawer) => { drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); }); setTimeout(() => { els.backdrop.hidden = true; }, 210); }
function openDrawer(drawer) { closeDrawers(); els.backdrop.hidden = false; drawer.setAttribute('aria-hidden', 'false'); requestAnimationFrame(() => drawer.classList.add('is-open')); }

function setTool(tool) {
  activeTool = tool; linkSource = null; linkSourcePort = 'output';
  document.querySelectorAll('.tool-button[id$="-tool"]').forEach((button) => button.classList.toggle('is-active', button.id === `${tool}-tool`));
  els.viewport.classList.toggle('is-panning', tool === 'pan');
  els.viewport.classList.toggle('is-connecting', tool === 'connect');
  renderNodes();
}

function setWorkspace(workspace, updateHash = true) {
  currentWorkspace = workspace;
  els.workflowWorkspace.hidden = workspace !== 'workflow';
  els.knowledgeWorkspace.hidden = workspace !== 'knowledge';
  const workspaceSwitcher = $('.workspace-switcher');
  const workspaceOptions = [...workspaceSwitcher.querySelectorAll('[data-workspace]')];
  workspaceOptions.forEach((button) => {
    const isActive = button.dataset.workspace === workspace;
    button.classList.toggle('is-active', isActive);
    if (isActive) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  });
  workspaceSwitcher.style.setProperty('--option-count', workspaceOptions.length);
  workspaceSwitcher.style.setProperty('--active-index', Math.max(0, workspaceOptions.findIndex((button) => button.dataset.workspace === workspace)));
  workspaceSwitcher.dataset.active = workspace;
  ['undo-button', 'redo-button', 'template-button', 'run-button'].forEach((id) => { $(`#${id}`).hidden = workspace !== 'workflow'; });
  $('.project-title').hidden = workspace !== 'workflow';
  els.knowledgeContext.hidden = workspace !== 'knowledge';
  const activeArea = workspace === 'workflow' ? els.workflowWorkspace : els.knowledgeWorkspace;
  activeArea.classList.remove('workspace-enter');
  void activeArea.offsetWidth;
  activeArea.classList.add('workspace-enter');
  if (updateHash) window.history.replaceState(null, '', workspace === 'knowledge' ? '#knowledge' : '#workflow');
  if (workspace === 'knowledge') loadKnowledgeWorkspace();
}

function visibleCommands() {
  return [...els.commandList.querySelectorAll('[data-command]')].filter((button) => !button.hidden);
}

function focusCommand(index) {
  const commands = visibleCommands();
  if (!commands.length) return;
  commandIndex = (index + commands.length) % commands.length;
  commands.forEach((button, itemIndex) => button.classList.toggle('is-focused', itemIndex === commandIndex));
}

function filterCommands() {
  const query = els.commandSearch.value.trim().toLowerCase();
  els.commandList.querySelectorAll('[data-command]').forEach((button) => { button.hidden = Boolean(query) && !button.textContent.toLowerCase().includes(query); });
  focusCommand(0);
}

function openCommandPalette() {
  els.commandOverlay.hidden = false;
  els.commandSearch.value = '';
  filterCommands();
  requestAnimationFrame(() => els.commandSearch.focus());
}

function closeCommandPalette() {
  els.commandOverlay.hidden = true;
  els.commandButton.focus();
}

function executeCommand(command) {
  closeCommandPalette();
  if (command === 'workflow') setWorkspace('workflow');
  if (command === 'knowledge') setWorkspace('knowledge');
  if (command === 'upload') { setWorkspace('knowledge'); setTimeout(() => els.kbFileInput.click(), 180); }
  if (command === 'theme') openDrawer(els.themeDrawer);
  if (command === 'fit') { setWorkspace('workflow'); setTimeout(() => $('#fit-view').click(), 180); }
}

function activeKnowledgeBase() {
  return kbState.knowledgeBases.find((item) => item.id === kbState.activeId) || kbState.knowledgeBases[0] || null;
}

function renderKnowledgeLibraries() {
  const active = activeKnowledgeBase();
  const color = active?.color || state.theme.accent;
  $('#kb-library-name').textContent = active?.name || '我的知识库';
  $('#kb-library-meta').textContent = active ? `${active.documents} 个文档 · ${active.chunks} 个片段` : '尚未建立知识库';
  $('#kb-library-color').style.background = color;
  els.knowledgeWorkspace.style.setProperty('--kb-accent', color);
  els.knowledgeWorkspace.style.setProperty('--kb-accent-soft', `${color}24`);
  els.kbLibraryList.innerHTML = kbState.knowledgeBases.map((item) => `
    <button class="kb-library-option ${item.id === kbState.activeId ? 'is-active' : ''}" style="--library-color:${escapeHtml(item.color || '#8CCDC6')}" type="button" role="option" aria-selected="${item.id === kbState.activeId}" data-knowledge-base-id="${item.id}">
      <span></span>
      <span><strong>${escapeHtml(item.name)}</strong><small>${item.documents} 文档 · ${item.chunks} 片段</small></span>
      <b>${item.id === kbState.activeId ? '当前' : '进入'}</b>
    </button>
  `).join('');
}

function renderKnowledgeSources() {
  const active = activeKnowledgeBase();
  els.kbSourceList.innerHTML = kbState.documents.map((documentItem, index) => `<article class="source-item" style="--source-tone:var(--palette-${index % 5 + 1})"><span class="source-type">${escapeHtml(documentItem.extension || 'TXT')}</span><span class="source-copy"><strong>${escapeHtml(documentItem.name)}</strong><small>${documentItem.chunks} 个片段 · ${escapeHtml(documentItem.embeddingModel)}</small></span><button class="source-delete" type="button" data-document-id="${documentItem.id}" aria-label="删除 ${escapeHtml(documentItem.name)}">×</button></article>`).join('');
  els.kbSourceEmpty.hidden = kbState.documents.length > 0;
  els.kbDocumentCount.textContent = kbState.documents.length;
  $('#kb-stat-docs').textContent = kbState.documents.length;
  $('#kb-stat-chunks').textContent = kbState.chunks;
  $('#kb-stat-model').textContent = els.embeddingModel.value.replace('text-embedding-3-', '');
  els.kbHealth.classList.toggle('is-ready', kbState.configured);
  els.kbHealth.querySelector('strong').textContent = kbState.configured ? '模型服务已连接' : '等待 API 配置';
  els.modelStatus.classList.toggle('is-ready', kbState.configured);
  els.modelStatus.textContent = kbState.configured ? '已连接' : '未连接';
  els.knowledgeContext.querySelector('strong').textContent = active?.name || '个人知识库';
  els.knowledgeContextSummary.textContent = kbState.configured ? `${kbState.documents.length} 个文档 · ${kbState.chunks} 个片段` : '模型服务未连接';
  const allDocuments = kbState.knowledgeBases.reduce((sum, item) => sum + Number(item.documents || 0), 0);
  const allChunks = kbState.knowledgeBases.reduce((sum, item) => sum + Number(item.chunks || 0), 0);
  els.loginKbMeta.textContent = `${kbState.knowledgeBases.length || 1} 个知识库 · ${allDocuments} 个文档 · ${allChunks} 个片段`;
  els.loginKbStatus.textContent = kbState.configured ? '模型已连接' : '等待服务';
  els.loginKbStatus.classList.toggle('is-ready', kbState.configured);
  renderKnowledgeLibraries();
}

async function loadKnowledgeBaseList() {
  const response = await fetch('/api/kb/collections', { cache: 'no-store' });
  if (!response.ok) throw new Error(`Knowledge collections request failed: ${response.status}`);
  const data = await response.json();
  kbState.knowledgeBases = Array.isArray(data.knowledgeBases) ? data.knowledgeBases : [];
  if (!kbState.knowledgeBases.some((item) => item.id === kbState.activeId)) kbState.activeId = kbState.knowledgeBases[0]?.id || 'default';
  localStorage.setItem('flowdesk-active-kb', kbState.activeId);
  renderKnowledgeLibraries();
}

async function loadKnowledgeWorkspace() {
  try {
    await loadKnowledgeBaseList();
  } catch (error) {
    console.error('Unable to load knowledge bases', error);
  }
  await loadKnowledgeStatus();
}

async function loadKnowledgeStatus() {
  if (!kbState.documents.length) {
    try {
      const cached = JSON.parse(localStorage.getItem(`flowdesk-kb-status:${kbState.activeId}`) || 'null');
      if (cached) {
        kbState.documents = Array.isArray(cached.documents) ? cached.documents : [];
        kbState.chunks = Number(cached.chunks) || 0;
        kbState.configured = Boolean(cached.configured);
        renderKnowledgeSources();
      }
    } catch {}
  }
  try {
    const response = await fetch(`/api/kb/status?knowledgeBaseId=${encodeURIComponent(kbState.activeId)}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Knowledge status request failed: ${response.status}`);
    const data = await response.json();
    kbState.documents = data.documents || [];
    kbState.chunks = data.chunks || 0;
    kbState.configured = Boolean(data.configured);
    const active = activeKnowledgeBase();
    if (active) {
      active.documents = kbState.documents.length;
      active.chunks = kbState.chunks;
    }
    localStorage.setItem(`flowdesk-kb-status:${kbState.activeId}`, JSON.stringify({
      documents: kbState.documents,
      chunks: kbState.chunks,
      configured: kbState.configured,
    }));
    if (data.defaults?.embeddingModel) els.embeddingModel.value = data.defaults.embeddingModel;
    if (data.defaults?.languageModel) els.languageModel.value = data.defaults.languageModel;
    $('#query-model-chip').textContent = els.languageModel.value;
  } catch (error) {
    console.error('Unable to load knowledge status', error);
    kbState.configured = false;
  }
  renderKnowledgeSources();
}

function clearKnowledgeConversation() {
  els.chatFeed.querySelectorAll('.message').forEach((message) => message.remove());
  els.chatEmpty.hidden = false;
  els.queryInput.value = '';
}

async function switchKnowledgeBase(knowledgeBaseId) {
  if (!kbState.knowledgeBases.some((item) => item.id === knowledgeBaseId) || kbState.activeId === knowledgeBaseId) return;
  kbState.activeId = knowledgeBaseId;
  kbState.documents = [];
  kbState.chunks = 0;
  localStorage.setItem('flowdesk-active-kb', knowledgeBaseId);
  els.kbLibraryMenu.hidden = true;
  els.kbLibrarySelector.setAttribute('aria-expanded', 'false');
  clearKnowledgeConversation();
  if (vectorGraph) cancelAnimationFrame(vectorGraph.frame);
  vectorGraph = null;
  els.vectorInspector.hidden = true;
  els.vectorView.classList.remove('has-inspector');
  renderKnowledgeLibraries();
  await loadKnowledgeStatus();
  if (activeKnowledgeView === 'network') await loadVectorMap();
  showToast(`已进入「${activeKnowledgeBase()?.name || '知识库'}」`);
}

function hashNumber(value) {
  let hash = 2166136261;
  for (const character of String(value)) { hash ^= character.charCodeAt(0); hash = Math.imul(hash, 16777619); }
  return hash >>> 0;
}

function resizeVectorCanvas() {
  if (!vectorGraph) return false;
  const rect = els.vectorCanvas.getBoundingClientRect();
  // 隐藏或 flex 压缩瞬间会量出 0 尺寸；此时更新坐标系会把所有内容画出画布（白屏），跳过等下一次
  if (rect.width < 2 || rect.height < 2) return false;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * ratio));
  const height = Math.max(1, Math.round(rect.height * ratio));
  const changed = els.vectorCanvas.width !== width || els.vectorCanvas.height !== height;
  if (changed) {
    els.vectorCanvas.width = width;
    els.vectorCanvas.height = height;
  }
  vectorGraph.width = rect.width;
  vectorGraph.height = rect.height;
  vectorGraph.ratio = ratio;
  // 必须同帧同步补绘：canvas.width 赋值已清空位图，而本次 ResizeObserver 回调晚于
  // 主循环的 rAF 绘制执行 —— 若只排下一帧补绘，本帧合成提交的就是空白位图；
  // 详情栏宽度过渡期间每帧都触发 resize，就会呈现整段过渡的持续白屏。
  if (changed) drawVectorGraph(performance.now());
  return changed;
}

function resetVectorView() {
  if (!vectorGraph) return;
  vectorGraph.panX = 0; vectorGraph.panY = 0; vectorGraph.scale = 1;
  requestVectorDraw();
}

function vectorScreenPoint(node) {
  const nodeX = Number.isFinite(node?.x) ? node.x : 0;
  const nodeY = Number.isFinite(node?.y) ? node.y : 0;
  return { x: vectorGraph.width / 2 + vectorGraph.panX + nodeX * vectorGraph.scale, y: vectorGraph.height / 2 + vectorGraph.panY + nodeY * vectorGraph.scale };
}

function scheduleVectorFrame() {
  if (!vectorGraph || els.vectorView.hidden || vectorGraph.frame) return;
  vectorGraph.frame = requestAnimationFrame((time) => {
    if (!vectorGraph) return;
    vectorGraph.frame = 0;
    drawVectorGraph(time);
  });
}

function requestVectorDraw() {
  scheduleVectorFrame();
}

function vectorNodeAt(clientX, clientY) {
  if (!vectorGraph) return null;
  const rect = els.vectorCanvas.getBoundingClientRect();
  const x = clientX - rect.left, y = clientY - rect.top;
  let nearest = null, distance = 18;
  for (const node of vectorGraph.nodes) { const point = vectorScreenPoint(node); const next = Math.hypot(point.x - x, point.y - y); if (next < distance) { nearest = node; distance = next; } }
  return nearest;
}

function positionVectorInspector(node) {
  if (!vectorGraph || !node || els.vectorInspector.hidden) return;
  els.vectorInspector.dataset.placement = 'dock';
  els.vectorInspector.style.removeProperty('left');
  els.vectorInspector.style.removeProperty('top');
}

function showVectorNodeInspector(node) {
  if (!vectorGraph || !node) return;
  vectorGraph.selected = node;
  const palette = state.theme.palette || ['#8CCDC6'];
  const links = vectorGraph.edges.filter((edge) => edge.source === node.id || edge.target === node.id).length;
  $('#vector-detail-title').textContent = node.document;
  $('#vector-detail-content').textContent = node.preview;
  $('#vector-detail-model').textContent = node.model;
  $('#vector-detail-links').textContent = links;
  $('#vector-detail-chunk').textContent = `#${node.chunk}`;
  $('#vector-detail-id').textContent = String(node.id).slice(0, 12);
  els.vectorInspector.style.setProperty('--bookmark-color', palette[node.colorIndex % palette.length]);
  els.vectorInspector.hidden = false;
  els.vectorView.classList.add('has-inspector');
  requestAnimationFrame(() => positionVectorInspector(node));
  requestVectorDraw();
}

function simulateVectorGraph() {
  if (!vectorGraph || !vectorGraph.nodes.length) return;
  const nodes = vectorGraph.nodes;
  const byId = vectorGraph.byId;
  for (const node of nodes) {
    if (![node.x, node.y, node.vx, node.vy].every(Number.isFinite)) {
      const angle = (hashNumber(node.id) % 6283) / 1000;
      node.x = Math.cos(angle) * 120;
      node.y = Math.sin(angle) * 120;
      node.vx = 0;
      node.vy = 0;
    }
  }
  for (const edge of vectorGraph.edges) {
    const source = byId.get(edge.source), target = byId.get(edge.target); if (!source || !target) continue;
    const dx = target.x - source.x, dy = target.y - source.y, distance = Math.max(1, Math.hypot(dx, dy));
    const score = Number.isFinite(Number(edge.score)) ? Math.min(1, Math.max(0, Number(edge.score))) : .5;
    const desired = 95 + (1 - score) * 130; const force = Math.max(-.9, Math.min(.9, (distance - desired) * .0008)); const fx = dx / distance * force, fy = dy / distance * force;
    source.vx += fx; source.vy += fy; target.vx -= fx; target.vy -= fy;
  }
  if (nodes.length < 140) {
    for (let left = 0; left < nodes.length; left += 1) for (let right = left + 1; right < nodes.length; right += 1) {
      const dx = nodes[right].x - nodes[left].x, dy = nodes[right].y - nodes[left].y, squared = dx * dx + dy * dy + 40; const force = Math.min(.12, 16 / squared);
      nodes[left].vx -= dx * force; nodes[left].vy -= dy * force; nodes[right].vx += dx * force; nodes[right].vy += dy * force;
    }
  }
  for (const node of nodes) {
    const activelyDragged = vectorGraph.dragging?.mode === 'node' && vectorGraph.dragging.node?.id === node.id;
    if (activelyDragged || node.pinned) { node.vx = 0; node.vy = 0; continue; }
    node.vx += -node.x * .00008; node.vy += -node.y * .00008; node.vx *= .91; node.vy *= .91; node.x += node.vx; node.y += node.vy;
    node.vx = Math.max(-8, Math.min(8, node.vx));
    node.vy = Math.max(-8, Math.min(8, node.vy));
    node.x = Math.max(-6000, Math.min(6000, node.x));
    node.y = Math.max(-6000, Math.min(6000, node.y));
  }
}

function drawVectorGraph(time = 0) {
  if (!vectorGraph || els.vectorView.hidden) return;
  const { ctx, width, height, ratio } = vectorGraph;
  try {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, width, height);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) simulateVectorGraph();
    const palette = state.theme.palette?.length ? state.theme.palette : ['#8CCDC6'];
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#8CCDC6';
    for (const edge of vectorGraph.edges) {
      const source = vectorGraph.byId.get(edge.source), target = vectorGraph.byId.get(edge.target); if (!source || !target) continue;
      const connected = Boolean(vectorGraph.selected && (edge.source === vectorGraph.selected.id || edge.target === vectorGraph.selected.id));
      const score = Number.isFinite(Number(edge.score)) ? Math.min(1, Math.max(0, Number(edge.score))) : .5;
      const a = vectorScreenPoint(source), b = vectorScreenPoint(target); const alpha = connected ? .42 + score * .36 : vectorGraph.selected ? .035 + score * .05 : .08 + score * .2;
      const sourceColor = palette[source.colorIndex % palette.length] || accent, targetColor = palette[target.colorIndex % palette.length] || accent;
      const edgeGradient = ctx.createLinearGradient(a.x, a.y, b.x, b.y); edgeGradient.addColorStop(0, sourceColor); edgeGradient.addColorStop(.5, accent); edgeGradient.addColorStop(1, targetColor);
      ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.strokeStyle = edgeGradient; ctx.lineWidth = connected ? 2.2 : 1.15; ctx.stroke(); ctx.restore();
      const progress = (time * .00009 + (Number(edge.phase) || 0)) % 1; const px = a.x + (b.x - a.x) * progress, py = a.y + (b.y - a.y) * progress;
      ctx.save(); ctx.globalAlpha = connected ? 1 : vectorGraph.selected ? .25 : 1; ctx.shadowBlur = connected ? 14 : 9; ctx.shadowColor = sourceColor; ctx.beginPath(); ctx.arc(px, py, connected ? 2.8 : 1.9, 0, Math.PI * 2); ctx.fillStyle = sourceColor; ctx.fill(); ctx.restore();
    }
    for (const node of vectorGraph.nodes) {
      const point = vectorScreenPoint(node), hovered = vectorGraph.hovered?.id === node.id, selected = vectorGraph.selected?.id === node.id; const radius = selected ? 8 : hovered ? 7 : 4.5;
      const color = palette[node.colorIndex % palette.length] || accent;
      if (selected) {
        const pulseRadius = 13 + Math.sin(time * .004) * 2.2;
        ctx.save(); ctx.globalAlpha = .52; ctx.beginPath(); ctx.arc(point.x, point.y, pulseRadius, 0, Math.PI * 2); ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.setLineDash([3, 4]); ctx.lineDashOffset = -time * .015; ctx.stroke(); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(point.x, point.y, radius * 2.6, 0, Math.PI * 2); ctx.fillStyle = `${color}18`; ctx.fill();
      ctx.beginPath(); ctx.arc(point.x, point.y, radius, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = selected ? 2 : 1; ctx.strokeStyle = selected ? '#ffffff' : 'rgba(255,255,255,.45)'; ctx.stroke();
      if (hovered || selected || vectorGraph.nodes.length < 18) { ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim(); ctx.font = '9px Microsoft YaHei UI, sans-serif'; ctx.fillText(String(node.document || '知识片段').slice(0, 18), point.x + 10, point.y + 3); }
    }
    if (vectorGraph.selected && !els.vectorInspector.hidden) positionVectorInspector(vectorGraph.selected);
  } catch (error) {
    console.error('Vector graph render recovered', error);
  } finally {
    if (vectorGraph && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) scheduleVectorFrame();
  }
}

async function loadVectorMap() {
  if (activeKnowledgeView !== 'network') return;
  els.vectorInspector.hidden = true;
  els.vectorView.classList.remove('has-inspector');
  els.vectorLoading.hidden = false; els.vectorEmpty.hidden = true;
  try {
    const response = await fetch(`/api/kb/map?knowledgeBaseId=${encodeURIComponent(kbState.activeId)}`); const data = await response.json(); if (!response.ok) throw new Error(data.error || '无法读取向量网络');
    const documents = [...new Set(data.nodes.map((node) => node.documentId))];
    const canvasRect = els.vectorCanvas.getBoundingClientRect(); const maxRadius = Math.max(72, Math.min(canvasRect.width, canvasRect.height) * .34);
    const nodes = data.nodes.map((node) => { const angle = (hashNumber(node.id) % 6283) / 1000; const distance = 44 + ((hashNumber(`${node.id}:radius`) % 1000) / 1000) * (maxRadius - 44); return { ...node, x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, vx: 0, vy: 0, colorIndex: Math.max(0, documents.indexOf(node.documentId)) }; });
    if (vectorGraph) cancelAnimationFrame(vectorGraph.frame);
    vectorGraph = { ctx: els.vectorCanvas.getContext('2d'), nodes, edges: data.edges.map((edge) => ({ ...edge, phase: (hashNumber(edge.id) % 1000) / 1000 })), byId: new Map(nodes.map((node) => [node.id, node])), panX: 0, panY: 0, scale: 1, hovered: null, selected: null, dragging: null, frame: 0 };
    resizeVectorCanvas(); $('#vector-node-count').textContent = nodes.length; $('#vector-edge-count').textContent = data.edges.length; els.vectorEmpty.hidden = nodes.length > 0; requestVectorDraw();
  } catch (error) { showToast(error.message); els.vectorEmpty.hidden = false; }
  finally { els.vectorLoading.hidden = true; }
}

function setKnowledgeView(view) {
  activeKnowledgeView = view;
  document.querySelectorAll('[data-kb-view]').forEach((button) => button.classList.toggle('is-active', button.dataset.kbView === view));
  $('.kb-view-switch').dataset.active = view;
  document.querySelectorAll('[data-chat-surface]').forEach((surface) => { surface.hidden = view !== 'chat'; });
  els.vectorView.hidden = view !== 'network';
  $('#kb-chat-title').textContent = view === 'network' ? '探索向量关系' : '询问你的知识库';
  if (view === 'network') loadVectorMap(); else if (vectorGraph) { cancelAnimationFrame(vectorGraph.frame); vectorGraph.frame = 0; }
}

function drawLoginNetwork(time = 0) {
  if (els.loginScreen.hidden) { cancelAnimationFrame(loginAnimationFrame); return; }
  const canvas = els.loginCanvas, rect = canvas.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(rect.width * ratio) || canvas.height !== Math.round(rect.height * ratio)) { canvas.width = Math.round(rect.width * ratio); canvas.height = Math.round(rect.height * ratio); }
  const ctx = canvas.getContext('2d'); ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, rect.width, rect.height);
  if (!els.loginScreen.classList.contains('is-login-dark')) {
    loginField.warp = null;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) loginAnimationFrame = requestAnimationFrame(drawLoginNetwork);
    return;
  }
  const candy = ['#8CCDC6', '#A8D5A2', '#A5A3C3', '#F2AAA2', '#F2D184'];
  if (!canvas._nodes) canvas._nodes = Array.from({ length: 27 }, (_, index) => {
    const baseX = ((hashNumber(`login-x-${index}`) % 1000) / 1000) * rect.width, baseY = ((hashNumber(`login-y-${index}`) % 1000) / 1000) * rect.height;
    return { x: baseX, y: baseY, baseX, baseY, vx: ((index % 3) - 1) * .075, vy: (((index + 1) % 3) - 1) * .055, radius: 2.4 + (index % 4) * .7, color: candy[index % candy.length], phase: index * .72 };
  });
  const nodes = canvas._nodes;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const warp = loginField.warp;
  if (!warp && !reducedMotion) nodes.forEach((node) => {
    node.vx += (node.baseX - node.x) * .0038; node.vy += (node.baseY - node.y) * .0038;
    if (loginField.active) {
      const dx = loginField.x - node.x, dy = loginField.y - node.y, distance = Math.max(8, Math.hypot(dx, dy));
      const influence = Math.pow(Math.max(0, 1 - distance / 300), 2);
      node.vx += dx * influence * .024; node.vy += dy * influence * .024;
    }
    node.vx *= .89; node.vy *= .89; node.x += node.vx; node.y += node.vy;
    if (node.x < 0 || node.x > rect.width) node.vx *= -1;
    if (node.y < 0 || node.y > rect.height) node.vy *= -1;
  });
  const warpProgress = warp ? Math.min(1, (time - warp.startedAt) / warp.duration) : 0;
  const warpOrigin = warp?.origin || { x: rect.width / 2, y: rect.height / 2 };
  const projected = (node, factor) => ({ x: warpOrigin.x + (node.x - warpOrigin.x) * factor, y: warpOrigin.y + (node.y - warpOrigin.y) * factor });
  for (let left = 0; left < nodes.length; left += 1) for (let right = left + 1; right < nodes.length; right += 1) {
    const a = projected(nodes[left], warp ? 1 + warpProgress * 4.8 : 1), b = projected(nodes[right], warp ? 1 + warpProgress * 4.8 : 1), distance = Math.hypot(a.x - b.x, a.y - b.y);
    if (!warp && distance >= 170) continue;
    ctx.save(); ctx.globalAlpha = warp ? Math.max(0, (1 - warpProgress) * .16) : (1 - distance / 170) * .2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.strokeStyle = nodes[left].color; ctx.lineWidth = warp ? 1.6 : 1.15; ctx.stroke(); ctx.restore();
  }
  nodes.forEach((node) => {
    const point = projected(node, warp ? 1 + warpProgress * 5.7 : 1), pulse = 1 + Math.sin(time * .0018 + node.phase) * .1, radius = node.radius * pulse;
    if (warp) {
      const trail = projected(node, Math.max(1, 1 + warpProgress * 5.7 - .8));
      ctx.save(); ctx.globalAlpha = Math.max(.05, 1 - warpProgress); ctx.beginPath(); ctx.moveTo(trail.x, trail.y); ctx.lineTo(point.x, point.y); ctx.strokeStyle = node.color; ctx.lineWidth = Math.max(1, radius * .82); ctx.stroke(); ctx.restore();
    }
    ctx.save(); ctx.shadowBlur = 16; ctx.shadowColor = node.color; ctx.globalAlpha = .22; ctx.beginPath(); ctx.arc(point.x, point.y, radius * 2.7, 0, Math.PI * 2); ctx.fillStyle = node.color; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.arc(point.x, point.y, radius, 0, Math.PI * 2); ctx.fillStyle = node.color; ctx.fill();
    ctx.beginPath(); ctx.arc(point.x - radius * .28, point.y - radius * .3, Math.max(1, radius * .23), 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.76)'; ctx.fill();
  });
  if (warp && warpProgress >= 1) loginField.warp = null;
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) loginAnimationFrame = requestAnimationFrame(drawLoginNetwork);
}

function beginLoginWarp() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
  const rect = els.loginCanvas.getBoundingClientRect();
  const isDark = els.loginScreen.classList.contains('is-login-dark');
  loginField.active = false;
  loginField.warp = isDark ? { startedAt: performance.now(), duration: 760, origin: { x: loginField.x || rect.width * .5, y: loginField.y || rect.height * .5 } } : null;
  els.loginScreen.classList.add('is-warping');
  cancelAnimationFrame(loginAnimationFrame); drawLoginNetwork(performance.now());
  return new Promise((resolve) => window.setTimeout(resolve, 760));
}

function revealWorkspaceFromLogin(isDark) {
  const shell = $('.app-shell');
  shell.classList.remove('is-login-revealing', 'from-day-login', 'from-night-login');
  void shell.offsetWidth;
  shell.classList.add('is-login-revealing', isDark ? 'from-night-login' : 'from-day-login');
  window.clearTimeout(revealWorkspaceFromLogin.timer);
  revealWorkspaceFromLogin.timer = window.setTimeout(() => {
    shell.classList.remove('is-login-revealing', 'from-day-login', 'from-night-login');
  }, 1160);
}

function setLoginFigurePose(gazeX = 0, gazeY = 0, pointerX = null, pointerY = null) {
  const upward = Math.max(0, -gazeY);
  const neckTurn = -gazeX * (3.2 + upward * 3.8);
  els.loginScene.style.setProperty('--gaze-x', gazeX.toFixed(3));
  els.loginScene.style.setProperty('--gaze-y', gazeY.toFixed(3));
  els.loginScene.style.setProperty('--neck-violet', `${(neckTurn * .86).toFixed(2)}deg`);
  els.loginScene.style.setProperty('--neck-ink', `${(neckTurn * 1.08).toFixed(2)}deg`);
  els.loginScene.style.setProperty('--neck-yellow', `${(neckTurn * 1.2).toFixed(2)}deg`);
  els.loginScene.style.setProperty('--neck-peach', `${(neckTurn * .72).toFixed(2)}deg`);
  els.loginScene.style.setProperty('--stretch-violet', (1 + upward * .13).toFixed(3));
  els.loginScene.style.setProperty('--stretch-ink', (1 + upward * .17).toFixed(3));
  els.loginScene.style.setProperty('--stretch-yellow', (1 + upward * .2).toFixed(3));
  els.loginScene.style.setProperty('--stretch-peach', (1 + upward * .1).toFixed(3));
  const yellow = els.loginScene.querySelector('.figure-yellow');
  if (yellow && Number.isFinite(pointerX) && Number.isFinite(pointerY)) {
    const rect = yellow.getBoundingClientRect();
    const faceX = Math.max(-15, Math.min(15, (pointerX - (rect.left + rect.width / 2)) / 20));
    const faceY = Math.max(-10, Math.min(10, (pointerY - (rect.top + rect.height / 3)) / 30));
    els.loginScene.style.setProperty('--yellow-face-x', `${faceX.toFixed(1)}px`);
    els.loginScene.style.setProperty('--yellow-face-y', `${faceY.toFixed(1)}px`);
  } else {
    els.loginScene.style.setProperty('--yellow-face-x', '0px');
    els.loginScene.style.setProperty('--yellow-face-y', '0px');
  }
  const mouths = [
    ['.figure-violet', 82, 46],
    ['.figure-ink', 77, 39],
    ['.figure-yellow', 86, 46],
    ['.figure-peach', 107, 52],
  ];
  mouths.forEach(([selector, mouthTop, activationRadius]) => {
    const figure = els.loginScene.querySelector(selector);
    if (!figure) return;
    if (!Number.isFinite(pointerX) || !Number.isFinite(pointerY)) { figure.classList.remove('is-mouth-open'); return; }
    const rect = figure.getBoundingClientRect();
    const mouthX = rect.left + rect.width / 2;
    const mouthY = rect.top + mouthTop;
    figure.classList.toggle('is-mouth-open', Math.hypot(pointerX - mouthX, pointerY - mouthY) < activationRadius);
  });
}

function showLoginScreen() {
  els.loginScreen.classList.remove('is-closing');
  els.loginScreen.classList.remove('is-warping');
  loginField.warp = null;
  setLoginFigurePose();
  els.loginScreen.hidden = false;
  const saved = JSON.parse(localStorage.getItem('flowdesk-profile') || 'null');
  if (saved?.email) els.loginEmail.value = saved.email;
  loadKnowledgeWorkspace();
  resetLoginIdleTimer();
  requestAnimationFrame(() => { drawLoginNetwork(); els.loginEmail.focus(); });
}

function pulseLoginThemeSwitch() {
  const toggle = els.loginThemeToggle;
  if (!toggle || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  toggle.classList.remove('is-waving');
  // Force reflow so re-clicking restarts the wave animation cleanly.
  void toggle.offsetWidth;
  toggle.classList.add('is-waving');
  window.clearTimeout(pulseLoginThemeSwitch.timer);
  pulseLoginThemeSwitch.timer = window.setTimeout(() => toggle.classList.remove('is-waving'), 640);
}

function animateLoginSleepwear(isDark) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  els.loginScreen.classList.remove('is-putting-on-caps', 'is-taking-off-caps');
  void els.loginScreen.offsetWidth;
  els.loginScreen.classList.add(isDark ? 'is-putting-on-caps' : 'is-taking-off-caps');
  window.clearTimeout(animateLoginSleepwear.timer);
  animateLoginSleepwear.timer = window.setTimeout(() => {
    els.loginScreen.classList.remove('is-putting-on-caps', 'is-taking-off-caps');
  }, 1250);
}

function resetLoginIdleTimer() {
  window.clearTimeout(loginIdleTimer);
  window.cancelAnimationFrame(umbrellaPoleFrame);
  umbrellaPoleFrame = 0;
  els.loginScreen.classList.remove('is-idle-day', 'is-idle-night');
  if (els.loginScreen.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  loginIdleTimer = window.setTimeout(() => {
    const isDark = els.loginScreen.classList.contains('is-login-dark');
    els.loginScreen.classList.add(isDark ? 'is-idle-night' : 'is-idle-day');
    if (!isDark) startUmbrellaPoleTracking();
  }, 12000);
}

function updateUmbrellaPole() {
  const scene = els.loginScreen.querySelector('.login-scene');
  const umbrella = els.loginScreen.querySelector('.visitor-umbrella');
  const grip = els.loginScreen.querySelector('.visitor-grip');
  const layer = els.loginScreen.querySelector('.login-idle-pole-layer');
  const line = $('#visitor-pole-line');
  const joint = $('#visitor-pole-joint');
  if (!scene || !umbrella || !grip || !layer || !line || !joint) return;
  const sceneRect = scene.getBoundingClientRect();
  const umbrellaRect = umbrella.getBoundingClientRect();
  const gripRect = grip.getBoundingClientRect();
  layer.setAttribute('viewBox', `0 0 ${sceneRect.width} ${sceneRect.height}`);
  line.setAttribute('x1', String(gripRect.left + gripRect.width / 2 - sceneRect.left));
  line.setAttribute('y1', String(gripRect.top + gripRect.height / 2 - sceneRect.top));
  const jointX = umbrellaRect.left + umbrellaRect.width / 2 - sceneRect.left;
  const jointY = umbrellaRect.bottom - sceneRect.top - 2;
  line.setAttribute('x2', String(jointX));
  line.setAttribute('y2', String(jointY));
  joint.setAttribute('cx', String(jointX));
  joint.setAttribute('cy', String(jointY));
}

function startUmbrellaPoleTracking() {
  window.cancelAnimationFrame(umbrellaPoleFrame);
  const track = () => {
    if (els.loginScreen.hidden || !els.loginScreen.classList.contains('is-idle-day')) {
      umbrellaPoleFrame = 0;
      return;
    }
    updateUmbrellaPole();
    umbrellaPoleFrame = window.requestAnimationFrame(track);
  };
  umbrellaPoleFrame = window.requestAnimationFrame(track);
}

function installUmbrellaPoleResizeTracking() {
  if (umbrellaPoleResizeObserver || typeof ResizeObserver === 'undefined') return;
  umbrellaPoleResizeObserver = new ResizeObserver(() => {
    if (els.loginScreen.classList.contains('is-idle-day')) updateUmbrellaPole();
  });
  umbrellaPoleResizeObserver.observe(els.loginScene);
  const umbrella = els.loginScreen.querySelector('.visitor-umbrella');
  if (umbrella) umbrellaPoleResizeObserver.observe(umbrella);
}

function applyLoginTheme(isDark, { persist = true, animate = false } = {}) {
  const next = Boolean(isDark);
  const changed = els.loginThemeToggle.getAttribute('aria-checked') !== String(next);
  els.loginScreen.classList.toggle('is-login-dark', next);
  els.loginThemeToggle.setAttribute('aria-checked', String(next));
  els.loginThemeToggle.setAttribute('aria-label', next ? '切换到浅色登录背景' : '切换到深色登录背景');
  if (persist) localStorage.setItem('flowdesk-login-theme', next ? 'dark' : 'light');
  if (!els.loginScreen.hidden) resetLoginIdleTimer();
  if (animate && changed) {
    pulseLoginThemeSwitch();
    animateLoginSleepwear(next);
  }
}

function selectedLoginDestination() {
  return els.loginForm.querySelector('input[name="login-destination"]:checked')?.value || 'knowledge';
}

function pulseLoginDestSwitch() {
  const group = els.loginDestOptions;
  if (!group || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  group.classList.remove('is-waving');
  void group.offsetWidth;
  group.classList.add('is-waving');
  window.clearTimeout(pulseLoginDestSwitch.timer);
  pulseLoginDestSwitch.timer = window.setTimeout(() => group.classList.remove('is-waving'), 520);
}

function applyLoginDestination(destination, { animate = false } = {}) {
  const radios = [...els.loginForm.querySelectorAll('input[name="login-destination"]')];
  const next = radios.some((input) => input.value === destination) ? destination : 'knowledge';
  radios.forEach((input) => { input.checked = input.value === next; });
  if (els.loginDestOptions) {
    els.loginDestOptions.style.setProperty('--option-count', radios.length);
    els.loginDestOptions.style.setProperty('--active-index', Math.max(0, radios.findIndex((input) => input.value === next)));
  }
  const selectedRadio = radios.find((input) => input.value === next);
  els.loginForm.querySelector('.login-submit span').textContent = selectedRadio?.dataset.submitLabel || '进入所选空间';
  if (animate) pulseLoginDestSwitch();
}

function updateLoginDestination(event) {
  applyLoginDestination(event?.target?.value || selectedLoginDestination(), { animate: Boolean(event) });
}

function closeLoginScreen() {
  if (els.loginScreen.hidden || els.loginScreen.classList.contains('is-closing')) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.clearTimeout(loginIdleTimer);
  els.loginScreen.classList.remove('is-idle-day', 'is-idle-night');
  els.loginScreen.classList.add('is-closing');
  window.setTimeout(() => { els.loginScreen.hidden = true; els.loginScreen.classList.remove('is-closing', 'is-warping'); cancelAnimationFrame(loginAnimationFrame); }, reducedMotion ? 0 : 300);
}

function setProfile(email, remember) {
  const profile = { email, name: email.split('@')[0] || 'P' };
  if (remember) localStorage.setItem('flowdesk-profile', JSON.stringify(profile)); else sessionStorage.setItem('flowdesk-profile', JSON.stringify(profile));
  els.profileButton.textContent = profile.name.slice(0, 1).toUpperCase();
}

function bytesToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 32768) binary += String.fromCharCode(...bytes.subarray(offset, offset + 32768));
  return btoa(binary);
}

async function uploadKnowledgeFiles(fileList) {
  const files = [...fileList];
  if (!files.length) return;
  if (!kbState.configured) { showToast('后端尚未配置模型 API Key'); return; }
  els.kbUploadProgress.hidden = false;
  els.kbFileInput.disabled = true;
  const results = [];
  const maxBatchBytes = 16 * 1024 * 1024;
  const maxBatchFiles = 8;
  try {
    let fileIndex = 0;
    while (fileIndex < files.length) {
      const batch = [];
      let estimatedBytes = 0;
      while (fileIndex < files.length && batch.length < maxBatchFiles) {
        const file = files[fileIndex];
        els.kbUploadProgress.querySelector('p').textContent = `读取文件 ${fileIndex + 1}/${files.length}：${file.name}`;
        fileIndex += 1;
        if (file.size > 15 * 1024 * 1024) {
          results.push({ name: file.name, ok: false, error: '超过 15MB 限制' });
          continue;
        }
        const textLike = /\.(txt|md|csv|json)$/i.test(file.name);
        const payload = {
          name: file.name,
          mimeType: file.type,
          encoding: textLike ? 'text' : 'base64',
          content: textLike ? await file.text() : bytesToBase64(await file.arrayBuffer()),
        };
        const estimate = Math.ceil(file.size * (textLike ? 1.15 : 1.38)) + 1200;
        if (batch.length && estimatedBytes + estimate > maxBatchBytes) {
          fileIndex -= 1;
          break;
        }
        batch.push(payload);
        estimatedBytes += estimate;
      }
      if (!batch.length) continue;
      els.kbUploadProgress.querySelector('p').textContent = `正在处理 ${results.length + batch.length}/${files.length} 个文件`;
      const response = await fetch('/api/kb/documents/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ files: batch, knowledgeBaseId: kbState.activeId, embeddingModel: els.embeddingModel.value }),
      });
      const data = await response.json();
      if (!response.ok) {
        batch.forEach((item) => results.push({ name: item.name, ok: false, error: data.error || '批量请求失败' }));
      } else {
        results.push(...(data.results || batch.map((item) => ({ name: item.name, ok: false, error: '服务器未返回处理结果' }))));
      }
    }
    const succeeded = results.filter((item) => item.ok).length;
    const failed = results.length - succeeded;
    const failedNames = results.filter((item) => !item.ok).map((item) => item.name).filter(Boolean).slice(0, 2);
    showToast(failed ? `批量上传完成：${succeeded} 个成功，${failed} 个失败${failedNames.length ? `（${failedNames.join('、')}${failed > failedNames.length ? '等' : ''}）` : ''}` : `已建立 ${succeeded} 个文件的向量索引`);
    await loadKnowledgeStatus();
    if (activeKnowledgeView === 'network') await loadVectorMap();
  } catch (error) {
    showToast(error.message);
  } finally {
    els.kbUploadProgress.hidden = true;
    els.kbFileInput.disabled = false;
    els.kbFileInput.value = '';
  }
}

function appendMessage(role, content, sources = [], loading = false) {
  els.chatEmpty.hidden = true;
  const message = document.createElement('article');
  message.className = `message ${role} ${loading ? 'is-loading' : ''}`;
  const sourceHtml = sources.length ? `<div class="message-sources">${sources.map((source, index) => `<div class="citation-item"><strong>[${index + 1}] ${escapeHtml(source.document)}</strong><br>${escapeHtml(source.preview)}</div>`).join('')}</div>` : '';
  const formattedContent = loading ? '<div class="message-skeleton"><div class="banter-loader" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div><i></i><i></i><i></i></div>' : role === 'assistant' ? escapeHtml(content).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') : escapeHtml(content);
  message.innerHTML = `<span class="message-label">${role === 'user' ? 'YOU' : 'KNOWLEDGE ASSISTANT'}</span><div class="message-bubble">${formattedContent}</div>${sourceHtml}`;
  els.chatFeed.append(message);
  els.chatFeed.scrollTop = els.chatFeed.scrollHeight;
  return message;
}

async function askKnowledgeBase(query) {
  if (!query.trim()) return;
  if (!kbState.documents.length) { showToast('请先上传知识文件'); return; }
  appendMessage('user', query.trim());
  const loading = appendMessage('assistant', '正在检索相关片段并组织回答...', [], true);
  els.queryInput.value = '';
  els.querySend.disabled = true;
  els.queryForm.classList.add('is-sending');
  const feedbackStartedAt = Date.now();
  try {
    const response = await fetch('/api/kb/query', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: query.trim(), knowledgeBaseId: kbState.activeId, languageModel: els.languageModel.value, topK: Number(els.topK.value), threshold: Number(els.threshold.value) }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || '知识库查询失败');
    const remainingFeedbackTime = 700 - (Date.now() - feedbackStartedAt);
    if (remainingFeedbackTime > 0) await new Promise((resolve) => setTimeout(resolve, remainingFeedbackTime));
    loading.remove();
    appendMessage('assistant', data.answer, data.sources || []);
  } catch (error) {
    loading.remove();
    appendMessage('assistant', `查询失败：${error.message}`);
  } finally {
    els.querySend.disabled = false;
    els.queryForm.classList.remove('is-sending');
    els.queryInput.focus();
  }
}

function updateSelected(field, value) {
  const node = state.nodes.find((item) => item.instanceId === state.selectedNode);
  if (!node || node[field] === value) return;
  commit(() => { node[field] = value; });
}

function openWorkflowCreateDialog() {
  els.workflowMenu.hidden = true;
  els.workflowSelector.setAttribute('aria-expanded', 'false');
  $('#workflow-create-error').hidden = true;
  $('#workflow-create-name').value = '试卷命题与审批';
  els.workflowCreateForm.querySelector('input[name="source"][value="exam"]').checked = true;
  if (typeof els.workflowCreateDialog.showModal === 'function') els.workflowCreateDialog.showModal();
  else els.workflowCreateDialog.setAttribute('open', '');
  requestAnimationFrame(() => $('#workflow-create-name').select());
}

async function createWorkflow(name, source) {
  const cleanName = String(name || '').trim().slice(0, 64) || '未命名工作流';
  let draft;
  if (source === 'exam') draft = createExamWorkflowData(cleanName);
  else if (source === 'copy') draft = normalizeWorkflowState({ ...JSON.parse(snapshot()), name: cleanName });
  else draft = normalizeWorkflowState({ name: cleanName, nodes: [], edges: [], view: { x: 60, y: 50, zoom: 1 }, theme: { ...state.theme } });

  let created;
  let summary;
  try {
    const response = await fetch('/api/workflows', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: cleanName, workflow: draft }),
    });
    const data = await response.json();
    if (!response.ok) {
      const error = new Error(data.error || '无法创建工作流');
      error.serverRejected = true;
      throw error;
    }
    created = data.workflow;
    summary = data.summary;
    serverAvailable = true;
  } catch (error) {
    if (error.serverRejected) throw error;
    const id = `local-${makeId()}`;
    created = { ...draft, id };
    summary = { id, name: cleanName, nodes: draft.nodes.length, edges: draft.edges.length, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    serverAvailable = false;
  }

  state = normalizeWorkflowState(created);
  workflowState.activeId = summary.id;
  workflowState.workflows = [summary, ...workflowState.workflows.filter((item) => item.id !== summary.id)];
  history = [];
  future = [];
  localStorage.setItem(workflowStorageKey(summary.id), snapshot());
  saveWorkflowIndex();
  render();
  els.save.textContent = serverAvailable ? '服务端已保存' : '本机已保存';
  return summary;
}

async function deleteWorkflow(workflowId) {
  if (workflowState.workflows.length <= 1) {
    showToast('至少需要保留一个工作流');
    return;
  }
  const workflow = workflowState.workflows.find((item) => item.id === workflowId);
  if (!workflow || !window.confirm(`确定删除“${workflow.name}”吗？此操作不可撤销。`)) return;
  let nextActiveId = workflowState.workflows.find((item) => item.id !== workflowId)?.id;
  try {
    if (!workflowId.startsWith('local-')) {
      const response = await fetch(`/api/workflows/${encodeURIComponent(workflowId)}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || '无法删除工作流');
      nextActiveId = data.activeId || nextActiveId;
    }
  } catch (error) {
    showToast(error.message);
    return;
  }
  const deletingActive = workflowId === workflowState.activeId;
  workflowState.workflows = workflowState.workflows.filter((item) => item.id !== workflowId);
  localStorage.removeItem(workflowStorageKey(workflowId));
  if (deletingActive) workflowState.activeId = null;
  saveWorkflowIndex();
  if (deletingActive) await switchWorkflow(nextActiveId);
  else {
    renderWorkflowLibrary();
    showToast('工作流已删除');
  }
}

els.library.addEventListener('dragstart', (event) => { const item = event.target.closest('[data-module-id]'); if (item) { item.classList.add('is-grabbed'); event.dataTransfer.setData('application/x-flowdesk-module', item.dataset.moduleId); event.dataTransfer.effectAllowed = 'copy'; } });
els.library.addEventListener('dragend', () => document.querySelectorAll('.library-module.is-grabbed').forEach((item) => item.classList.remove('is-grabbed')));
els.library.addEventListener('click', (event) => { const item = event.target.closest('[data-module-id]'); if (item) { const rect = els.viewport.getBoundingClientRect(); addNode(item.dataset.moduleId, rect.left + rect.width / 2, rect.top + rect.height / 2); } });
els.search.addEventListener('input', renderLibrary);
document.querySelectorAll('.category-tab').forEach((button) => button.addEventListener('click', () => { activeCategory = button.dataset.category; document.querySelectorAll('.category-tab').forEach((item) => item.classList.toggle('is-active', item === button)); renderLibrary(); }));

els.viewport.addEventListener('dragover', (event) => { if (event.dataTransfer.types.includes('application/x-flowdesk-module')) { event.preventDefault(); els.viewport.classList.add('is-drop-target'); } });
els.viewport.addEventListener('dragleave', (event) => { if (!els.viewport.contains(event.relatedTarget)) els.viewport.classList.remove('is-drop-target'); });
els.viewport.addEventListener('drop', (event) => { event.preventDefault(); els.viewport.classList.remove('is-drop-target'); const id = event.dataTransfer.getData('application/x-flowdesk-module'); if (id) addNode(id, event.clientX, event.clientY); });

els.nodes.addEventListener('pointerdown', (event) => {
  if (runViz.active) { showToast('工作流运行中，画布暂为只读'); return; }
  const nodeEl = event.target.closest('[data-node-id]'); if (!nodeEl) return;
  const id = nodeEl.dataset.nodeId;
  if (activeTool === 'connect' || event.target.matches('.node-port')) {
    event.stopPropagation();
    if (!linkSource) {
      linkSource = id;
      linkSourcePort = event.target.dataset.port === 'yes' || event.target.dataset.port === 'no' ? event.target.dataset.port : 'output';
      state.selectedNode = id;
      showToast(linkSourcePort === 'yes' ? '请选择“是”分支的目标模块' : linkSourcePort === 'no' ? '请选择“否”分支的目标模块' : '再选择一个目标模块');
      renderNodes();
    } else {
      connectNodes(linkSource, id, linkSourcePort);
      linkSource = null;
      linkSourcePort = 'output';
      renderNodes();
    }
    return;
  }
  if (activeTool === 'pan') return;
  const node = state.nodes.find((item) => item.instanceId === id);
  if (event.target.matches('.node-resize')) {
    event.stopPropagation(); selectNode(id);
    interaction = {
      type: 'resize', id,
      startX: event.clientX, startY: event.clientY,
      baseW: node.w || nodeEl.offsetWidth || 230,
      baseH: node.h || nodeEl.offsetHeight || 124,
      before: snapshot(), moved: false,
    };
    try { nodeEl.setPointerCapture(event.pointerId); } catch {}
    return;
  }
  // 点中框选集合内的节点：整组拖动，不打散选择
  if (multiSelection.has(id) && multiSelection.size > 1) {
    event.stopPropagation();
    interaction = {
      type: 'group', ids: [...multiSelection],
      startX: event.clientX, startY: event.clientY,
      bases: new Map([...multiSelection].map((nid) => { const item = state.nodes.find((n) => n.instanceId === nid); return [nid, { x: item.x, y: item.y }]; })),
      before: snapshot(), moved: false,
    };
    try { nodeEl.setPointerCapture(event.pointerId); } catch {}
    return;
  }
  multiSelection.clear();
  event.stopPropagation(); selectNode(id);
  interaction = { type: 'node', id, startX: event.clientX, startY: event.clientY, nodeX: node.x, nodeY: node.y, before: snapshot(), moved: false };
  try { nodeEl.setPointerCapture(event.pointerId); } catch {}
});

// 框选矩形（屏幕坐标，挂在 viewport 内）
const marqueeEl = document.createElement('div');
marqueeEl.className = 'select-marquee';
marqueeEl.hidden = true;
els.viewport.appendChild(marqueeEl);
function updateMarqueeRect() {
  const rect = els.viewport.getBoundingClientRect();
  const x1 = Math.min(interaction.startX, interaction.curX) - rect.left;
  const y1 = Math.min(interaction.startY, interaction.curY) - rect.top;
  marqueeEl.style.left = `${x1}px`;
  marqueeEl.style.top = `${y1}px`;
  marqueeEl.style.width = `${Math.abs(interaction.curX - interaction.startX)}px`;
  marqueeEl.style.height = `${Math.abs(interaction.curY - interaction.startY)}px`;
}

els.viewport.addEventListener('pointerdown', (event) => {
  if (event.target.closest('.workflow-node')) return;
  state.selectedNode = null; state.selectedEdge = null; multiSelection.clear();
  renderNodes(); renderEdges(); renderInspector();
  if (activeTool === 'pan' || event.button === 1 || event.altKey) {
    interaction = { type: 'pan', startX: event.clientX, startY: event.clientY, viewX: state.view.x, viewY: state.view.y };
    els.viewport.classList.add('is-dragging');
    try { els.viewport.setPointerCapture(event.pointerId); } catch {}
    return;
  }
  // select 工具下空白拖动 = 框选
  if (activeTool === 'select' && event.button === 0 && !runViz.active) {
    interaction = { type: 'marquee', startX: event.clientX, startY: event.clientY, curX: event.clientX, curY: event.clientY };
    marqueeEl.hidden = false;
    updateMarqueeRect();
    try { els.viewport.setPointerCapture(event.pointerId); } catch {}
  }
});

window.addEventListener('pointermove', (event) => {
  if (!interaction) return;
  if (interaction.type === 'node') {
    const node = state.nodes.find((item) => item.instanceId === interaction.id);
    node.x = interaction.nodeX + (event.clientX - interaction.startX) / state.view.zoom;
    node.y = interaction.nodeY + (event.clientY - interaction.startY) / state.view.zoom;
    interaction.moved = true;
    // 轻路径：只写被拖节点的定位再重画连线，不整层 innerHTML 重建 ——
    // 全量重建会每帧重排 15 张 blur 卡片，并打断 hover/焦点/运行态呼吸动画
    const dragEl = els.nodes.querySelector(`[data-node-id="${interaction.id}"]`);
    if (dragEl) {
      dragEl.style.left = `${node.x}px`;
      dragEl.style.top = `${node.y}px`;
      dragEl.classList.add('is-dragging');
    } else {
      renderNodes();
    }
    renderEdges();
  } else if (interaction.type === 'group') {
    const dx = (event.clientX - interaction.startX) / state.view.zoom;
    const dy = (event.clientY - interaction.startY) / state.view.zoom;
    interaction.moved = true;
    for (const nid of interaction.ids) {
      const node = state.nodes.find((item) => item.instanceId === nid);
      const base = interaction.bases.get(nid);
      node.x = base.x + dx;
      node.y = base.y + dy;
      const el = els.nodes.querySelector(`[data-node-id="${nid}"]`);
      if (el) { el.style.left = `${node.x}px`; el.style.top = `${node.y}px`; }
    }
    renderEdges();
  } else if (interaction.type === 'resize') {
    const node = state.nodes.find((item) => item.instanceId === interaction.id);
    node.w = Math.round(Math.min(420, Math.max(180, interaction.baseW + (event.clientX - interaction.startX) / state.view.zoom)));
    node.h = Math.round(Math.min(380, Math.max(110, interaction.baseH + (event.clientY - interaction.startY) / state.view.zoom)));
    interaction.moved = true;
    const el = els.nodes.querySelector(`[data-node-id="${interaction.id}"]`);
    if (el) { el.style.width = `${node.w}px`; el.style.minHeight = `${node.h}px`; }
    renderEdges();
  } else if (interaction.type === 'marquee') {
    interaction.curX = event.clientX;
    interaction.curY = event.clientY;
    updateMarqueeRect();
    const x1 = Math.min(interaction.startX, interaction.curX);
    const y1 = Math.min(interaction.startY, interaction.curY);
    const x2 = Math.max(interaction.startX, interaction.curX);
    const y2 = Math.max(interaction.startY, interaction.curY);
    els.nodes.querySelectorAll('[data-node-id]').forEach((el) => {
      const r = el.getBoundingClientRect();
      el.classList.toggle('is-marquee-hit', r.right > x1 && r.left < x2 && r.bottom > y1 && r.top < y2);
    });
  } else {
    state.view.x = interaction.viewX + event.clientX - interaction.startX;
    state.view.y = interaction.viewY + event.clientY - interaction.startY;
    applyViewTransform();
  }
});
window.addEventListener('pointerup', () => {
  if (!interaction) return;
  if (interaction.type === 'marquee') {
    const hits = [...els.nodes.querySelectorAll('.is-marquee-hit')].map((el) => el.dataset.nodeId);
    multiSelection.clear();
    hits.forEach((id) => multiSelection.add(id));
    marqueeEl.hidden = true;
    interaction = null;
    renderNodes(); renderEdges();
    if (hits.length) showToast(`已选中 ${hits.length} 个模块，拖动任意选中模块可整组移动`);
    return;
  }
  if (['node', 'group', 'resize'].includes(interaction.type) && interaction.moved) { history.push(interaction.before); future = []; scheduleSave(); els.undo.disabled = false; }
  if (interaction.type === 'pan') scheduleSave();
  interaction = null; els.viewport.classList.remove('is-dragging'); renderNodes(); renderEdges();
});

els.edges.addEventListener('click', (event) => { const group = event.target.closest('[data-edge-id]'); if (group) { state.selectedEdge = group.dataset.edgeId; state.selectedNode = null; renderEdges(); renderInspector(); } });
// 缩放只动变换层：stage 是整体 transform，节点与连线 DOM 不依赖 zoom，
// 走全量 render() 会连模块库和工作流列表一起重建，白白打断动画与焦点。
function applyZoomOnly() {
  applyViewTransform();
  els.zoom.textContent = `${Math.round(state.view.zoom * 100)}%`;
  scheduleSave();
}
els.viewport.addEventListener('wheel', (event) => { event.preventDefault(); const rect = els.viewport.getBoundingClientRect(); const old = state.view.zoom; const next = Math.min(1.8, Math.max(.35, old * (event.deltaY > 0 ? .9 : 1.1))); const px = event.clientX - rect.left; const py = event.clientY - rect.top; state.view.x = px - (px - state.view.x) * (next / old); state.view.y = py - (py - state.view.y) * (next / old); state.view.zoom = next; applyZoomOnly(); }, { passive: false });

function zoomBy(factor) { state.view.zoom = Math.min(1.8, Math.max(.35, state.view.zoom * factor)); applyZoomOnly(); }

// 一键重排：按图拓扑分层（忽略 kind=return 回流边），column 单列直下 / stagger 阶梯交错。
// 只改节点坐标，不动连线数据；走 commit 可撤销。
function layoutWorkflow(mode) {
  if (!state.nodes.length) { showToast('画布为空'); return; }
  const layoutEdges = state.edges.filter((edge) => edge.kind !== 'return');
  const indegree = new Map(state.nodes.map((node) => [node.instanceId, 0]));
  layoutEdges.forEach((edge) => indegree.set(edge.to, (indegree.get(edge.to) || 0) + 1));
  const outgoing = new Map(state.nodes.map((node) => [node.instanceId, []]));
  layoutEdges.forEach((edge) => outgoing.get(edge.from)?.push(edge));
  const layerOf = new Map();
  const queue = state.nodes.filter((node) => !indegree.get(node.instanceId)).map((node) => node.instanceId);
  queue.forEach((id) => layerOf.set(id, 0));
  const pending = new Map(indegree);
  while (queue.length) {
    const id = queue.shift();
    for (const edge of outgoing.get(id) || []) {
      layerOf.set(edge.to, Math.max(layerOf.get(edge.to) ?? 0, (layerOf.get(id) ?? 0) + 1));
      pending.set(edge.to, pending.get(edge.to) - 1);
      if (pending.get(edge.to) === 0) queue.push(edge.to);
    }
  }
  let overflowLayer = Math.max(0, ...layerOf.values());
  state.nodes.forEach((node) => { if (!layerOf.has(node.instanceId)) { overflowLayer += 1; layerOf.set(node.instanceId, overflowLayer); } });
  const layers = [];
  state.nodes.forEach((node) => { const layer = layerOf.get(node.instanceId); (layers[layer] ||= []).push(node); });
  // 同层排序：判断节点的“是”分支在左、“否”分支在右
  const branchRank = new Map();
  state.edges.forEach((edge) => { if (edge.fromPort === 'yes') branchRank.set(edge.to, -1); else if (edge.fromPort === 'no') branchRank.set(edge.to, 1); });
  const centerX = 760;
  const stepY = mode === 'column' ? 180 : 140;
  commit(() => {
    layers.forEach((group, layer) => {
      if (!group) return;
      group.sort((a, b) => (branchRank.get(a.instanceId) || 0) - (branchRank.get(b.instanceId) || 0));
      const y = 120 + layer * stepY;
      group.forEach((node, index) => {
        if (mode === 'column') {
          node.x = centerX + (index - (group.length - 1) / 2) * 480;
        } else {
          const base = layer % 2 === 0 ? 520 : 1000;
          node.x = group.length === 1 ? base : centerX + (index - (group.length - 1) / 2) * 480;
        }
        node.y = y;
      });
    });
  }, mode === 'column' ? '已重排为单列直排' : '已重排为阶梯交错');
  $('#fit-view').click();
}
document.querySelectorAll('[data-layout]').forEach((button) => button.addEventListener('click', () => layoutWorkflow(button.dataset.layout)));
$('#zoom-in').addEventListener('click', () => zoomBy(1.15)); $('#zoom-out').addEventListener('click', () => zoomBy(.87));
$('#zoom-value').addEventListener('click', () => { state.view = { x: 60, y: 50, zoom: 1 }; render(); scheduleSave(); });
$('#fit-view').addEventListener('click', () => {
  if (!state.nodes.length) return;
  const rect = els.viewport.getBoundingClientRect(); const minX = Math.min(...state.nodes.map((n) => n.x)); const minY = Math.min(...state.nodes.map((n) => n.y)); const maxX = Math.max(...state.nodes.map((n) => n.x + (n.w || 230))); const maxY = Math.max(...state.nodes.map((n) => n.y + (n.h || (n.kind === 'decision' ? 156 : 124))));
  const zoom = Math.min(1, (rect.width - 100) / (maxX - minX), (rect.height - 100) / (maxY - minY)); state.view = { zoom, x: (rect.width - (maxX - minX) * zoom) / 2 - minX * zoom, y: (rect.height - (maxY - minY) * zoom) / 2 - minY * zoom }; render(); scheduleSave();
});
['select', 'pan', 'connect'].forEach((tool) => $(`#${tool}-tool`).addEventListener('click', () => setTool(tool)));

els.workflowSelector.addEventListener('click', () => {
  const nextOpen = els.workflowMenu.hidden;
  els.workflowMenu.hidden = !nextOpen;
  els.workflowSelector.setAttribute('aria-expanded', String(nextOpen));
  if (nextOpen) renderWorkflowLibrary();
});
els.workflowList.addEventListener('click', (event) => {
  const deleteButton = event.target.closest('[data-delete-workflow]');
  if (deleteButton) {
    event.stopPropagation();
    deleteWorkflow(deleteButton.dataset.deleteWorkflow);
    return;
  }
  const option = event.target.closest('[data-workflow-id]');
  if (option) switchWorkflow(option.dataset.workflowId);
});
els.workflowList.addEventListener('keydown', (event) => {
  if (!['Enter', ' '].includes(event.key) || event.target.closest('button')) return;
  const option = event.target.closest('[data-workflow-id]');
  if (option) {
    event.preventDefault();
    switchWorkflow(option.dataset.workflowId);
  }
});
$('#new-workflow-button').addEventListener('click', openWorkflowCreateDialog);
$('#cancel-create-workflow').addEventListener('click', () => els.workflowCreateDialog.close());
els.workflowCreateForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = els.workflowCreateForm.querySelector('[type="submit"]');
  const errorLine = $('#workflow-create-error');
  const formData = new FormData(els.workflowCreateForm);
  submit.disabled = true;
  errorLine.hidden = true;
  try {
    const summary = await createWorkflow(formData.get('name'), formData.get('source'));
    els.workflowCreateDialog.close();
    showToast(`已创建“${summary.name}”`);
  } catch (error) {
    errorLine.textContent = error.message;
    errorLine.hidden = false;
  } finally {
    submit.disabled = false;
  }
});
document.addEventListener('pointerdown', (event) => {
  if (!els.workflowMenu.hidden && !event.target.closest('.workflow-library-hub')) {
    els.workflowMenu.hidden = true;
    els.workflowSelector.setAttribute('aria-expanded', 'false');
  }
});
els.name.addEventListener('change', () => commit(() => { state.name = els.name.value.trim() || '未命名工作流'; }));
els.title.addEventListener('change', () => updateSelected('title', els.title.value.trim() || '未命名模块'));
els.description.addEventListener('change', () => updateSelected('description', els.description.value.trim()));
els.duration.addEventListener('change', () => updateSelected('duration', els.duration.value));
els.priority.addEventListener('change', () => updateSelected('priority', els.priority.value));
els.approval.addEventListener('change', () => updateSelected('approval', els.approval.checked));
els.nodeColor.addEventListener('change', () => updateSelected('color', els.nodeColor.value));
els.nodeAccent.addEventListener('change', () => updateSelected('accent', els.nodeAccent.value));
els.nodeText.addEventListener('change', () => updateSelected('text', els.nodeText.value));

$('#delete-step-button').addEventListener('click', () => commit(() => { state.nodes = state.nodes.filter((node) => node.instanceId !== state.selectedNode); state.edges = state.edges.filter((edge) => edge.from !== state.selectedNode && edge.to !== state.selectedNode); state.selectedNode = null; }, '模块已删除'));
$('#duplicate-step-button').addEventListener('click', () => commit(() => { const source = state.nodes.find((node) => node.instanceId === state.selectedNode); const copy = { ...source, instanceId: makeId(), x: source.x + 35, y: source.y + 35, title: `${source.title} 副本` }; state.nodes.push(copy); state.selectedNode = copy.instanceId; }, '模块已复制'));
$('#clear-button').addEventListener('click', () => { if (state.nodes.length) commit(() => { state.nodes = []; state.edges = []; state.selectedNode = null; }, '画布已清空，可撤销恢复'); });

els.undo.addEventListener('click', () => { if (!history.length) return; future.push(snapshot()); state = JSON.parse(history.pop()); scheduleSave(); render(); });
els.redo.addEventListener('click', () => { if (!future.length) return; history.push(snapshot()); state = JSON.parse(future.pop()); scheduleSave(); render(); });

function renderThemePresets() {
  $('#theme-presets').innerHTML = themes.map((theme, index) => ({ theme, index })).filter(({ theme }) => theme.mode === activeThemeMode).map(({ theme, index }) => `<button class="theme-preset" type="button" data-theme-index="${index}"><span class="theme-swatch" style="background:linear-gradient(135deg,${theme.panel} 48%,${theme.palette[1]} 48%,${theme.palette[1]} 66%,${theme.palette[3]} 66%)"></span><span><strong>${theme.name}</strong><small>${theme.note}</small></span><span>→</span></button>`).join('');
}
renderThemePresets();
$('#theme-presets').addEventListener('click', (event) => { const item = event.target.closest('[data-theme-index]'); if (!item) return; commit(() => { const showGrid = state.theme.showGrid; const nodeStyle = state.theme.nodeStyle || 'glass'; state.theme = { ...themes[Number(item.dataset.themeIndex)], showGrid, nodeStyle }; state.nodes.forEach((node, index) => { node.color = state.theme.palette[index % state.theme.palette.length]; node.accent = node.color; node.text = '#2B2B2B'; }); }, '整体配色已更新'); syncThemeFields(); });
document.querySelectorAll('[data-theme-mode]').forEach((button) => button.addEventListener('click', () => { activeThemeMode = button.dataset.themeMode; document.querySelectorAll('[data-theme-mode]').forEach((item) => item.classList.toggle('is-active', item === button)); renderThemePresets(); }));
function syncThemeFields() {
  $('#theme-accent').value = state.theme.accent;
  $('#theme-canvas').value = state.theme.canvas;
  $('#theme-grid').value = state.theme.grid;
  $('#grid-toggle').checked = state.theme.showGrid;
  document.querySelectorAll('[data-node-style]').forEach((button) => button.classList.toggle('is-active', button.dataset.nodeStyle === (state.theme.nodeStyle || 'glass')));
  document.querySelectorAll('[data-edge-style]').forEach((button) => button.classList.toggle('is-active', button.dataset.edgeStyle === (state.edgeStyle || 'curve')));
  $('#node-style-description').textContent = state.theme.nodeStyle === 'macaron' ? '整块马卡龙纸张与实体阴影' : '彩色标题与白色毛玻璃正文';
}
document.querySelectorAll('[data-node-style]').forEach((button) => button.addEventListener('click', () => {
  if (state.theme.nodeStyle === button.dataset.nodeStyle) return;
  commit(() => { state.theme.nodeStyle = button.dataset.nodeStyle; }, button.dataset.nodeStyle === 'macaron' ? '已切换为马卡龙纸签' : '已切换为玻璃标签');
  syncThemeFields();
}));
document.querySelectorAll('[data-edge-style]').forEach((button) => button.addEventListener('click', () => {
  if ((state.edgeStyle || 'curve') === button.dataset.edgeStyle) return;
  const labels = { curve: '已切换为圆滑弧线连线', ortho: '已切换为直角连线', straight: '已切换为直连线段', classic: '已切换为经典绕行连线' };
  commit(() => { state.edgeStyle = button.dataset.edgeStyle; }, labels[button.dataset.edgeStyle]);
  syncThemeFields();
}));
['accent', 'canvas', 'grid'].forEach((field) => $(`#theme-${field}`).addEventListener('change', (event) => commit(() => { state.theme[field] = event.target.value; if (field === 'accent') state.nodes.forEach((node) => { node.accent = event.target.value; }); })));
$('#grid-toggle').addEventListener('change', (event) => commit(() => { state.theme.showGrid = event.target.checked; }));

$('#template-list').innerHTML = templates.map((template, index) => `<button class="template-item" type="button" data-template-index="${index}"><span><strong>${template.name}</strong><small>${template.description} · ${template.ids?.length || template.count || 0} 个模块</small></span><span>→</span></button>`).join('');
$('#template-list').addEventListener('click', (event) => { const item = event.target.closest('[data-template-index]'); if (item) { applyTemplateData(Number(item.dataset.templateIndex)); closeDrawers(); } });
$('#theme-button').addEventListener('click', () => { syncThemeFields(); openDrawer(els.themeDrawer); }); $('#template-button').addEventListener('click', () => openDrawer(els.templateDrawer));
document.querySelectorAll('.close-drawer').forEach((button) => button.addEventListener('click', closeDrawers)); els.backdrop.addEventListener('click', closeDrawers);

// ---- 工作流执行：SSE 订阅与运行态可视化（runViz 状态定义在文件顶部状态区） ----
// 增量更新：只改既有 DOM 的属性与角标，不重建节点层 ——
// innerHTML 重建会把 ::after 呼吸动画重置，运行中节点会肉眼可见地"抽搐"。
function runBadgeText(runState) {
  if (runState.state === 'running') return `第 ${runState.iteration} 轮`;
  if (runState.state === 'success') return runState.pass === true ? '判定：是' : runState.pass === false ? '判定：否' : '完成';
  return '失败';
}

function applyRunStateToDom() {
  els.nodes.querySelectorAll('[data-node-id]').forEach((el) => {
    const runState = runViz.nodeStates.get(el.dataset.nodeId);
    let badge = el.querySelector('.node-run-badge');
    if (!runState) {
      el.removeAttribute('data-run-state');
      badge?.remove();
      return;
    }
    if (el.getAttribute('data-run-state') !== runState.state) el.setAttribute('data-run-state', runState.state);
    if (runState.state === 'skipped') { badge?.remove(); return; }
    if (!badge) {
      el.insertAdjacentHTML('beforeend', '<span class="node-run-badge"></span>');
      badge = el.querySelector('.node-run-badge');
    }
    badge.dataset.state = runState.state;
    badge.textContent = runBadgeText(runState);
  });
  els.edges.querySelectorAll('[data-edge-id]').forEach((group) => {
    const edgeState = runViz.edgeStates.get(group.dataset.edgeId);
    if (edgeState) group.setAttribute('data-edge-state', edgeState);
    else group.removeAttribute('data-edge-state');
  });
}

function scheduleRunVizRender() {
  if (runViz.frame) return;
  runViz.frame = requestAnimationFrame(() => { runViz.frame = 0; applyRunStateToDom(); });
}

function clearRunViz() {
  runViz.runId = null;
  runViz.nodeStates.clear();
  runViz.edgeStates.clear();
  runViz.lastSeq = 0;
}

function setRunButton(running) {
  const button = $('#run-button');
  button.innerHTML = running ? '<span>⏹</span>停止' : '<span>▶</span>运行';
  els.viewport.classList.toggle('is-executing', running);
}

function finishRunViz(event) {
  runViz.active = false;
  runViz.source?.close();
  runViz.source = null;
  for (const nodeId of event.skippedNodes || []) {
    if (!runViz.nodeStates.has(nodeId)) runViz.nodeStates.set(nodeId, { state: 'skipped' });
  }
  setRunButton(false);
  const labels = { success: '运行完成', failed: '运行失败', timeout: '运行超时', canceled: '已停止运行' };
  showToast(`${labels[event.status] || event.status}${event.error ? `：${event.error.message}` : `，共 ${event.stepsUsed} 步`}`);
  scheduleRunVizRender();
}

function handleRunEvent(event) {
  if (event.seq <= runViz.lastSeq) return;
  runViz.lastSeq = event.seq;
  if (event.type === 'node_started') {
    runViz.nodeStates.set(event.nodeId, { state: 'running', iteration: event.iteration });
  } else if (event.type === 'node_finished') {
    const prev = runViz.nodeStates.get(event.nodeId) || {};
    runViz.nodeStates.set(event.nodeId, { ...prev, state: event.status === 'success' ? 'success' : 'failed', pass: event.pass, output: event.outputPreview, error: event.error });
  } else if (event.type === 'edge_taken') {
    runViz.edgeStates.set(event.edgeId, 'taken');
  } else if (event.type === 'edge_skipped') {
    if (runViz.edgeStates.get(event.edgeId) !== 'taken') runViz.edgeStates.set(event.edgeId, 'not-taken');
  } else if (event.type === 'run_finished') {
    finishRunViz(event);
    return;
  }
  scheduleRunVizRender();
}

function startRunViz(runId) {
  clearRunViz();
  runViz.runId = runId;
  runViz.active = true;
  setRunButton(true);
  const source = new EventSource(`/api/runs/${encodeURIComponent(runId)}/events`);
  runViz.source = source;
  source.onmessage = (message) => {
    try { handleRunEvent(JSON.parse(message.data)); } catch {}
  };
  scheduleRunVizRender();
}

$('#run-button').addEventListener('click', async () => {
  if (runViz.active) {
    try { await fetch(`/api/runs/${encodeURIComponent(runViz.runId)}/cancel`, { method: 'POST' }); } catch {}
    return;
  }
  if (!state.nodes.length) { showToast('请先添加模块'); return; }
  const workflowId = workflowState.activeId;
  if (!workflowId || String(workflowId).startsWith('local-')) { showToast('本机离线工作流无法执行，请先联网保存'); return; }
  clearTimeout(saveTimer);
  try { await saveToServer(workflowId, snapshot()); } catch {}
  let data;
  try {
    const response = await fetch('/api/runs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ workflowId }) });
    data = await response.json();
  } catch { showToast('无法连接后端，运行未启动'); return; }
  if (!data.ok) { showToast(`无法启动：${data.error}`); return; }
  showToast('工作流开始执行');
  startRunViz(data.runId);
});
$('#close-run-button').addEventListener('click', () => { els.run.hidden = true; });

els.commandButton.addEventListener('click', openCommandPalette);
els.commandOverlay.addEventListener('click', (event) => { if (event.target === els.commandOverlay) closeCommandPalette(); });
els.commandSearch.addEventListener('input', filterCommands);
els.commandSearch.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowDown') { event.preventDefault(); focusCommand(commandIndex + 1); }
  if (event.key === 'ArrowUp') { event.preventDefault(); focusCommand(commandIndex - 1); }
  if (event.key === 'Enter') { event.preventDefault(); const command = visibleCommands()[commandIndex]; if (command) executeCommand(command.dataset.command); }
  if (event.key === 'Escape') { event.preventDefault(); closeCommandPalette(); }
});
els.commandList.addEventListener('click', (event) => { const command = event.target.closest('[data-command]'); if (command) executeCommand(command.dataset.command); });

document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); els.commandOverlay.hidden ? openCommandPalette() : closeCommandPalette(); return; }
  if (event.key === 'Escape') { closeDrawers(); els.run.hidden = true; linkSource = null; linkSourcePort = 'output'; setTool('select'); if (multiSelection.size) { multiSelection.clear(); renderNodes(); } }
  if (event.code === 'Space' && !event.target.matches('input,textarea,select')) { event.preventDefault(); setTool('pan'); }
  if ((event.key === 'Delete' || event.key === 'Backspace') && !event.target.matches('input,textarea')) {
    if (multiSelection.size > 1) {
      const ids = new Set(multiSelection);
      commit(() => {
        state.nodes = state.nodes.filter((node) => !ids.has(node.instanceId));
        state.edges = state.edges.filter((edge) => !ids.has(edge.from) && !ids.has(edge.to));
        state.selectedNode = null;
      }, `已删除 ${ids.size} 个模块`);
      multiSelection.clear();
    } else if (state.selectedNode) $('#delete-step-button').click();
    else if (state.selectedEdge) commit(() => { state.edges = state.edges.filter((edge) => edge.id !== state.selectedEdge); state.selectedEdge = null; }, '连接已删除');
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') { event.preventDefault(); event.shiftKey ? els.redo.click() : els.undo.click(); }
});
document.addEventListener('keyup', (event) => { if (event.code === 'Space' && activeTool === 'pan') setTool('select'); });

document.querySelectorAll('[data-workspace]').forEach((button) => button.addEventListener('click', () => setWorkspace(button.dataset.workspace)));
document.addEventListener('pointerdown', (event) => {
  const button = event.target.closest('button');
  if (!button || button.disabled || button.matches('.login-theme-switch') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rect = button.getBoundingClientRect();
  const ripple = document.createElement('span');
  ripple.className = 'ui-ripple';
  ripple.style.left = `${event.clientX - rect.left}px`;
  ripple.style.top = `${event.clientY - rect.top}px`;
  button.append(ripple);
  ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
});
function openKnowledgeBaseDialog() {
  els.kbLibraryMenu.hidden = true;
  els.kbLibrarySelector.setAttribute('aria-expanded', 'false');
  $('#kb-create-error').hidden = true;
  if (typeof els.kbCreateDialog.showModal === 'function') els.kbCreateDialog.showModal();
  else els.kbCreateDialog.setAttribute('open', '');
  requestAnimationFrame(() => $('#kb-create-name').focus());
}
els.kbLibrarySelector.addEventListener('click', () => {
  const nextOpen = els.kbLibraryMenu.hidden;
  els.kbLibraryMenu.hidden = !nextOpen;
  els.kbLibrarySelector.setAttribute('aria-expanded', String(nextOpen));
});
els.kbLibraryList.addEventListener('click', (event) => {
  const option = event.target.closest('[data-knowledge-base-id]');
  if (option) switchKnowledgeBase(option.dataset.knowledgeBaseId);
});
$('#new-knowledge-base').addEventListener('click', openKnowledgeBaseDialog);
$('#kb-library-menu-create').addEventListener('click', openKnowledgeBaseDialog);
$('#cancel-create-kb').addEventListener('click', () => els.kbCreateDialog.close());
els.kbCreateForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = els.kbCreateForm.querySelector('[type="submit"]');
  const errorLine = $('#kb-create-error');
  const formData = new FormData(els.kbCreateForm);
  submit.disabled = true;
  errorLine.hidden = true;
  try {
    const response = await fetch('/api/kb/collections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: formData.get('name'), description: formData.get('description'), color: formData.get('color') }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || '无法创建知识库');
    await loadKnowledgeBaseList();
    await switchKnowledgeBase(data.knowledgeBase.id);
    els.kbCreateDialog.close();
    els.kbCreateForm.reset();
  } catch (error) {
    errorLine.textContent = error.message;
    errorLine.hidden = false;
  } finally {
    submit.disabled = false;
  }
});
document.addEventListener('pointerdown', (event) => {
  if (!els.kbLibraryMenu.hidden && !event.target.closest('.kb-library-hub')) {
    els.kbLibraryMenu.hidden = true;
    els.kbLibrarySelector.setAttribute('aria-expanded', 'false');
  }
});
els.kbFileInput.addEventListener('change', () => uploadKnowledgeFiles(els.kbFileInput.files));
['dragenter', 'dragover'].forEach((type) => els.kbDropzone.addEventListener(type, (event) => { event.preventDefault(); els.kbDropzone.classList.add('is-dragging'); }));
['dragleave', 'drop'].forEach((type) => els.kbDropzone.addEventListener(type, (event) => { event.preventDefault(); els.kbDropzone.classList.remove('is-dragging'); }));
els.kbDropzone.addEventListener('drop', (event) => uploadKnowledgeFiles(event.dataTransfer.files));
els.kbSourceList.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-document-id]');
  if (!button) return;
  button.disabled = true;
  try {
    const response = await fetch(`/api/kb/documents/${encodeURIComponent(button.dataset.documentId)}?knowledgeBaseId=${encodeURIComponent(kbState.activeId)}`, { method: 'DELETE' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || '删除失败');
    await loadKnowledgeStatus();
    if (activeKnowledgeView === 'network') await loadVectorMap();
    showToast('文件及向量索引已删除');
  } catch (error) { showToast(error.message); button.disabled = false; }
});
els.queryForm.addEventListener('submit', (event) => { event.preventDefault(); askKnowledgeBase(els.queryInput.value); });
$('#query-attach').addEventListener('click', () => els.kbFileInput.click());
els.queryInput.addEventListener('keydown', (event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); els.queryForm.requestSubmit(); } });
document.querySelectorAll('.example-queries button').forEach((button) => button.addEventListener('click', () => { els.queryInput.value = button.textContent; els.queryInput.focus(); }));
els.topK.addEventListener('input', () => { $('#top-k-value').textContent = els.topK.value; });
els.threshold.addEventListener('input', () => { $('#threshold-value').textContent = Number(els.threshold.value).toFixed(2); });
els.embeddingModel.addEventListener('change', () => { $('#kb-stat-model').textContent = els.embeddingModel.value.replace('text-embedding-3-', ''); });
els.languageModel.addEventListener('change', () => { $('#query-model-chip').textContent = els.languageModel.value; });
document.querySelectorAll('[data-kb-view]').forEach((button) => button.addEventListener('click', () => setKnowledgeView(button.dataset.kbView)));
new ResizeObserver(() => {
  cancelAnimationFrame(vectorResizeFrame);
  vectorResizeFrame = requestAnimationFrame(() => {
    vectorResizeFrame = 0;
    resizeVectorCanvas();
  });
}).observe(els.vectorCanvas);
els.vectorCanvas.addEventListener('pointerdown', (event) => {
  if (!vectorGraph) return;
  const node = vectorNodeAt(event.clientX, event.clientY);
  vectorGraph.dragging = {
    mode: node ? 'node' : 'pan',
    startX: event.clientX,
    startY: event.clientY,
    panX: vectorGraph.panX,
    panY: vectorGraph.panY,
    node,
    nodeX: node?.x || 0,
    nodeY: node?.y || 0,
    moved: false,
  };
  els.vectorTip.hidden = true;
  els.vectorCanvas.classList.add('is-dragging');
  els.vectorCanvas.classList.toggle('is-node-dragging', Boolean(node));
  if (node) showVectorNodeInspector(node);
  else { vectorGraph.selected = null; els.vectorInspector.hidden = true; els.vectorView.classList.remove('has-inspector'); requestVectorDraw(); }
  try { els.vectorCanvas.setPointerCapture(event.pointerId); } catch {}
});
els.vectorCanvas.addEventListener('pointermove', (event) => {
  if (!vectorGraph) return;
  if (vectorGraph.dragging) {
    const dx = event.clientX - vectorGraph.dragging.startX, dy = event.clientY - vectorGraph.dragging.startY;
    if (Math.hypot(dx, dy) > 3) vectorGraph.dragging.moved = true;
    if (vectorGraph.dragging.mode === 'node' && vectorGraph.dragging.node) {
      vectorGraph.dragging.node.x = Math.max(-6000, Math.min(6000, vectorGraph.dragging.nodeX + dx / vectorGraph.scale));
      vectorGraph.dragging.node.y = Math.max(-6000, Math.min(6000, vectorGraph.dragging.nodeY + dy / vectorGraph.scale));
      vectorGraph.dragging.node.vx = 0;
      vectorGraph.dragging.node.vy = 0;
      positionVectorInspector(vectorGraph.dragging.node);
    } else {
      vectorGraph.panX = vectorGraph.dragging.panX + dx;
      vectorGraph.panY = vectorGraph.dragging.panY + dy;
    }
    requestVectorDraw();
    return;
  }
  const node = vectorNodeAt(event.clientX, event.clientY); vectorGraph.hovered = node;
  els.vectorCanvas.classList.toggle('has-node-hover', Boolean(node));
  if (node) { const rect = els.vectorView.getBoundingClientRect(); els.vectorTip.hidden = false; els.vectorTip.textContent = `${node.document} · 片段 ${node.chunk}`; els.vectorTip.style.left = `${Math.min(rect.width - 240, event.clientX - rect.left + 12)}px`; els.vectorTip.style.top = `${Math.max(58, event.clientY - rect.top + 12)}px`; } else els.vectorTip.hidden = true;
  requestVectorDraw();
});
els.vectorCanvas.addEventListener('pointerleave', () => { if (vectorGraph && !vectorGraph.dragging) vectorGraph.hovered = null; els.vectorCanvas.classList.remove('has-node-hover'); els.vectorTip.hidden = true; requestVectorDraw(); });
function finishVectorDrag() {
  if (!vectorGraph?.dragging) return; const drag = vectorGraph.dragging; vectorGraph.dragging = null; els.vectorCanvas.classList.remove('is-dragging');
  els.vectorCanvas.classList.remove('is-node-dragging');
  if (drag.node) {
    if (drag.moved) drag.node.pinned = true;
    showVectorNodeInspector(drag.node);
  }
  requestVectorDraw();
}
els.vectorCanvas.addEventListener('pointerup', finishVectorDrag);
els.vectorCanvas.addEventListener('pointercancel', finishVectorDrag);
els.vectorCanvas.addEventListener('lostpointercapture', finishVectorDrag);
els.vectorCanvas.addEventListener('wheel', (event) => { if (!vectorGraph) return; event.preventDefault(); vectorGraph.scale = Math.min(2.4, Math.max(.45, vectorGraph.scale * (event.deltaY > 0 ? .9 : 1.1))); requestVectorDraw(); }, { passive: false });
$('#vector-reset').addEventListener('click', resetVectorView);
$('#close-vector-inspector').addEventListener('click', () => { els.vectorInspector.hidden = true; els.vectorView.classList.remove('has-inspector'); if (vectorGraph) vectorGraph.selected = null; requestVectorDraw(); });
els.loginScreen.addEventListener('pointermove', (event) => {
  resetLoginIdleTimer();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || loginField.warp) return;
  const rect = els.loginScene.getBoundingClientRect(); loginField.x = event.clientX - rect.left; loginField.y = event.clientY - rect.top; loginField.active = true;
  const gazeX = Math.max(-1, Math.min(1, (loginField.x - rect.width * .5) / (rect.width * .5))); const gazeY = Math.max(-1, Math.min(1, (loginField.y - rect.height * .48) / (rect.height * .48)));
  setLoginFigurePose(gazeX, gazeY, event.clientX, event.clientY);
});
els.loginScreen.addEventListener('pointerleave', () => { loginField.active = false; setLoginFigurePose(); });
els.loginScreen.addEventListener('keydown', resetLoginIdleTimer);
els.loginScreen.addEventListener('input', resetLoginIdleTimer);
els.profileButton.addEventListener('click', showLoginScreen);
const savedLoginTheme = localStorage.getItem('flowdesk-login-theme');
const loginThemeMedia = window.matchMedia('(prefers-color-scheme: dark)');
const hasSavedLoginTheme = savedLoginTheme === 'light' || savedLoginTheme === 'dark';
applyLoginTheme(hasSavedLoginTheme ? savedLoginTheme === 'dark' : loginThemeMedia.matches, { persist: hasSavedLoginTheme });
els.loginThemeToggle.addEventListener('click', () => {
  applyLoginTheme(els.loginThemeToggle.getAttribute('aria-checked') !== 'true', { animate: true });
});
loginThemeMedia.addEventListener('change', (event) => {
  if (localStorage.getItem('flowdesk-login-theme') === null) applyLoginTheme(event.matches, { persist: false });
});
$('#toggle-password').addEventListener('click', () => { const visible = els.loginPassword.type === 'text'; els.loginPassword.type = visible ? 'password' : 'text'; $('#toggle-password').textContent = visible ? '显示' : '隐藏'; });
els.loginForm.querySelectorAll('input[name="login-destination"]').forEach((input) => input.addEventListener('change', updateLoginDestination));
els.loginForm.addEventListener('submit', async (event) => {
  event.preventDefault(); els.loginError.hidden = true;
  if (els.loginPassword.value.length < 4) { els.loginError.textContent = '访问密码至少需要 4 个字符。'; els.loginError.hidden = false; return; }
  const destination = selectedLoginDestination();
  const destinationRadio = els.loginForm.querySelector(`input[name="login-destination"][value="${destination}"]`);
  const submit = els.loginForm.querySelector('.login-submit');
  submit.disabled = true;
  submit.querySelector('span').textContent = destinationRadio?.dataset.loadingLabel || '正在进入所选空间...';
  await beginLoginWarp();
  setProfile(els.loginEmail.value.trim(), $('#remember-profile').checked);
  setWorkspace(destination);
  if (destination === 'knowledge') setKnowledgeView('network');
  revealWorkspaceFromLogin(els.loginThemeToggle.getAttribute('aria-checked') === 'true');
  submit.disabled = false;
  updateLoginDestination();
  closeLoginScreen();
  showToast(destinationRadio?.dataset.readyLabel || '所选空间已就绪');
});

loadState();
// 中文字体异步就绪后节点排版会变化，重画一次让连线锚点贴回端口
document.fonts?.ready?.then(() => { renderNodes(); renderEdges(); });

// ---- 巡游宠物状态机：JS 接管容器移动（CSS 的 26s 往返在掉头处是瞬间镜像，生硬）----
// 到边缘逐只跳跃翻身转向；行进中随机触发「坐下休息」与「钩爪摆荡」两个小动作。
(function initMascotShow() {
  const container = document.getElementById('workspace-mascots');
  if (!container) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const pets = [...container.querySelectorAll('.desk-mascot')];
  if (!pets.length) return;
  pets.forEach((pet) => pet.style.setProperty('--face', '1'));
  // speedFactor 让停下/起步有减速与加速过程，不再瞬间停走
  const show = { x: 0, dir: 1, speed: 30, speedFactor: 1, state: 'walk', stateUntil: 0, sitters: [], props: [], grapple: null, last: performance.now() };
  const maxX = () => Math.max(40, window.innerWidth - 610);
  function flipAll() {
    show.state = 'turn';
    // 正在钩爪表演的那只不参与列队翻身
    const dancers = pets.filter((pet) => pet !== show.grapple?.pet);
    if (!dancers.length) { show.dir *= -1; show.state = 'walk'; return; }
    pets.forEach((p) => delete p.dataset.flipDone);
    let flipped = 0;
    const finishOne = (pet) => {
      if (pet.dataset.flipDone) return; // 事件与兜底双路径防重
      pet.dataset.flipDone = '1';
      pet.classList.remove('is-flipping');
      pet.style.setProperty('--face', String(-show.dir));
      flipped += 1;
      if (flipped === dancers.length) {
        show.dir *= -1;
        show.state = 'walk';
        if (show.grapple) show.grapple.passedTurn = true; // 队伍翻过面 = 一个来回的折点
      }
    };
    dancers.forEach((pet, index) => setTimeout(() => {
      pet.classList.remove('is-sitting', 'is-settling'); // 防状态叠加吞掉翻身动画
      pet.classList.add('is-flipping');
      const fallback = setTimeout(() => finishOne(pet), 900); // 动画事件丢失（容器隐藏等）的兜底
      pet.addEventListener('animationend', () => { clearTimeout(fallback); finishOne(pet); }, { once: true });
    }, index * 120));
  }
  // 休息三段式：settling 减速滑行 + 错峰掏凳坐下 → rest 坐稳呼吸 → rising 错峰起身收凳。
  // 全员落座（约三成概率）升级成茶会：中间再摆一张小桌，桌上有茶壶茶杯。
  function startRest() {
    show.state = 'settling';
    container.querySelectorAll('.mascot-stool, .mascot-table').forEach((el) => el.remove()); // 上一场若有残留道具先清场
    const available = pets.filter((pet) => pet !== show.grapple?.pet); // 趴在窗口上的不参加
    const teaParty = Math.random() < .3;
    const sitters = teaParty ? [...available] : available.filter(() => Math.random() < .65);
    show.sitters = sitters.length ? sitters : [available[Math.floor(Math.random() * available.length)]];
    show.props = [];
    show.sitters.forEach((pet) => setTimeout(() => {
      if (show.state !== 'settling' && show.state !== 'rest') return; // 休息已被打断则不再掏凳
      const stool = document.createElement('i');
      stool.className = 'mascot-stool';
      stool.style.left = `${pet.offsetLeft + pet.offsetWidth / 2}px`;
      container.appendChild(stool);
      show.props.push(stool);
      pet.classList.add('is-settling');
      const settleFallback = setTimeout(() => { pet.classList.remove('is-settling'); pet.classList.add('is-sitting'); }, 800);
      pet.addEventListener('animationend', () => {
        clearTimeout(settleFallback);
        pet.classList.remove('is-settling');
        pet.classList.add('is-sitting');
      }, { once: true });
    }, 260 + Math.random() * 460));
    if (teaParty) {
      setTimeout(() => {
        if (show.state !== 'settling' && show.state !== 'rest') return;
        const table = document.createElement('i');
        table.className = 'mascot-table';
        container.appendChild(table);
        show.props.push(table);
      }, 820);
    }
    show.stateUntil = performance.now() + (teaParty ? 6800 + Math.random() * 2600 : 4200 + Math.random() * 3200);
  }
  function endRest() {
    show.state = 'rising';
    (show.props || []).forEach((prop) => {
      prop.classList.add('mascot-prop-leave');
      prop.addEventListener('animationend', () => prop.remove(), { once: true });
      setTimeout(() => prop.remove(), 500); // 容器隐藏时动画事件丢失的兜底；remove 幂等
    });
    show.props = [];
    let risen = 0;
    show.sitters.forEach((pet) => setTimeout(() => {
      pet.classList.remove('is-sitting', 'is-settling');
      pet.classList.add('is-rising');
      pet.addEventListener('animationend', () => {
        pet.classList.remove('is-rising');
        risen += 1;
        if (risen === show.sitters.length) { show.sitters = []; show.state = 'walk'; }
      }, { once: true });
    }, Math.random() * 380));
  }
  // 钩爪五阶段：甩绳 → 以节点底边为圆心衰减摆动 → 顺绳爬上去 → 趴在窗口顶上歇一会（眨眼）→ 跳下归队。
  // 保存节点元素引用而非坐标：画布平移/缩放时宠物每帧跟随节点，节点消失则立即收场。
  function grappleAnchor(g) {
    // 画布任何 commit 都会 innerHTML 重建节点层，旧元素脱离文档 —— 按 id 重绑新元素，表演不散场
    if (!g.nodeEl.isConnected) {
      const again = document.querySelector(`#node-layer [data-node-id="${g.nodeId}"]`);
      if (!again) return null;
      g.nodeEl = again;
    }
    const rect = g.nodeEl.getBoundingClientRect();
    if (rect.bottom < 20 || rect.top > window.innerHeight || rect.right < 10 || rect.left > window.innerWidth) return null;
    return rect;
  }
  function cleanupGrapple() {
    const g = show.grapple;
    if (!g) return;
    g.rope?.remove();
    g.pet.classList.remove('is-perching');
    g.pet.style.transition = '';
    g.pet.style.transform = '';
    g.pet.style.animation = '';
    show.grapple = null;
    if (show.state === 'grapple') show.state = 'walk'; // perch 后队伍已自理，别打断它们的休息
  }
  function fireGrapple() {
    if (show.grapple) return;
    const pet = pets[Math.floor(Math.random() * pets.length)];
    if (pet.classList.contains('is-flipping') || pet.classList.contains('is-sitting') || pet.classList.contains('is-settling')) return;
    const petRect = pet.getBoundingClientRect();
    const candidates = [...document.querySelectorAll('.workflow-node')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.right > 30 && r.left < window.innerWidth - 30 && r.bottom > 60 && r.bottom < petRect.top - 60;
      });
    if (!candidates.length) return; // 屏幕上没有可勾的窗口就不表演
    const nodeEl = candidates[Math.floor(Math.random() * candidates.length)];
    const target = nodeEl.getBoundingClientRect();
    const anchorX = Math.min(Math.max(target.left + 24, petRect.left + petRect.width / 2 - 120), target.right - 24);
    const originX = petRect.left + petRect.width / 2;
    const originY = petRect.top;
    const length = Math.hypot(originX - anchorX, originY - (target.bottom - 2));
    if (length < 60 || length > 520) return;
    const rope = document.createElement('div');
    rope.className = 'grapple-rope';
    document.body.appendChild(rope);
    pet.style.animation = 'none'; // 表演期间接管 transform，暂停步态
    show.grapple = {
      pet, rope, nodeEl,
      nodeId: nodeEl.dataset.nodeId,         // 节点层重建后按 id 重绑
      anchorRatio: (anchorX - target.left) / target.width, // 锚点在节点上的相对位置，节点移动时保持
      originX, originY, length,
      theta0: Math.atan2(originX - anchorX, originY - (target.bottom - 2)),
      t: 0, phase: 'throw', perchUntil: 0, climbFrom: null,
      startShowX: show.x,                    // 表演开始时容器位移：perch 期间队伍继续走，用差值修正基准
      zoomAtStart: state.view?.zoom || 1,    // 表演开始时画布缩放：perch 期间宠物随节点同比缩放
      passedTurn: false,
      bornAt: performance.now(),             // 硬超时基准：整场表演超时无条件收场
    };
    show.state = 'grapple';
  }
  function stepGrapple(dt) {
    const g = show.grapple;
    // 硬超时：无论卡在哪个阶段，一场表演最多 22 秒，之后无条件收场
    if (performance.now() - g.bornAt > 22_000) { cleanupGrapple(); return; }
    const rect = grappleAnchor(g);
    if (!rect) { cleanupGrapple(); return; } // 节点被删、隐藏或滚出屏幕
    const anchorX = rect.left + rect.width * g.anchorRatio;
    const anchorY = rect.bottom - 2;
    if (g.rope) {
      g.rope.style.left = `${anchorX}px`;
      g.rope.style.top = `${anchorY}px`;
    }
    // 队伍在 perch 阶段继续巡游：宠物的 flex 槽位随容器移动，用容器位移修正基准点
    const originNowX = g.originX + (show.x - g.startShowX);
    g.t += dt;
    if (g.phase === 'throw') {
      const k = Math.min(1, g.t / .16);
      g.rope.style.height = `${g.length}px`;
      g.rope.style.transform = `rotate(${g.theta0}rad) scaleY(${k})`;
      if (k >= 1) { g.phase = 'swing'; g.t = 0; }
      return;
    }
    if (g.phase === 'swing') {
      const theta = g.theta0 * Math.cos((g.t / 1.05) * Math.PI * 2) * Math.exp(-1.15 * g.t);
      const posX = anchorX + g.length * Math.sin(theta);
      const posY = anchorY + g.length * Math.cos(theta);
      g.pet.style.transform = `translate(${posX - originNowX}px, ${posY - g.originY}px) rotate(${-theta * .5}rad)`;
      g.rope.style.transform = `rotate(${theta}rad)`;
      if (g.t >= 1.25) {
        g.phase = 'climb';
        g.t = 0;
        g.climbFrom = { x: posX, y: posY };
      }
      return;
    }
    if (g.phase === 'climb') {
      const p = Math.min(1, g.t / .5);
      const ease = p * p * (3 - 2 * p);
      const petRect = g.pet.getBoundingClientRect();
      const targetX = rect.left + rect.width * .5;
      const targetY = rect.top - petRect.height + 4; // 趴在窗口顶沿，脚搭在边框上
      const posX = g.climbFrom.x + (targetX - g.climbFrom.x) * ease;
      const posY = g.climbFrom.y + (targetY - g.climbFrom.y) * ease;
      g.pet.style.transform = `translate(${posX - originNowX}px, ${posY - g.originY}px)`;
      const remaining = Math.max(6, Math.hypot(posX - anchorX, posY - anchorY) * (1 - ease * .9));
      g.rope.style.height = `${remaining}px`;
      g.rope.style.transform = `rotate(${Math.atan2(posX - anchorX, posY - anchorY)}rad)`;
      g.rope.style.opacity = String(1 - ease);
      if (p >= 1) {
        g.phase = 'perch';
        g.perchUntil = performance.now() + 14_000; // 兜底：一个来回迟迟不来也会自己下来
        g.passedTurn = false;
        g.rope.remove();
        g.rope = null;
        g.pet.classList.add('is-perching');
        show.state = 'walk'; // 队伍继续巡游，趴着的这只由 grapple 子状态单独照看
      }
      return;
    }
    if (g.phase === 'perch') {
      // 每帧贴住节点顶沿；画布缩放时宠物跟着节点同比缩放（zoom 相对表演开始时的比例）
      const zoomNow = state.view?.zoom || g.zoomAtStart;
      const scale = Math.min(2.2, Math.max(.5, zoomNow / g.zoomAtStart));
      const baseH = 31 * scale;
      g.pet.style.transform = `translate(${rect.left + rect.width * .5 - originNowX}px, ${rect.top - baseH + 4 * scale - g.originY}px) scale(${scale})`;
      // 跳下条件：队伍翻过一次面（一个来回）后再次经过下方，或超时兜底
      const slotNearBelow = Math.abs(originNowX - (rect.left + rect.width * .5)) < 60;
      if ((g.passedTurn && slotNearBelow) || performance.now() >= g.perchUntil) {
        g.phase = 'dismount';
        g.t = 0;
        g.pet.classList.remove('is-perching');
        g.pet.style.setProperty('--face', String(show.dir)); // 落地面向与队伍一致
        // 下落过程缓慢缩回原本大小；translate(0,0) 天然落回队伍当前位置（容器 transform 作用于全体）
        g.pet.style.transition = 'transform 460ms cubic-bezier(.4, .05, .55, 1.2)';
        g.pet.style.transform = 'translate(0, 0) scale(1)';
      }
      return;
    }
    if (g.t >= .5) cleanupGrapple();
  }
  function tick(now) {
    const dt = Math.min(50, now - show.last) / 1000;
    show.last = now;
    // 速度渐变：settling/rest 与钩爪前段减速滑行，walk 逐渐提速
    const wantMove = show.state === 'walk';
    show.speedFactor = Math.min(1, Math.max(0, show.speedFactor + (wantMove ? dt / .5 : -dt / .6)));
    // 位移只在 walk 状态发生：翻身/休息期间原地进行，位置不会被残余速度推出边界
    if (show.state === 'walk' && show.speedFactor > 0) {
      show.x += show.dir * show.speed * show.speedFactor * dt;
      const limit = maxX();
      if ((show.dir === 1 && show.x >= limit) || (show.dir === -1 && show.x <= 0)) {
        show.x = Math.min(limit, Math.max(0, show.x));
        flipAll();
      }
      container.style.transform = `translateX(${show.x}px)`;
    }
    if (show.state === 'walk') {
      show.lastWalkAt = now;
      if (Math.random() < dt * .05) startRest();
      else if (!show.grapple && Math.random() < dt * .045) fireGrapple();
    } else if ((show.state === 'settling' || show.state === 'rest') && now >= show.stateUntil) {
      show.state = 'rest';
      endRest();
    } else if ((show.state === 'turn' || show.state === 'rising') && now - (show.lastWalkAt || now) > 6000) {
      // 看门狗：翻身/起身流程若因任何原因 6 秒没走完，强制复位继续巡游（道具一并清场）
      pets.forEach((p) => { p.classList.remove('is-flipping', 'is-rising', 'is-sitting', 'is-settling'); delete p.dataset.flipDone; });
      container.querySelectorAll('.mascot-stool, .mascot-table').forEach((el) => el.remove());
      show.props = [];
      if (show.state === 'turn') show.dir *= -1;
      show.sitters = [];
      show.state = 'walk';
    }
    // 钩爪子状态机独立驱动（perch 阶段队伍已恢复行走）；任何一帧出错都收场而不冻结全队
    if (show.grapple) {
      try { stepGrapple(dt); } catch (error) { console.error('grapple recovered', error); cleanupGrapple(); }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  // 调试探针：控制台可查 __mascotShow.state / grapple?.phase，排查表演卡住时的现场
  window.__mascotShow = show;
})();

// ---- 小绿：常驻在知识库问答输入框顶沿的小宠物（造型致敬登录页撑伞小绿，独立实现不碰登录页）----
// 挂在 composer 的父级（overflow visible）：composer 自身 overflow:hidden 会把探出框沿的上半身裁掉
(function initComposerPet() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const composer = document.querySelector('.query-composer');
  const host = composer?.parentElement;
  if (!composer || !host) return;
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const pet = document.createElement('i');
  pet.className = 'composer-pet';
  pet.setAttribute('aria-hidden', 'true');
  pet.innerHTML = '<b></b><b></b><em></em><em></em>';
  host.appendChild(pet);
  let restRight = 72;
  function placePet() {
    pet.style.top = `${composer.offsetTop - 20}px`;
    pet.style.right = `${host.clientWidth - composer.offsetLeft - composer.offsetWidth + restRight}px`;
  }
  placePet();
  new ResizeObserver(placePet).observe(composer);
  // 偶尔沿框沿踱步换位置，偶尔垂头打个盹
  setInterval(() => {
    if (!composer.offsetParent) return; // 视图隐藏时不折腾
    if (Math.random() < .32) {
      pet.classList.add('is-dozing');
      setTimeout(() => pet.classList.remove('is-dozing'), 3600 + Math.random() * 2600);
    } else {
      restRight = 40 + Math.random() * Math.max(80, composer.clientWidth * .55);
      placePet();
      pet.classList.add('is-stepping');
      setTimeout(() => pet.classList.remove('is-stepping'), 720);
    }
  }, 9000 + Math.random() * 6000);
})();
setWorkspace(window.location.hash === '#knowledge' ? 'knowledge' : 'workflow', false);
updateLoginDestination();
installUmbrellaPoleResizeTracking();
window.addEventListener('resize', () => {
  if (els.loginScreen.classList.contains('is-idle-day')) {
    window.requestAnimationFrame(updateUmbrellaPole);
  }
});
const existingProfile = JSON.parse(localStorage.getItem('flowdesk-profile') || sessionStorage.getItem('flowdesk-profile') || 'null');
if (existingProfile?.email) els.profileButton.textContent = (existingProfile.name || existingProfile.email).slice(0, 1).toUpperCase(); else setTimeout(showLoginScreen, 120);
