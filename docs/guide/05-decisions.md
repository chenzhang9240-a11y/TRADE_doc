# TRADE_doc — 文档索引与决策记录

> 本文件由原 `CLAUDE.md` 拆分而来（原文 869 行 / 69KB，超过工作区指令预算 65536 字节会被截断）。
> 内容为**原样搬迁**，没有改写，只在开头加了这一行说明。
> 导航见 [CLAUDE.md](../../CLAUDE.md)；硬约束与常用命令也在那里。
> 正文里的「见上文 / 见下文」沿用原 `CLAUDE.md` 的顺序，跨章请用下面的导航链接。
> 上一章：[04-engineering.md](04-engineering.md)

## 文档索引

仓库内**没有** `memory/` 目录（早期版本引用过，已不存在）。项目知识分散在以下位置：

- [README.md](../../README.md) — 面向使用者的功能与运行说明
- [docs/superpowers/specs/](../superpowers/specs/) — 设计文档（装箱单模板升级、TC 预览优化、BL 重新设计、E2E 测试设计、Trade OS 改版、Excel 导出）
- [docs/superpowers/plans/](../superpowers/plans/) — 对应的实施计划
- [docs/superpowers/sdd/](../superpowers/sdd/) — 子任务执行报告
- [docs/TRADE_doc_体验实测与升级改造建议_2026-11-26.md](../TRADE_doc_体验实测与升级改造建议_2026-11-26.md) — 2026-11-26 的体验实测报告（P1/P2 清单与三阶段路线图）
- [CLAUDE.md](../../CLAUDE.md) — **唯一入口**：19 条硬约束、关键坐标、命令、章节导航
- [docs/guide/](.) — 本目录，CLAUDE.md 拆分后的五章详细内容（2026-11-30 拆分，内容原样搬迁）
- [docs/archive/AGENTS-2026-11-legacy.md](../archive/AGENTS-2026-11-legacy.md) — 旧版 AGENTS.md 归档（38KB，已滞后，仅作历史参考）

---

## 决策记录

| 日期 | 决策 |
|------|------|
| 2026-06-23 | 字段配置采用方案 A+C 混合：模板下拉 + 字段配置弹窗 |
| 2026-06-23 | 字段粒度走细粒度，每个字段独立开关 |
| 2026-06-23 | 排版采用方案 A（智能自动布局），不引入布局模板选择 |
| 2026-06-23 | 功能在 `feature/field-template` 分支开发 |
| 2026-07-03 | 建立 `forward-kit-e2e/` E2E 测试项目，83 测试全量回归 |
| 2026-07-12 | 打印导出改用 `_exportPdf`（新窗口打印），解决 40s 打印延迟 |
| 2026-07-12 | 修复打印取消后对话框重新弹出的竞态问题（删除 300ms 后备定时器） |
| 2026-07-12 | 打印默认方向从横版改为竖版，添加 CSS 溢出保护 |
| 2026-07-12 | 在 tab-bar 左侧添加「返回主页」按钮（后改为 action-bar-left 位置） |
| 2026-07-12 | 确认变更流程：分析→方案→评估→确认→实施→更新文档 |
| 2026-07-12 | 修复 PDF 导出顶部留白：_exportPdf padding 8mm→5mm；doExportPdf 临时重置 padding + jspdf margin 归零 |
| 2026-07-12 | 添加打印 CSS 保护：thead header-group、tr break-inside:avoid |
| 2026-07-12 | 为 CQ 商品表添加 colgroup 固定列宽、page-break-inside |
| 2026-07-12 | doExportPdf 自动缩放内容至一页：测量高度→计算缩放比→动态字号缩小→html2pdf 单页导出 |
| 2026-07-21 | 全站 Excel 导出：excel-export.js + exceljs@4.4.0，19 个页面各配 `_renderXxx` 渲染器 |
| 2026-11-25 | README 与 CLAUDE.md 按实际代码校准（纯静态、19 页面 = 15 单证 + 4 工具、BL 已有模板系统、无测试工程） |
| 2026-11-25 | 确认旧域名 `tradekit.treedeep.cn` 已随 `29cc46a` 下线：页面仅剩 `<!-- GoatCounter -->` 占位注释，canonical/hreflang/og:url 全部移除，域名已无法访问；README 中遗留的地址已删除 |
| 2026-11-25 | `node_modules/` 从 git 索引中移除（此前 186 个文件被跟踪），`.gitignore` 已覆盖 |
| 2026-11-25 | 清除开发残留：`test-excel-option-b.html`、`test-print-diagnostic.html`、`test-print-profile.js`、`test-print-profile-2.js`、`co-preview.png`；`.gitignore` 增加 `/test-*` |
| 2026-11-26 | 体验实测发现 4 个 P0（合计与明细不一致、预览/导出旧数据、模板配置回滚、新建模板空配置），在 `fix/p0-correctness` 分支止血：合计口径统一 + 导出前自检、`renderTabs`/`switchTab` 合并并强制重渲染、内置模板只读 + `migrateTmplData` 只补缺失键、新建模板继承当前字段 + 页面内命名弹窗、模板栏与深色下拉 CSS 修复、首页「导出数据」接入 `backupTRADE_docData()` |
| 2026-11-26 | 新增导出前自检钩子 `registerExportValidator(dt, fn)` / `confirmExportIssues(dt, data)`，PDF 与 Excel 共用；备份文件名前缀由 `tradekit_` 改为 `TRADE_doc_` |
| 2026-11-26 | 实测报告：[docs/TRADE_doc_体验实测与升级改造建议_2026-11-26.md](../TRADE_doc_体验实测与升级改造建议_2026-11-26.md)（含 P1/P2 清单与三阶段路线图） |
| 2026-11-26 | **合计全自动化**：移除所有"手动填写合计"输入（CI 三连、PL/CPL 四连、PI 三项、TC 总金额、SLI 海运/空运合计），统一用 `totalsSummaryHtml()` 渲染只读合计块；CI 合计改为 总件数/总数量/总重量/总货值（模板键 `totals.qty` 取代 `totals.subtotal`，删除 `totals.manualOverride`）；Excel 导出的合计也改为按明细累加 |
| 2026-11-26 | **阶段 B0 建立回归网**：63 个 Playwright 用例（冒烟 35 / 模板 12 / 合计 10 / 导出 6），`npx playwright test` 50 秒跑完。先有网再动共享层 |
| 2026-11-26 | **修复导出 PDF 左右无页边距**：用户用 Microsoft Print to PDF 时 CSS `@page` margin 被驱动忽略（实测内容顶到纸张边缘、左右 0mm，且整页被转成描边路径、文字不可搜索）。改为左右留白由 `.print-doc{padding:0 13mm}` 提供（任何驱动都生效），上下留白交给 `@page`；页脚屏幕上走正常流、打印时 `position:fixed`；提示条明确劝阻系统虚拟打印机 |
| 2026-11-26 | **阶段 B1 导出管线 v2**：默认改走矢量打印（`buildPrintDocument()` + `exportPdfVector()`），位图 html2pdf 降级为预览页的「图片版 PDF」按钮（由 `injectPdfExtras()` 注入，19 页未改 HTML）。实测：CI/PL/BL 各 1 页且页脚齐全，40 行明细跨 3 页时表头每页重复；同一张发票矢量 166KB vs 位图 392KB |
| 2026-11-27 | **阶段 B2 保存反馈 + 导出前体检**：`saveDocData` 写入 `doc_meta`（版本/时间/字节/指纹）并在用户编辑后弹「已保存 HH:MM」胶囊；`visibilitychange`/`pagehide` 主动 blur 兜底保存未失焦的最后一次输入；`EXPORT_CHECKS` 按单据类型做通用体检（单号/明细/金额/日期顺序/毛净重），PDF 与 Excel 共用。测试 66→75 例 |
| 2026-11-27 | **阶段 B3 移动端适配**：全部媒体查询集中到 common.css 末尾 `@media (max-width:640px)`；顶栏强制单行 + 面包屑省略号（原来「导出PDF」被挤成竖排）、标签栏横向滚动、操作栏两列网格、输入框 16px（iOS 聚焦不放大）、商品表/预览横向滚动、预览字段行改上下排（`.field-label` 的 145px 固定列会把值挤成一列单字）。顺带修掉 **`renderTopBar()` 不幂等**：每调一次 `renderAll()` 就多插一条顶栏（点「加载示例」/切语言/切主题都会触发） |
| 2026-11-27 | **阶段 B4 i18n 收口**：约定「英文模式界面外壳不许有中文」。修掉面包屑（中英并排）、页面副标题（永远中文）、内置模板名（存档固定中文）、币种下拉（`USD - 美元`）、成本估算分段默认名、首页工具卡片与分组标题；`I18N.en` 里的双语串改成纯英文，中文模式的双语标签保留。测试 75→95 例 |
| 2026-11-27 | **基础卫生小批**：① 删掉重复的 `getDocRef`（后者覆盖前者，导致 PI/CQ/成本估算导出文件名缺单号）；② 修 CI「公司」字段绑到 `shipperName` 的数据 bug；③ `enhanceA11y()` 一处给 19 页所有表单补 `aria-label`（含明细表用列名、去 `.col-label-cn` 重复）；④ 首页模板数只算自定义模板、最近文档全字段 `esc()`、相对时间中文化；⑤ 汇率 ↻ 补 `aria-label` + 「实时汇率 · 时间 · 来源」提示。测试 95→103 例 |
| 2026-11-27 | **阶段 B5 离线可用**：ExcelJS 落到本地 `exceljs.bundle.min.js`（925KB，`ensureExcelJs()` 本地优先、CDN 兜底），实测导出的请求列表已无外网请求；汇率按源币种缓存 `fx_rates_<from>`，取不到就用缓存并提示旧汇率；`detectLangByIP()` 在 `navigator.onLine === false` 时不再发请求；新增 `sw.js`（预缓存 25 个文件）—— **只在非 localhost 注册**（否则开发/测试会读到旧缓存），本机验证用 `?sw=1`，改内容记得把 `VERSION` 加一。实测：`?sw=1` 注册后断网刷新仍能打开页面。测试 103→108 例 |
| 2026-11-27 | **阶段 B6 模板 v2**：配置弹窗加搜索框（按字段名过滤，整段无命中则隐藏）+ 分组折叠 + 已选/总数 + 必填改 🔒；工具栏用 `tmplInjectTools()` 注入复制/重命名/导入/导出 4 个按钮（事件委托挂一次）。导出**只含自定义模板**（内置模板由代码生成，导出去再导回来只会得到同名可编辑副本）；导入按 `dt` 校验、字段按键名对齐 `defaultFields`、重名加后缀、一律 `builtIn:false`。测试 108→117 例 |
| 2026-11-30 | **修 AI 指令栏那颗雷**：`handleAiGenerate()` 在 main 分支从未定义，配了 `apiKey` 按回车必抛 `TypeError`。补上本地规则版（不联网）：`aiParseOrderDraft()` 解析单号/买方/数量/单价/币种/日期/港口，复用 `ORDER_FIELD_MAP` 写 `ai_prefill_<dt>`，明细先跑 `autoCalcItem()` 保证合计不为 0。顺带修 `showAiSuggestion()` 被 `renderForm()` 冲掉（提示条从来没显示过）。测试 129→134 例 |
| 2026-11-30 | **删掉 4 份未入库的 V2.0 规划稿**（产品规划、V2.0 修订版、两份评审报告，共 122KB，一直挂在 untracked 状态）：内容与 `docs/guide/` 重叠、且都在讲另一套阶段划分，留着只会和现行路线打架。现行路线以 `docs/guide/04-engineering.md` 与本文决策表为准 |
| 2026-11-30 | **阶段 C1c 订单回写**：定下「生成 = 快照」语义——单据是订单的副本，订单之后改动不倒灌；反方向靠人点「回写订单」（`applyDocToOrder()`）。两条保守规则：空值不写、明细行数不一致不写。单据页顶部加来源条（`injectOrderBar()`，幂等注入）。19 个单据页补引 `orders.js`。测试 134→141 例 |
| 2026-11-30 | **修「点回写订单提示订单模块没加载」**：根因是页面缓存了改版前的 HTML（没有 `<script src=orders.js>`），而 `common.js` 已经是新的——典型的新旧资源混搭。两层修法：① `writeBackToOrder()` 发现 `applyDocToOrder` 缺失时**自动补加载 orders.js 再重试**，失败才提示 Ctrl+F5；② localhost 不带 `?sw=1` 时**主动反注册残留的 Service Worker**，避免一次离线实验把开发环境长期钉在旧缓存上。测试 141→143 例 |
| 2026-11-30 | **阶段 C1d 补提单/保险单映射**：`ORDER_FIELD_MAP` 覆盖到 7 种单据（只剩报关单待补）。踩到两个语义坑：提单的 `shipperName` 是公司名（和发票里 `shipperCompany`/`shipperName` 分工相反）、`shippedOnBoardDate` 是装船日期不是下单日期（故不映射）。保单金额不代算 CIF 110%。顺带补上订单明细缺的**件数/毛重/净重/唛头**四列——否则映射指向的字段永远填不进去。测试 143→145 例 |
| 2026-11-30 | **推倒 1d 的错误前提，改两级单据链**：实务里订单只直接开**发票和装箱单**，提单/原产地证/保险单/报关单都从发票和装箱单派生。实测按订单映射，原产地证和报关单只能填 **0 个字段**（`invoiceNo` 这类字段只能来自发票）。改为 `DOC_CHAIN`（层级+父单据）+ `DOC_TO_DOC`（`ci.`/`pl.` 前缀映射），1d 写的键名直接搬过来重用。二级单据不给「回写订单」，改为「重新从底稿取数」：只覆盖商业字段、覆盖前列出会变几个值。测试 145→150 例 |
| 2026-11-30 | **订单页加「加载示例」**：和 19 个单据页对齐，但示例**不自动保存**（订单是主数据，误存代价比单据大）；编辑器已有内容时先 confirm；空列表也有入口。示例数值刻意自洽（4600、毛重>净重），避免用户以为示例本身有错。测试 150→153 例 |
| 2026-11-30 | **形式发票导出模板补合计、签名下移**：预览明细表末尾加 `tr.total-row`（数量 / 金额，口径统一走 `piTotals()`，表单与预览共用一个函数，避免两处算出两个数）；签名从「和声明左右并排」改成「声明整宽，签名在下方」。顺带补 Excel —— 它原来**连声明和签名都没有**，合计也缺；金额写成数值而不是文本，Excel 里能直接求和。测试 153→156 例 |
| 2026-11-30 | **统一引擎试点（商业发票表单）**：新增 `doc-engine.js`（schema 驱动渲染）+ `schema-commercial-invoice.js`，只接管表单，`?engine=1` 生效、默认路径不变。**预览/导出代码一行未改**，并用 `tests/_fixtures/ci-preview.html` 金标准快照锁死「导出模板不许变」——两种模式下预览 outerHTML 必须逐字符相等。结构等价判据：字段数/onchange/setter/分区/明细列/行数/合计全等。测试 156→161 例 |
| 2026-12-01 | **统一引擎扩到装箱单（第二页）**：两页结构差异大（Logo/标题包装/表头副标题/合计位置/备注/签名），为此给引擎加了 `titleFn`、`items.subLabel`、`totalsInside`、列级 `align`、`sectionsAfter`、无标签整宽文本域。装箱单也加了预览金标准 `pl-preview.html`，两种模式下预览逐字符相等。测试 161→165 例 |
| 2026-12-01 | **统一引擎铺到第 3–4 页（形式发票 + 详细装箱单）**：PI 带来"页面自定义 Logo 块 / 字段不受模板控制 / 只读金额列"；CPL 带来"整宽地址 / 两列运输区 / 15 列横向滚动 / 合计+备注+签署合成一块"。四页预览金标准齐备，两种模式下逐字符相等。测试 165→171 例 |
| 2026-12-01 | **统一引擎铺到第 5–6 页（商业报价单 + 销售合同）**：CQ 带来"Logo 受模板开关控制 / 明细列百分比宽度 / 页面自绘四宫格合计"；TC 带来"整宽条款输入 / 两列带 h4 的签署块（signatureBlocks）/ 金额列只读且不绑 onchange（noChange）"。同时修掉引擎里一个漏引号导致整行 HTML 被浏览器重解析的 bug。六页预览金标准齐备。测试 171→177 例 |
| 2026-12-01 | **统一引擎铺到第 7–9 页（保险单 / 原产地证 / 报关单）**：这三页没有模板系统（无 isFld / 无默认字段表），字段全无条件渲染，schema 用 `alwaysShow` 表达，行为不变。三页第一次跑就零差异——前面八页把引擎的边界摸完了。九份预览金标准齐备。测试 177→186 例 |
| 2026-12-01 | **统一引擎铺到第 10–12 页（受益人 / 熏蒸 / 检验证明）**：三个最轻的证明类，同样零引擎改动、一次通过。到这一版 **12 / 19 页**的表单由 schema 驱动，12 份预览金标准齐备。测试 186→195 例 |
| 2026-12-01 | **统一引擎铺到第 13 页（提单）**：提单是唯一有两张重复表的单据（货品明细 + 集装箱，各自独立的增删与 setter），新增 `extraTables` 表达第二张表；顺带支持声明区的斜体文本域、自定义 placeholder、单行 input。仍然一次通过、导出模板未动。测试 195→198 例 |
| 2026-12-01 | **引擎转正（默认启用）**：13 页表单默认走 `doc-engine.js`，`?legacy=1` 保留旧实现作自救。转正当场抓出三个以前看不出来的 bug：① 报价单/详细装箱单的条款字段**串键**（`termsAndConditions`/`packingRemarks` 写成 `terms`/`remarks`，会静默分裂数据）② 币种下拉为空（`CURRENCIES` 是 `const`，`window.CURRENCIES` 取不到）③ CI 两个 placeholder 漏抄。加固：所有引擎测试改为比**字段名**而非只比数量，并新增币种下拉逐项对比。测试 198→199 例 |
| 2026-12-01 | **阶段 D 收尾与交付**：把 `fix/p0-correctness` 的 39 个 commit fast-forward 合并进 `main` 并打 `v2.0.0`（`main` 自 2026-07 以来第一次更新）；补 MIT `LICENSE`（README 早就声明但没有文件）；首页接入「恢复备份数据」（`restoreTRADE_docData` 一直没入口，备份只出不进），恢复保持**全量覆盖 + reload** 语义，新增 2 例测试；新增 GitHub Actions（`.github/workflows/test.yml`，语法检查 + 全量回归），`webServer` 在 Linux 用 `python3`；清理 `forward_kit` 遗留报告、设计稿从站点根目录移入 `docs/superpowers/plans/`；`llms.txt` / `llms-full.txt` / README / 本目录校准到「矢量 PDF + 订单两级链 + 统一引擎」的现状。测试 199→201 例 |
| 2026-12-02 | **阶段 E · 引擎二期（发货人委托书接入，14/15）**：引擎新增 `modes`（模式 Tab + 当前模式的字段/明细/汇总 + 卡片内页脚）、字段级 `onchange`（两个模式 setter 不同、布尔下拉转换、切模式后重算）、`items.rowsPath` / `call` / `remove`（把表绑到 `sea.items` / `air.items`，setter 带 mode 参数）。验证：海运 / 空运两套字段与旧实现逐项相等，两种模式下整页截图 **SHA256 逐字节相同**，预览金标准 `sli-preview.html` 逐字符相等；引擎默认生效，`?legacy=1` 保留。**成本估算不接入**：5 运输模式 × 4 成本段 × 11 列计算表（币种下拉、计算列、小计行）+ 汇率表 + 自定义合计区，属于表格计算而非普通表单，强接会让 schema 比现在的 230 行更长更难读，保留手写实现。测试 201→205 例 |
| 2026-12-02 | **阶段 E3 · 旧 `renderForm` 退场（14 页）**：14 个页面共删除约 1200 行旧表单渲染，`?legacy=1` / `?engine=0` 一并移除，引擎成为表单唯一实现。等价测试换成**结构基线** `tests/_fixtures/engine-structure.json`（字段名 / setter / 分区 / 明细列 / 行数 / 合计；SLI 海运、空运各一份，生成器 `tests/_update-engine-structure.js`）；预览金标准、字段契约基线、行为用例保持不变。过程中发现 CI 的 `CURRENCY_WORDS` / `numToWords` 是 renderForm 与 renderPreview 之间的**顶层**代码，被一并删除导致预览报错，已恢复。测试 209→208 例（去掉一条旧实现预览用例） |
| 2026-12-02 | **阶段 F2 · 数据管理**：新增 `storage.html` / `storage.js`，把 localStorage 里的单据、历史快照、订单、模板、汇率缓存、一次性预填按分类列出来，可查看占用、删除单据、恢复/删除快照、单张导出、清理预填，并支持快照**只读预览**（`?snapshot=<id>`，不写库、表单禁用、可一键恢复）。删除规则：`doc_data` + `doc_meta` 成组删，历史默认保留，只有显式「数据 + 历史」才删快照；订单/模板/设置/汇率缓存永不随单据删除。容量按 UTF-16 字节估算、以 5MB 为参考，≥80% 首页与数据管理页警告；`saveDocData` / `saveSnapshots` 捕获配额错误时给可见 toast。顺带修 `monthExportCount` 永远为 0（`addSnapshot` 补 `_createdAt`，统计同时认 `exportedAt`）。测试 208→222 例（数据管理 11 + 预览 3） |
| 2026-12-02 | **阶段 F1 · 单证包一键生成**：订单页「单据包」加四个动作——生成整套（默认跳过已有）、重新生成（覆盖，二次确认）、导出整套 Excel、打印整套 PDF。生成顺序固定：4 张一级从订单取数 → 4 张二级从**本次写入的** CI/PL 取数；一级单据发票号为空时用订单号兜底（PL/CPL 本来就映射 `order.no`），否则整套号码全空。整套 Excel = 一个 workbook 的 8 个 sheet（重名自动加后缀）；整套 PDF = 一个打印窗口、每张单据 `page-break` 分页，仍走矢量打印。`buildPrintDocument` 抽出 `printDocShell`/`printDocStyles` 与整套共用。测试 205→209 例 |

| 2026-12-09 | **汇率换算一键调换**：单笔换算的目标货币左侧加 ⇄ 按钮（保持一行五格布局），交换 `baseCurrency`/`targetCurrency`，汇率取倒数（6 位小数）并清空 `rateUpdatedAt`/`rateSource`，不自动联网；金额不变、结果按新币种对重算，同币种时禁用。汇率输入框 `step` 改为 `any`，避免倒数被 HTML step 校验拒绝。`tests/hygiene.spec.js` 新增 2 例，测试 226→228 例 |
| 2026-12-09 | **汇率换算多源回退**：原实现只依赖 `api.exchangerate-api.com/v4`，在国内网络或代理节点故障时完全取不到（实测系统代理开启时该域名及所有国外 CDN 均不可达，而国内域名正常）。改为三家并发（`cdn.jsdelivr.net` 的 currency-api、`open.er-api.com/v6`、`api.exchangerate-api.com/v4`）、共享 6 秒超时、成功一家即中止其余请求；响应格式在页面内归一化。全部失败依次回退：缓存 → 内置参考汇率（USD 基准、`asOf: 2026-12-08`，界面明确标注「参考汇率」不冒充实时价）→ 手动输入。提示里说明代理排查方式。`tests/offline.spec.js` 新增 4 例（备用源、jsDelivr 小写键归一化、内置兜底、超时），测试 222→226 例 |
| 2026-12-10 | **预览标题行 logo（CI / PI / CQ 统一）**：上传的公司 logo 原来在 PI/CQ 是标题上方居中、在 CI 是标题下方右对齐，三张单据三种版式。统一改为与单据名称同一行、贴内容左边缘，标题仍水平居中。实现是 `common.js` 的 `docTitleMarkup(cls, text, logo)` + `common.css` 的 `grid minmax(0,1fr) auto minmax(0,1fr)`（两侧等宽列夹住标题，第三列不需要占位元素）。**没选**给标题加左右 `padding` 预留 logo 位——A4 内容宽 696px 下 `COMMERCIAL QUOTATION` 会被挤成两行；**没选**绝对定位——窄屏会和标题文字重叠。≤640px 一行放不下（两侧列被压成 0，logo 变 0 宽），改成 logo 在上、标题居中。无 logo 分支逐字符复刻旧 markup，三份预览金标准不变；新增 `tests/preview-logo-title.spec.js` 9 例（桌面 3 + 转义 1 + 无 logo 兜底 1 + 打印 1 + 窄屏 3），测试 228→237 例 |
| 2026-12-09 | **装箱单体积数值化 + 订单明细列序调整**：装箱单表单的体积列统一为「体积(CBM)」并改用 number 输入（此前是文本框，`2.5 CBM` 这样的值进不了合计）；`init()` 增加历史数据清洗，把带单位的重量/体积值转成数字并落盘，避免在 number 框里显示为空；预览与 Excel 仍按数字输出，合计行保留 `CBM`。订单明细列序调整为 品名 / HS / 数量 / 单位 / 单价 / 件数 / 净重 / 毛重 / 金额 / 唛头，唛头仍在明细行、置于金额之后，数据模型不变。同步更新引擎结构基线、字段契约基线、装箱单预览金标准。测试 222 例保持全绿 |

Github 仓库地址：https://github.com/chenzhang9240-a11y/TRADE_doc
