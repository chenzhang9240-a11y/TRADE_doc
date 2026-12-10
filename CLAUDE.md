# TRADE_doc — CLAUDE.md

**动手改代码前先读本文件。** 这里只放三样东西：硬约束、关键坐标、命令。详细的架构与功能实现已拆到 [`docs/guide/`](docs/guide/)，**按需查阅，不要一次全读**。

项目一句话：免费开源的外贸单证工具，**纯静态**（原生 HTML/CSS/JS，无构建、无框架、无后端），22 个页面（19 个单证/工具页 + 首页 + 订单页 + 数据管理页），数据全部在浏览器 `localStorage`，不上传服务器。

---

## 一、硬约束

改动前逐条对照，每一条都是踩过坑之后写下来的。

| # | 约束 | 违反的后果 |
|---|---|---|
| 1 | **`common.js` / `common.css` / `excel-export.js` 是 19 页共用的**，改完必须跑全量测试 | 改一处坏一片，且只在某个页面才暴露 |
| 2 | **合计一律由明细现算**，禁止 `d.totalXxx \|\| 实时值` 这种"覆盖值优先" | 用户改明细合计不动，导出带错金额 |
| 3 | **PDF 左右留白靠 `.print-doc{padding:0 13mm}`，上下靠 `@page`** | 系统虚拟打印机（Microsoft Print to PDF）忽略 `@page` 的 margin，左右会顶到纸边 |
| 4 | **`doExportPdf` 必须先 `switchTab('preview')` 再取 `#preview-content`，且传 `outerHTML`** | 拿到游离的旧节点 → 导出空白；传 `innerHTML` → 打印窗口整页无样式 |
| 5 | **移动端媒体查询只能写在 `common.css` 末尾那一个 `@media (max-width:640px)` 块里** | 页面自己写会把移动端适配撕成碎片 |
| 6 | **`renderTopBar()` 必须幂等**（同时查 `.top-bar` 和 `.global-nav`，并删多余节点） | 每调一次 `renderAll()` 就多插一条顶栏 |
| 7 | **`.save-chip` 的样式必须在 CSS 里**，不能用 `style.cssText` 内联 | 内联优先级高于媒体查询，移动端改不动 |
| 8 | **英文模式下界面外壳零中文**；只允许 `EN/中文`、`中文/English`、`Switch to 中文` 三个白名单 | `tests/i18n.spec.js` 直接红 |
| 9 | **内置模板（`builtIn:true`）只读**；`migrateTmplData` 只补缺失键、不覆盖已有值 | 用户以为保存成功，刷新回滚 |
| 10 | **模板配置弹窗的搜索/折叠只改 class，不重绘 DOM** | `tmplSaveFromModal` 读 DOM，重绘把用户勾选丢了 |
| 11 | **Service Worker 只在非 localhost 注册**，且 localhost 不带 `?sw=1` 时**主动反注册残留 SW**；改站点内容必须把 `sw.js` 的 `VERSION` 加一 | 一次 `?sw=1` 离线实验会把开发机长期钉在旧缓存上（现象：页面有新按钮，点了却说模块没加载）；线上用户看到旧页面 |
| 12 | **订单数据用独立 key `orders_v1`，绝不写 `doc_data_<dt>`** | 污染各页面存档，删除订单也会带走单据数据 |
| 13 | **`getDocRef` 全站只能有一份**（历史上有过两份，后者覆盖前者） | 形式发票/报价单/成本估算的导出文件名丢单号 |
| 14 | **改任何字段必须更新字段契约基线**：`node tests/_update-schema-baseline.js`，并 `git diff` 确认变化就是你想改的 | 基线红是提醒不是噪音；绕过它等于拆掉安全网 |
| 15 | **单据是两级链**：订单只直接开一级（形式发票/商业发票/装箱单/详细装箱单），提单/原产地证/保险单/报关单是二级，从「当前发票 + 装箱单」派生（`DOC_CHAIN` / `DOC_TO_DOC`） | 二级单据的 `invoiceNo` 只能来自发票；按订单填，原产地证和报关单**一个字段都填不出来** |
| 16 | **「生成 = 快照」**：不写自动同步。一级单据可「回写订单」（空值不写、明细行数不一致不写）；二级单据**不许回写订单**，只能「重新从底稿取数」（只覆盖商业字段、覆盖前列出会变几个值） | 自动化会用没填完的单据清空主数据，或把两套数据搞乱 |
| 17 | **14 个单证页的「表单」由 `doc-engine.js` + `schema-*.js` 渲染，且这是唯一实现（E3 已删除旧 `renderForm`，没有 `?legacy=1` 回退）**：改字段只改 schema/引擎；表单结构由 `tests/_fixtures/engine-structure.json` 锁定（改结构要跑 `node tests/_update-engine-structure.js` 并 review diff）。成本估算（多级成本表 + 计算列 + 小计行）仍是手写，见 `docs/guide/02-features-core.md` | 改字段却只改页面/预览，表单与导出对不上；跨页复制旧实现会把已删除的代码又带回来 |
| 18 | **「一键生成整套」默认跳过已有单据**：覆盖必须由人显式点「重新生成（覆盖）」并二次确认；二级单据必须在 CI/PL 落盘之后再生成（读的是**本次**写入的底稿）；一级单据的发票号为空时用订单号兜底（PL/CPL 本来就这么映射） | 静默覆盖会直接抹掉用户手改过的单据；先开二级会读到上一次的旧底稿，或整批号码为空 |
| 19 | **删除单据数据必须成组**：`doc_data_<dt>` + `doc_meta_<dt>` 一起删；历史快照默认保留，只有显式选「数据 + 历史」才删 `doc_snapshots_<dt>`；订单 / 模板 / 汇率缓存 / 设置**永不随单据删除**；恢复快照只覆盖当前数据、不删快照 | 残留 meta 让首页统计和「最后保存」显示脏数据；误删订单/模板是不可逆的主数据丢失 |

---

## 二、关键坐标

| 要找什么 | 在哪 |
|---|---|
| 文档类型元数据（标题、文件、PDF 前缀） | `common.js` 顶部 `DOC_META` / `DOCUMENT_TYPES` / `DOC_CARDS` |
| 首页卡片、最近文档、统计口径 | `common.js` 的 `getDashboardStats()` / `getRecentDocuments()` / `getTimeAgo()` / `getDocRef()` |
| 渲染链（所有页面共用） | `common.js` 的 `renderAll()`：顶栏 → 标题 → 标签 → 表单 → 预览 → 历史 → 注入 |
| 模板系统（渲染/保存/迁移/导入导出） | `common.js` 的 `tmpl*` 一族，入口 `tmplRenderBar()` |
| 保存反馈 + 导出前体检 | `common.js` 的 `saveDocData()` / `notifySaved()` / `EXPORT_CHECKS` |
| PDF 打印文档生成 | `common.js` 的 `buildPrintDocument()` + `exportPdfVector()` |
| Excel 导出（19 个渲染器） | `excel-export.js` 的 `doExportExcel()` + `_renderXxx()` |
| 订单主数据 + 预填映射 | `orders.js`：`loadOrders` / `ORDER_FIELD_MAP` / `startOrderDoc`；消费端 `common.js` 的 `applyOrderPrefill()` |
| 离线缓存清单 | `sw.js` 的 `ASSETS` / `VERSION` |
| 字段契约基线 | `tests/_schema-baseline.json`（生成器 `tests/_update-schema-baseline.js`） |
| 统一引擎（**唯一实现**） | `doc-engine.js` + 14 份 schema；旧 `renderForm` 已删除；结构基线 `tests/_fixtures/engine-structure.json`（生成器 `tests/_update-engine-structure.js`）；预览金标准 `tests/_fixtures/` 下 14 份 |
| 数据管理（F2） | `storage.html` + `storage.js`；统计/删除/恢复 API 在 `common.js`：`getStorageReport` / `deleteDocStorage` / `restoreSnapshotToDoc` / `deleteAllDocStorage` / `deleteAllSnapshotStorage` / `purgePrefillStorage`；快照只读预览 `applySnapshotPreview()`（`?snapshot=<id>`）/ `injectSnapshotBanner()` / `restorePreviewSnapshot()` |

---

## 三、命令

```powershell
cd C:\Users\chenz\Documents\GitHub\TRADE_doc

# 本地起服务（纯静态，无构建）
python -m http.server 8000 --bind 127.0.0.1     # 打开 http://localhost:8000/index.html

# 语法检查（页面内联脚本没有构建期检查，改完先跑这个）
node --check common.js && node --check excel-export.js && node --check orders.js && node --check doc-engine.js && node --check storage.js

# 全量回归（237 例，约 360 秒；自动起 8123 端口的静态服务，不用手工开）
npm test

# 单组
npm run test:smoke / test:totals / test:export

# CI 等价：push main / 提 PR 时 GitHub Actions 跑同样的语法检查 + 全量回归

# 改过字段之后
node tests/_update-schema-baseline.js && git diff tests/_schema-baseline.json

# 改过表单结构（分区 / 明细列 / 合计）之后
node tests/_update-engine-structure.js && git diff tests/_fixtures/engine-structure.json
```

---

## 四、变更流程（必须遵守）

1. **分析根因** —— 定位到具体函数/数据流，不是"看起来像"
2. **给方案 + 评估风险** —— 影响哪些页面、回归面多大、怎么回退
3. **等确认再动手** —— 未经明确同意不改代码
4. **小步提交** —— 一项改动一个 commit，每步都能单独 `git revert`
5. **改完更新文档** —— 硬约束变了改本文件；细节变了改 `docs/guide/` 对应章节

**提交前自检**：`node --check` × 5 → `npm test` 全绿 → 涉及字段变化的已更新基线 → 涉及站点内容的已 bump `sw.js` 的 `VERSION`。

---

## 五、导航（`docs/guide/`）

| 章节 | 内容 | 什么时候看 |
|---|---|---|
| [01-architecture.md](docs/guide/01-architecture.md) | 文件结构、页面分类（模板页/独立页/简单页）、init 模式、renderAll 渲染链、HTML 骨架与关键 DOM、数据流、localStorage key、表单与预览渲染、autoCalc、Window 函数命名 | 第一次接触项目、要加页面、要理解某个渲染为什么这样写 |
| [02-features-core.md](docs/guide/02-features-core.md) | 合计规则、保存反馈与导出体检、移动端与 i18n、基础卫生（a11y / 首页统计）、离线可用（B5）、模板 v2（B6）、订单主数据（C1） | 改具体功能、复现某个阶段的需求 |
| [03-export-and-templates.md](docs/guide/03-export-and-templates.md) | PDF 两条路径与页边距、Excel 导出、备份恢复、首页工作台、AI 预填、模板数据模型与 `tmpl*` 函数表、语言与主题 | 动导出、动模板配置、动多语言 |
| [04-engineering.md](docs/guide/04-engineering.md) | 编码规范（`var`/`function`/`esc`）、开发工作流、测试现状（每个 spec 覆盖什么）、常见陷阱 | 写代码前对齐风格、加测试、排查"为什么这条测试这么写" |
| [05-decisions.md](docs/guide/05-decisions.md) | 决策记录（从 2026-06 到现在的每一次产品/技术取舍）+ 文档索引 | 想知道"为什么当初这么做"、避免推翻已有决策 |

---

## 六、最近几次决策

| 日期 | 决策 |
|---|---|
| 2026-12-10 | **预览标题行 logo**：CI / PI / CQ 的公司 logo 从「标题上方居中」（PI/CQ）和「标题下方右对齐」（CI）统一成**与单据名称同一行、贴内容左边缘**，标题仍保持页面水平居中。新增 `common.js` 的 `docTitleMarkup(cls, text, logo)`：无 logo 时输出与历史逐字符相同的 `<div class="cls">标题</div>`，三份预览金标准不重新生成；有 logo 时走 grid `minmax(0,1fr) auto minmax(0,1fr)`，logo 一律 `esc()`。≤640px 一行放不下，改成 logo 在上、标题居中。测试 228→237 例 |
| 2026-12-09 | **汇率换算一键调换**：单笔换算目标货币左侧加 ⇄，交换币种并把汇率取倒数（6 位小数）、清空 `rateUpdatedAt`/`rateSource`、不自动联网；金额不变，结果重算，同币种禁用。测试 226→228 例 |
| 2026-12-09 | **汇率换算多源回退**：原实现只依赖 `api.exchangerate-api.com/v4`，在国内网络或代理节点故障时完全取不到。改为三家并发（jsDelivr currency-api / open.er-api.com / exchangerate-api v4）、6 秒超时、成功即中止其余请求；全部失败依次回退缓存 → 内置参考汇率（2026-12-08 快照，明确标注非实时）→ 手动输入，提示里带代理排查建议。测试 222→226 例 |
| 2026-12-09 | **装箱单体积数值化 + 订单明细列序**：装箱单体积列表头统一「体积(CBM)」、类型改 number（历史 `2.5 CBM` 加载时清洗并落盘）；订单明细列序改为 品名/HS/数量/单位/单价/件数/净重/毛重/金额/唛头（唛头仍逐行）。基线/金标准已更新 |
| 2026-12-02 | **阶段 F2 · 数据管理**：新增 `storage.html` / `storage.js` + `common.js` 的存储统计/删除/恢复 API，把单据、历史快照、订单、模板、汇率缓存、一次性预填按分类列出来，可查看占用、删除、恢复、单张导出，并为快照加了**只读预览**（`?snapshot=<id>`：不写库、表单禁用、横幅一键恢复）。删除规则见硬约束 19：data + meta 成组删、历史默认保留、订单/模板/设置永不随单据删。容量按 UTF-16 字节估算、以 5MB 为参考，≥80% 首页与数据管理页警告；配额写失败给可见 toast。顺带修首页「本月导出」永远为 0（`addSnapshot` 补 `_createdAt`）。测试 208→222 例（数据管理 11 + 预览 3） |
| 2026-12-02 | **阶段 E3 · 旧 `renderForm` 退场（14 页）**：删掉 14 个页面里约 1200 行旧表单渲染，引擎成为表单唯一实现；`?legacy=1` / `?engine=0` 开关一并移除。等价测试换成**结构基线**：`tests/_fixtures/engine-structure.json` 锁定每页的字段名/setter/分区/明细列/行数/合计（含 SLI 海运+空运两份），生成器 `tests/_update-engine-structure.js`。预览金标准、字段契约基线、行为测试全部保留。删除时踩到一次坑：CI 的 `CURRENCY_WORDS`/`numToWords` 是 renderForm 与 renderPreview 之间的**顶层**代码，跟着旧渲染一起被删 → 预览报错；已恢复 |
| 2026-12-02 | **阶段 F1 · 单证包一键生成**：订单页「单据包」加四个动作（生成整套 / 覆盖重生成 / 整套 Excel / 整套 PDF）。默认跳过已有单据，覆盖必须二次确认；生成顺序固定为「4 张一级从订单 → 4 张二级从本次写入的 CI/PL」；一级单据发票号为空用订单号兜底，否则整套号码全空。整套 Excel 是一个 workbook 的 8 个 sheet；整套 PDF 是一个打印窗口、每张单据分页，仍走矢量打印 |
| 2026-12-02 | **阶段 E · 发货人委托书接入引擎（14/15）**：新增 `modes`（海运/空运 Tab + 面板内字段/明细/汇总）、字段级 `onchange`、`items.rowsPath/call/remove`。海运 / 空运两套字段与旧实现逐项相等，两种模式整页截图 **SHA256 逐字节相同**，预览金标准锁定导出。**成本估算不接入**：5 模式 × 4 成本段 × 11 列计算表（币种下拉、计算列、小计行）是表格计算不是普通表单，强接会让 schema 比原代码更长 |

更早的决策（B0–B6、P0 止血、合计自动化、PDF 页边距等）全部在 [05-decisions.md](docs/guide/05-decisions.md)。

---

Github 仓库地址：https://github.com/chenzhang9240-a11y/TRADE_doc
