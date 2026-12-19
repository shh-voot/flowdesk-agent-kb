# FlowDesk

> 项目状态文档  
> 最后更新：2026-11-15  
> 当前阶段：本地可运行原型。核心工作流、**工作流执行引擎（AI 管道）**、多知识库、向量检索和交互动效已经接通。

FlowDesk 是一个将“模块化工作流画布”和“个人向量知识库”整合在同一套界面中的本地系统。它使用 Node.js 提供页面与 API，使用 MySQL 保存检索元数据，并把实际 Float32 向量保存在本地文件中。画布上画出的流程图可以真实执行：每个节点由语言模型按节点职责自动产出内容，判断节点自动判定“是 / 否”走分支，回流环路带三重保护。

## 当前状态概览

| 模块 | 状态 | 当前能力 |
| --- | --- | --- |
| 登录入口 | 已完成 | 浅色 / 深色独立主题、毛玻璃面板、卡通角色跟随与伸缩动画 |
| 登录闲置动画 | 已完成 | 12 秒无操作后，浅色出现撑大伞角色；深色角色睡觉并显示 Zzz |
| 工作区导航 | 已完成 | 可在工作流、知识库之间切换，结构支持继续增加个人中心等模块 |
| 工作流画布 | 已完成 | 添加、拖动（无边界，可负坐标）、连线、缩放、平移、删除模块，并可保存多个独立工作流 |
| **工作流执行** | **已完成（P0）** | **点“运行”后节点由语言模型逐个自动执行，SSE 实时推进度，节点亮蓝圈呼吸 → 绿勾 / 红叉，未走分支置灰，运行中画布只读，可随时停止** |
| 条件判断 | 已完成 | “是 / 否”两个独立分支出口；执行时由模型以 JSON 强制输出自动判定 |
| 环路保护 | 已完成 | 单节点 3 轮上限 + 单次运行 120 步预算 + 5 分钟墙钟 + 保存期静态校验（环上必须有判断节点） |
| 运行历史 | 已完成 | `data/runs/` 原子持久化，保留最近 50 条 / 7 天，超 8KB 输出外置文件 |
| 连线风格 | 已完成 | 工具栏四选：圆滑弧线 / 直角折线 / 直连线段 / 经典绕行，随工作流保存，全线带方向箭头 |
| 框选多选 | 已完成 | 空白拖出选框、整组拖动、Delete 删组、Esc 清除，全部可撤销 |
| 节点尺寸 | 已完成 | 右下角手柄拖动调整（180–420 × 110–380），随工作流保存，连线锚点自动跟随 |
| 自动布局 | 已完成 | 工具栏「单列 / 阶梯」一键重排（拓扑分层，是左否右，可撤销） |
| 巡游宠物 | 已完成 | 跳跃翻身转向、掏凳坐下、茶会、钩爪勾任务窗口趴顶休息再跳下归队 |
| 小绿 | 已完成 | 常驻知识库问答框顶沿：呼吸、眨眼、踱步、打盹 |
| 工作流管理 | 已完成 | 新建、重命名、切换、删除、服务端保存和本机回退；服务端写入带写锁 + 原子写 |
| 试卷命题模板 | 已完成 | 15 个节点、审批签字、是 / 否判断和异常处理回流；阶梯交错布局 |
| 工作流外观 | 已完成 | 马卡龙纸签、玻璃标签、浅色 / 深色主题和自定义强调色；关闭系统透明效果时降级为不透明分层且保留马卡龙配色 |
| 多知识库 | 已完成 | 可创建和切换多个相互隔离的知识库 |
| 文件上传 | 已完成 | 支持一次选择多个 PDF、DOCX、TXT、MD、CSV、JSON 文件；单文件最大 15 MB，失败文件不阻断同批上传 |
| 向量化 | 已完成 | 支持三种嵌入模型，向量存为本地 `.f32` 文件 |
| 检索问答 | 已完成 | 按索引模型分组召回、重排、Top-K、最低相关度、来源引用和语言模型回答 |
| 向量关系图 | 已完成 | 节点拖动、画布平移缩放、关联线高亮和节点详情检查器 |
| 全局角色 | 已完成 | 主界面底部角色在中央工作区巡游，窄屏自动隐藏 |
| 用户系统 | 尚未实现 | 当前为本机单用户空间，登录页不连接正式账号服务 |

## 工作流执行引擎

画布上的流程图无需任何改造即可执行：节点没有执行配置时，引擎用节点标题 + 描述自动合成模型职责；`kind: "decision"` 节点自动成为判定器。

- 执行语义：token 传递式调度。上游输出作为下游输入；判断节点由模型输出 `{"pass": true|false, "reason": "..."}`（temperature 0，强制 JSON），`pass` 决定走“是”或“否”出口；解析失败重试一次，仍失败则整条运行置为失败，**绝不猜分支**。
- 环路：否分支回流形成的环受三重保护（见上表）。不含判断节点的环在启动前被静态校验拒绝。
- 变量引用：节点可选配置 `exec.params.prompt`，支持 `{{ input.text }}`、`{{ node.<instanceId>.text }}`、`{{ run.input }}`。
- 运行快照：每次运行冻结当时的图（`graph`），边跑边改画布不影响本次运行。
- 实时进度：SSE（`/api/runs/:id/events`），断线自动重连并按 `Last-Event-ID` 补发；前端按 `seq` 去重。
- 安全边界：模型 API Key 只存在于后端 `model-client.js`，前端与浏览器存储永不接触。

执行 API：

| 方法 | 地址 | 说明 |
| --- | --- | --- |
| POST | `/api/runs` | 启动运行，body `{workflowId, input?}` |
| GET | `/api/runs` | 运行历史列表 |
| GET | `/api/runs/:id` | 单次运行全量快照（含 nodeRuns 与事件） |
| GET | `/api/runs/:id/events` | SSE 实时事件流 |
| POST | `/api/runs/:id/cancel` | 停止运行 |
| GET | `/api/runs/:id/payloads/:file` | 下载超长节点输出 |

命令行验证（不起页面直接跑引擎）：

```powershell
node scripts/run-workflow.js --input "启动输入文本"
```

## 已保留的数据

当前存在 2 个知识库：

- “我的知识库”，ID 为 `default`
- “乳腺癌”，当前为空库

截至本次状态记录：

- 默认知识库文档：26 个
- 默认知识库文本片段：2538 个
- 向量网络预览上限：250 个节点
- 旧资料已自动迁移到默认知识库
- 工作流画布数据备份：`data/workflows.backup-before-exec-engine.json`

实际数据采用混合存储：

```text
MySQL
├─ kb_collections    知识库信息
├─ kb_documents      文档元数据
└─ kb_chunks         文本片段、模型和向量文件定位

data/vectors/
└─ *.f32             实际 Float32 向量

data/runs/
├─ index.json        运行索引
└─ run-*.json        单次运行全量记录
```

不要把完整向量数组写入 MySQL。MySQL 只负责过滤、索引和定位，实际向量继续保存在 `data/vectors/*.f32`。

## 技术结构

```text
浏览器
├─ index.html        页面结构
├─ style.css         主题、玻璃材质和交互动效
└─ app.js            工作流、知识库、前端状态与 SSE 运行订阅
        │
        ▼
server.js            静态服务、文件解析、知识库 API、运行 API（薄路由）
        │
        ├─ workflow-engine.js   执行调度、变量池、判定、环路保护
        ├─ run-store.js         data/runs 原子持久化与留存清理
        ├─ run-bus.js           SSE 事件总线与断线补发
        ├─ model-client.js      模型 API 唯一入口（Key 只在此文件）
        │
        └─ knowledge-store.js
               ├─ MySQL 元数据
               └─ 本地 Float32 向量文件
```

### 主要依赖

- Node.js 18 或更高版本
- MySQL
- `mysql2`
- `pdf-parse`
- `mammoth`

前端没有构建步骤，页面由原生 HTML、CSS 和 JavaScript 实现。

## 启动方式

### 1. 安装依赖

```powershell
npm.cmd install
```

### 2. 准备 MySQL

默认配置如下：

```text
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3308
MYSQL_USER=root
MYSQL_PASSWORD=mysql
MYSQL_DATABASE=flowdesk
```

可通过环境变量覆盖默认配置。

### 3. 配置模型 API

后端会自动读取项目根目录的 `.env.local`。该文件已被 `.gitignore` 忽略，不会进入前端静态资源，也不应提交到版本控制：

```dotenv
ZHONGZHUAN_BASE_URL=https://api.zhongzhuan.vip
ZHONGZHUAN_API_KEY=你的_API_Key
EMBEDDING_BASE_URL=https://api.relayrouter.app/v1
EMBEDDING_API_KEY=你的_Embedding_API_Key
EMBEDDING_MODEL=gemini-embedding-2-preview
RERANK_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
RERANK_API_KEY=你的_Rerank_API_Key
RERANK_MODEL=qwen3.7-text-rerank
LANGUAGE_MODEL=gpt-5.4-nano
```

将旧索引迁移到默认嵌入模型前，可先检查待处理数量，再运行重建。MySQL 模式下每份文档独立提交，旧 `.f32` 文件会保留；中断后重跑会跳过已完成文档。

```powershell
node scripts/reindex-knowledge-base.js --dry-run
node scripts/reindex-knowledge-base.js
```

从 Zotero storage 和“论文”会话的本地文献目录导入压缩感知资料时，可先预览筛选结果，再执行导入：

```powershell
node scripts/import-compressive-sensing-literature.js
node scripts/import-compressive-sensing-literature.js --execute
```

脚本默认匹配名为“压缩感知”的知识库（当前实际名称为“压缩感知论文”），跳过中文翻译 / 中英对照、重复版本和明显无关文献；大 PDF 会先提取文本，导入报告保存到 `.local/literature-import-report.json`。

系统环境变量的优先级高于 `.env.local`，因此也可以在启动前临时覆盖：

```powershell
$env:ZHONGZHUAN_API_KEY = "你的 API Key"
$env:ZHONGZHUAN_BASE_URL = "https://api.zhongzhuan.vip"
```

静态文件路由会拒绝访问隐藏文件、`.local`、`data` 和 `node_modules`；访问 `/.env.local` 返回 404。

### 4. 启动服务

双击项目根目录的 `start-knowledge-base.cmd` 可启动本地服务并自动打开知识库页面；如果服务已经运行，它只会打开页面，不会再启动第二个服务窗口。

也可以使用 PowerShell 启动：

```powershell
.\start.ps1
```

也可以直接运行：

```powershell
npm.cmd start
```

默认地址：

- 首页：<http://127.0.0.1:4176/>
- 工作流：<http://127.0.0.1:4176/#workflow>
- 知识库：<http://127.0.0.1:4176/#knowledge>
- 健康检查：<http://127.0.0.1:4176/api/health>

> 服务是本地进程，关闭终端、Node 进程或电脑后需要重新启动。

## 支持的模型

### 嵌入模型

- `text-embedding-3-small`
- `text-embedding-3-large`
- `gemini-embedding-2-preview`

### 重排模型

- `qwen3.7-text-rerank`

### 语言模型

- `gpt-5.4-nano`
- `qwen3.7-plus`

## 多知识库逻辑

不同知识库的文档、向量、关系图和问答上下文彼此隔离。

前端当前选择保存在：

```text
localStorage.flowdesk-active-kb
```

主要 API：

| 方法 | 地址 | 说明 |
| --- | --- | --- |
| GET | `/api/kb/collections` | 获取知识库列表 |
| POST | `/api/kb/collections` | 创建知识库 |
| DELETE | `/api/kb/collections/:id` | 删除空知识库；默认库不可删除 |
| GET | `/api/kb/status?knowledgeBaseId=...` | 获取指定知识库状态 |
| POST | `/api/kb/documents` | 上传并向量化文件 |
| POST | `/api/kb/documents/batch` | 批量上传并向量化文件，返回逐文件结果 |
| DELETE | `/api/kb/documents/:id?knowledgeBaseId=...` | 删除指定知识库中的文档 |
| GET | `/api/kb/map?knowledgeBaseId=...` | 获取指定知识库的关系图 |
| POST | `/api/kb/query` | 在指定知识库中检索并回答 |

## 本地 Agent 接口

服务仅绑定 `127.0.0.1`。本机上的 Codex 或其他 Agent 可调用以下 JSON 接口；上游模型密钥保留在 `.env.local`，不需要也不应传给 Agent。

| 方法 | 地址 | Body | 说明 |
| --- | --- | --- | --- |
| POST | `/api/agent/search` | `{ "query": "...", "knowledgeBaseId": "default", "topK": 5 }` | 返回检索片段、文档名、片段编号、向量分数和重排分数 |
| POST | `/api/agent/documents` | `{ "name": "note.md", "content": "...", "knowledgeBaseId": "default" }` | 将纯文本切块、嵌入并写入指定知识库 |
| POST | `/api/agent/documents/batch` | `{ "files": [{ "name": "a.md", "content": "...", "encoding": "text" }], "knowledgeBaseId": "default" }` | 批量写入指定知识库，返回每个文件的成功或失败原因 |

网页端支持一次选择或拖入多个文件。上传会自动分批控制请求体大小，单个文件失败不会中断其他文件；批量接口最多接受 20 个文件，单个文件仍限制 15MB。网页端使用 `/api/kb/documents/batch`，Agent 可使用 `/api/agent/documents/batch`。

Agent 应先调用 `GET /api/kb/collections` 读取各库的 `id` 和 `name`，再按用户指定的库传入对应 `knowledgeBaseId`；检索结果仅来自该库。使用本机 Skill 时可先运行 `node kb-agent.mjs collections`，然后在 `search`、`add` 或 `status` 命令中传 `--knowledge-base <id>`。省略时为兼容旧调用会使用 `default`，不会自动跨库混合检索。

搜索时省略 `embeddingModel` 会自动兼容库内不同模型的索引。新文档默认用 `gemini-embedding-2-preview`；旧 `text-embedding-3-small` 向量仍用原模型服务生成查询向量。候选片段随后由 `qwen3.7-text-rerank` 重排。Codex 的 `personal-knowledge-base` Skill 使用 `scripts/kb-agent.mjs` 调用这些接口。

## 界面与交互状态

### 登录页

- 登录主题与工作台主题相互独立。
- 浅色主题使用低对比太阳光晕，不显示深色星网。
- 深色主题显示星点网络，角色会戴上睡眠帽。
- 12 秒无鼠标、键盘或表单操作后：
  - 浅色：新角色进入并撑起覆盖四个角色的大伞，伞杆会随分辨率实时连接握把和伞心；
  - 深色：角色闭眼呼吸，并显示 `Zzz`。
- 鼠标或键盘再次活动后，闲置动画退出并重新计时。
- 登录页不提供关闭或跳过按钮，必须通过提交入口进入工作区。
- 浅色主题使用浅色玻璃主按钮；深色主题才使用深绿色主按钮。

### 工作流

- 节点由马卡龙标题和白色 / 半透明正文组成。
- 节点材质支持“马卡龙纸签”和“玻璃标签”切换；关闭系统透明效果时自动降级为不透明分层，仍保留节点配色。
- 画布工具栏提供常驻的“纸签 / 玻璃”与“弧线 / 折线 / 直线”快速切换。
- 条件判断节点具有“是”和“否”两个出口，端口内嵌在分支行内，随内容流动不错位。
- “否”分支使用红色，处理后的返工回路线使用橙色虚线；回流线自动寻找节点间空隙横穿，不压卡片；全部连线带方向箭头。
- 画布无边界：节点可拖至任意坐标（含负坐标），连线不会被裁剪；网格随缩放平移对齐。
- 用户可以调整主题、强调色、画布颜色和网格。
- 顶部工作流选择器支持新建、切换、重命名和删除多个独立工作流。
- 每个工作流分别保存节点、连线、画布视图、主题和连线风格，不会互相覆盖。
- 内置“试卷命题与审批”模板：阶梯交错布局，问题分支处理完成后会回到印刷质量检查节点。
- 点击顶部“运行”按钮真实执行当前工作流；运行中画布只读、按钮变为停止；节点实时显示运行 / 成功 / 失败 / 跳过状态与判定结果角标。

工作流数据保存在 `data/workflows.json`（写锁 + 临时文件原子写）。运行数据保存在 `data/runs/`。

主要 API：

| 方法 | 地址 | 说明 |
| --- | --- | --- |
| GET | `/api/workflows` | 获取工作流列表与当前工作流（nodes/edges 为计数） |
| POST | `/api/workflows` | 创建工作流 |
| GET | `/api/workflows/:id` | 读取指定工作流（完整数组） |
| PUT | `/api/workflows/:id` | 保存指定工作流；缺少 nodes/edges 数组会被拒绝 |
| DELETE | `/api/workflows/:id` | 删除工作流，至少保留一个 |
| POST | `/api/workflows/:id/activate` | 切换当前工作流 |

> 旧的 `/api/workflow`（单数）兼容路由已在 2026-07-26 移除，前端已无调用方。

### 向量网络

- 拖动节点会固定节点位置。
- canvas 尺寸变化会自动补绘；连续拖动、详情栏展开和减少动画模式下不会因位图清空而停留白屏。
- 拖动空白区域可平移，滚轮可缩放。
- 点击节点后，详情检查器停靠在右侧，不覆盖向量网络。
- 在 1050px 及以下宽度，详情检查器改为右下或底部卡片，不再压缩画布。
- 详情显示片段正文、来源文档、片段编号、嵌入模型、关联数量和向量标识。

## 已完成验证（2026-07-26）

- `node --check`：`app.js`、`server.js`、`knowledge-store.js`、`model-client.js`、`workflow-engine.js`、`run-store.js`、`run-bus.js` 全部通过
- 执行引擎 CLI 首跑通过验收：15 节点，判定节点两轮“否”走回流、第三轮“是”走签字发卷，100 秒 / 20 步
- HTTP 端到端：`POST /api/runs` 启动、SSE 事件流连通、14 步 success、未走分支正确置灰
- 后端加固实测：`GET /%ZZ` 与 `POST /api/run`（空 body）均返回 4xx 且进程存活（修复前两者都会打死进程）
- 中文请求体（多字节切割场景）保存往返无损
- `data/workflows.json` 并发写有写锁；读失败不再用旧 4 节点快照静默重建
- 多工作流 API：创建、列表、读取、保存、激活、删除均通过
- 连线：15/15 带方向箭头；锚点与端口偏差 0–1.3px；对比度浅色 3.69–4.41:1、深色 4.05+
- 三种连线风格切换、撤销、按钮高亮同步正常
- 节点可拖至负坐标且连线不裁剪；网格 20px×zoom 对齐
- 知识库回归：默认库 26 文档 / 2538 片段、`configured=true`、`storage=mysql+vector-files`
- 浏览器控制台 0 错误

## 当前限制

1. 当前登录是本地入口，不是正式身份认证。
2. 所有知识库仍属于同一个本地用户，数据库尚未加入 `owner_id`。
3. 知识库目前支持创建和切换，但还没有重命名、归档和非空库安全删除流程。
4. 移动端会隐藏左侧知识来源面板，后续适合改成抽屉。
5. 服务依赖本机 MySQL 和模型 API；任一服务不可用时，上传、检索、问答或工作流执行会受影响。
6. 执行引擎为 P0 最小版：尚无节点级重试、错误分支、从任意节点重跑、运行历史界面、节点参数面板（`exec` 配置目前只能改 JSON）。
7. SSE 受浏览器每域 6 连接上限约束，多标签同时观看多条运行会耗尽连接（单标签使用无影响）。
8. 当前没有自动化端到端测试，交互主要通过语法检查、API 验证和真实浏览器回归测试。

## 进行中的优化批次（2026-07-26 排期，按序执行）

> 依据：两轮多 Agent 深度调研（子系统地图 + 竞品调研 + 四份代码审计）的汇总结论。

| 批次 | 内容 | 动机 | 状态 |
| --- | --- | --- | --- |
| 1 | **消除 `/api/kb/map` 的 O(n²) 同步阻塞**：相似度矩阵改上三角缓存（计算减半）+ 每 8 行让出事件循环；`/api/kb/query` 补 `limit: 4000`；向量缓存加 LRU（24 文件上限） | 工作流跑着时打开知识库图谱，SSE 进度推送会整体冻结 | **已完成**（map 计算期间 health 响应 2ms，修复前几百 ms 排队） |
| 2 | **渲染路径优化**：拖拽只写被拖节点定位不重建整层；缩放走 `applyZoomOnly()` 不再全量 `render()`；SSE 运行事件 `applyRunStateToDom()` 增量更新 | 每帧全量 `innerHTML` 重建会打断运行态呼吸动画与拖动流畅度 | **已完成**（拖拽 6 帧探针验证 DOM 未重建） |
| 3 | **冗余代码清理**：审计 A 组约 -187 行直接删 + B 组约 -170 行需确认 + CSS 令牌化（内描边 ::before ×7、发丝线 ×6、胶囊控件两套 → 自定义属性）+ 知识库 hybrid/JSON 双路径抽同接口 store + **新增死代码**（`/api/run` 静态检查路由已无前端调用方、`run-overlay` 对话框及其监听、磁盘旧 `data/workflow.json`） | 消灭重复实现漂移（已发现 hybrid 路径丢 `storageName` 字段） | 待开始 |
| 4 | **引擎单元测试**：Node 内置 `node --test`，覆盖环检测、变量替换、判定解析失败、迭代上限等纯函数路径 | 项目当前零测试；引擎不调模型即可测，成本最低的回归网 | 待开始 |

明确**不做**的：不迁框架（React/Vue）、不上构建工具、运行数据不进 MySQL、暂不拆分 `app.js`。

### 批次外已完成的增量（2026-07-26 下午）

- **画布**：框选多选 + 整组拖动（Delete 删组 / Esc 清除）；节点右下角手柄自由调整大小（180–420 × 110–380，随工作流保存，连线锚点自动跟随）；「单列 / 阶梯」一键重排布局；连线第四风格「经典」（改版前原始右侧绕行）。
- **修复**：向量图拖动白屏根修（详情栏过渡期间 ResizeObserver 清空位图晚于主循环绘制 → 改为尺寸变化同帧同步补绘 + 0 尺寸保护）。
- **宠物剧场**：巡游宠物 JS 状态机 —— 到边缘逐只跳跃翻身；坐下休息三段式（减速滑行 → 掏小木凳错峰落座 → 起身抖擞收凳），全员落座约三成概率升级为**茶会**（小桌 + 茶壶茶杯）；**钩爪**勾住画布真实任务窗口 → 衰减单摆 → 顺绳攀爬 → 趴窗口顶沿休息（眨眼、跟随画布平移缩放、按 zoom 同比缩放）→ 队伍翻面后再次经过其下方时纵身跳下、下落中缓慢缩回原尺寸（14s 超时兜底）；单只表演异常自动收场不冻结全队；`prefers-reduced-motion` 全部不启动。
- **小绿**：知识库问答输入框顶沿常驻小宠物（致敬登录页撑伞小绿的独立实现，未动登录页），呼吸/眨眼/沿框沿踱步/垂头打盹；挂载在 overflow visible 的父层避免被输入框圆角裁剪。

## 后续候选（本轮批次之外）

- 节点属性面板增加执行配置（`exec.params.prompt` / 模型选择 / 判定条件），替代手改 JSON。
- 节点级重试 + 指数退避；节点详情抽屉（输入 / 输出 / 耗时 / token / 错误）。
- 运行历史列表界面与从任意节点重跑。
- 知识检索节点：把已有向量库变成可编排节点（复用 `/api/kb/query`）。
- 向量网络聚类布局：多簇 + 簇间关联，像人物关系网（已在任务清单）。
- 建立正式用户表，为知识库增加 `owner_id`。
- 增加知识库重命名、归档、导出与安全删除。
- 增加向量索引加速；数据量继续增长后可引入 HNSW 或专门的本地向量索引。
- 增加 API 和前端端到端测试。

## 项目文件索引

| 文件 | 用途 |
| --- | --- |
| `README.md` | 当前项目状态、启动方式和功能说明 |
| `协同-codex.md` | Codex 修改边界、验证记录和 Agent 交接 |
| `协同-claude.md` | Claude 的独立协作记录 |
| `GROK_FRONTEND_README.md` | 交给 Grok 的前端设计说明 |
| `GROK_VECTOR_GRAPH_FRONTEND_HANDOFF.md` | 向量关系图前端交付说明 |
| `index.html` | 页面结构 |
| `style.css` | 主题、布局和动效 |
| `app.js` | 前端状态与交互、SSE 运行订阅 |
| `server.js` | HTTP 服务、知识库 API、运行 API 薄路由 |
| `workflow-engine.js` | 工作流执行调度与环路保护 |
| `run-store.js` | 运行数据原子持久化 |
| `run-bus.js` | SSE 事件总线 |
| `model-client.js` | 模型 API 唯一入口（API Key 只在此文件） |
| `knowledge-store.js` | MySQL 元数据与向量文件访问 |
| `scripts/run-workflow.js` | 命令行执行工作流（引擎验证） |
| `scripts/migrate-knowledge-to-mysql.js` | 旧知识库迁移脚本 |
| `scripts/reindex-knowledge-base.js` | 将已有文档向量迁移到当前默认嵌入模型 |

## Agent 协作说明

其他 Agent 接手前应先阅读：

1. `README.md`
2. `协同-codex.md`
3. `协同-claude.md`

重点约束：

- 不要把完整向量搬入 MySQL。
- 不要把模型 API Key 引入 `model-client.js` 以外的任何文件，更不能进前端。
- 不要恢复第二套登录主题开关。
- 不要让工作台主题覆盖登录页的独立主题。
- 不要把向量详情恢复为遮挡节点的浮层。
- 不要绕过 `data/workflows.json` 的写锁直接写盘；运行数据只写 `data/runs/`。
- 修改后必须检查浅色、深色、工作流、知识库和窄屏。
