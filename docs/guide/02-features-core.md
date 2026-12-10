# TRADE_doc — 核心功能实现（合计 / 保存反馈 / 移动端 / i18n / 离线 / 模板 / 订单）

> 本文件由原 `CLAUDE.md` 拆分而来（原文 869 行 / 69KB，超过工作区指令预算 65536 字节会被截断）。
> 内容为**原样搬迁**，没有改写，只在开头加了这一行说明。
> 导航见 [CLAUDE.md](../../CLAUDE.md)；硬约束与常用命令也在那里。
> 正文里的「见上文 / 见下文」沿用原 `CLAUDE.md` 的顺序，跨章请用下面的导航链接。
> 上一章：[01-architecture.md](01-architecture.md) · 下一章：[03-export-and-templates.md](03-export-and-templates.md)

## 合计（2026-11 统一规则）

**所有单证的合计一律由明细自动汇总，页面上不再有"手动填写合计"的输入框。**

- 统一渲染器：`totalsSummaryHtml(rows, title)`（common.js）。单据**预览**里的合计用表格内的 `tr.total-row`（列对齐、跟着表格分页），写法参考商业发票。`rows = [{label, value}, ...]`，空值显示 `—`，返回 `<div class="totals-summary">` 只读块。新页面/Section 直接调用它，不要再手写合计 HTML。
- 各单证的合计来源：

| 单证 | 合计计算位置 | 备注 |
|------|-------------|------|
| commercial_invoice | `renderForm()` 内 reduce items | 四格：总件数 / 总数量 / 总重量 / 总货值；模板键 `totals.packages` / `totals.qty` / `totals.weight` / `totals.invoiceValue` |
| packing_list | `plTotalsHtml()` / `renderPlTotals()` | `_plItem` 只刷合计块，不重绘整表（保焦点） |
| commercial_packing_list | `renderForm()` 内 reduce items | `_plItem` 里 renderForm，合计随之刷新 |
| proforma_invoice | `piTotals()`（表单与预览共用） | 总数量 / 总金额；预览的明细表末尾有 `total-row` |
| customs_declaration | `renderForm()` 内 reduce items | 总数量 / 总价值；`autoCalcItem` 支持 `quantity×unitPrice → totalAmount` |
| trade_contract | `autoCalcTC()` → `data.totalAmount` | init / 每次明细变更 / 加载示例都会重算 |
| commercial_quotation | `autoCalcCQ()` → `data.subtotal/grandTotal` | 同上 |
| bill_of_lading | `_blCalcTotals()` → `data.totalPkgs/totalGrossWeight/totalMeasurement` | **init 时必须先调用一次**，否则会沿用存档旧值 |
| shipper_letter_instruction | `_sliCalcTotals()` → `sd.*` / `ad.*` | 海运/空运各一套 |

- ⚠ **不要再写 `d.totalXxx || 实时值` 这种"覆盖值优先"逻辑**：2026-11 之前就是这样，示例数据把手填合计写进去后，用户改明细合计永远不动，而且导出会带着错误金额出去。
- 存档里可能残留旧的 `totalPkgs/totalWeight/totalInvoiceValue` 等字段，代码已不再读取（除上表中由 calc 函数主动写入的 `d.*`），可忽略。
- 各页 `loadSample()` 不再写入这些合计字段。

---

## 保存反馈与导出体检（B2 · 2026-11）

### 保存反馈

- 所有保存都走 `saveDocData(dt, data)`：写主数据 → `writeDocMeta()` → `notifySaved()`。
- **提示只对用户操作弹**：`notifySaved()` 看 `window.__dshLastEditAt`（由 document 捕获阶段的 `change`/`input` 记录），4 秒内没有交互就静默 —— 初始化 / 模板迁移 / 加载示例也会调 `saveDocData`，这些不该弹「已保存」。
- 提示是右上角绿色胶囊 `#save-chip`（`aria-live="polite"`，1.4s 后淡出），由 common.js 注入，19 页无需改 HTML。
- **兜底保存**：用户输入后没失焦就关页/切走时 `change` 还没触发，会丢最后一次输入。common.js 监听 `visibilitychange`/`pagehide` 主动 `blur()` 当前焦点元素，让页面自己的 `onchange` 跑起来保存（不碰页面代码）。
- **`doc_meta_<dt>`**：每次保存写 `{ version, savedAt, bytes, hash }`。历史页顶部由 `injectHistoryMeta()` 显示「最后保存 10:04 · 1 KB · 第 3 次保存」；`switchTab('history')` 里也要调一次，否则进历史页看到的是旧时间。

### 导出前体检

```js
EXPORT_CHECKS[dt](d, add)          // 通用规则表：按单据类型列问题
collectExportIssues(dt, data)      // 通用规则 + 页面注册的 validator，合并去重
confirmExportIssues(dt, data)      // 有问题时 confirm 列清单，返回 false 则中止导出
registerExportValidator(dt, fn)    // 页面自定义规则（目前没有页面用）
```

- 覆盖：单号为空、明细全空、金额为 0、装运日期早于签约日期、总毛重 < 总净重（两种装箱单）、保单金额为空、SLI 海运空运都为空、委托人为空。
- **只写「几乎一定是错」的规则**，否则每次都弹确认，用户会习惯性点「继续」，等于没有检查。
- 新增单据类型时在 `EXPORT_CHECKS` 补一条；PDF 与 Excel 两条导出路径都会过这个检查。
- 目前用原生 `confirm()`（同步），因为三个调用点（`exportPdfVector` / `doExportPdfRaster` / `doExportExcel`）都是同步判返回值。要换自绘弹窗必须把这三处改成回调式，**别只改 `confirmExportIssues`**。

---

## 移动端与多语言（B3 / B4 · 2026-11）

### 移动端（≤640px）

**全部媒体查询集中在 `common.css` 末尾那一个 `@media (max-width: 640px)` 块里**，页面自己不要写媒体查询。

| 规则 | 原因 |
|------|------|
| `.global-nav` 内容全部 `white-space: nowrap`，面包屑 `overflow:hidden + ellipsis` | 顶栏是 52px 固定高，任何换行都会把「导出PDF」挤成「导/出/PDF」竖排 |
| `.tab-bar` 横向滚动（`overflow-x:auto` + 按钮 `nowrap`） | 三列平分会把「Form Editor / 表单编辑」折成单字孤行 |
| `.action-bar-left/right` 用 `grid auto-fit minmax(84px,1fr)` | 竖排堆叠太丑、挤成一行又太窄，两列网格最稳 |
| `.input-field { font-size: 16px }` | iOS 对 <16px 的输入框会在聚焦时自动放大页面 |
| `.items-table-container` 横向滚动 + `.items-table{min-width:620px}` | 宁可横滑，也别把列压成豆腐块 |
| `#preview-container` 横向滚动；`.invoice-preview .field-row` 改上下两行 | `.field-label` 原来是 `min-width:145px` 的固定标签列，窄屏会把值挤成一列单字（实测值宽只剩 11px） |
| `.doc-page { padding-top: 52px }` | 桌面是 60px，手机上多出的空白很明显 |
| `.invoice-preview .title.has-logo` 改成上下堆叠（logo 在上、标题仍居中） | 30px 标题 + logo 一行放不下：375px 时中间列吃满宽度，两侧列被压成 0，logo 会变成 0 宽不可见 |

⚠ **`.save-chip` 的位置/颜色/过渡全部在 CSS 里**（`#save-chip.save-chip` + `.show` 类），不要再用 `el.style.cssText` 写内联样式——内联样式优先级高于媒体查询，移动端就改不动了。

⚠ **`renderTopBar()` 必须幂等**：它只查 `.top-bar` 是不够的（首次渲染后节点叫 `.global-nav`），2026-11 之前每调一次 `renderAll()` 就再插一条顶栏 —— 顶栏在流里堆叠、按钮点击还会触发多次。现在两种类名都认，并会删掉多余节点。改这里务必跑 `tests/mobile.spec.js` 之外的顶栏测试（见 `tests/i18n.spec.js` 里的渲染计数断言）。

### 多语言（i18n）

**约定：英文模式下界面外壳不许出现中文。** 判定口径：`#preview-container` 之外的所有可见文本 + `placeholder`/`title`。

- 允许保留的只有「语言切换」类文案：`EN/中文`、`中文/English`、`Switch to 中文` —— 它们的语义就是"点它会切到中文"。
- 中文模式下**双语标签保留**（`Form Editor / 表单编辑`、`+ Add Item / 添加项目`），英文模式下只显示英文（这两段分别是 `I18N.zh` / `I18N.en`，别复制串台）。
- 新增文案：两个语言段都要加键；`I18N.en` 里放中文会被 `tests/i18n.spec.js` 直接拦下。
- 单据预览内容按 `previewLang`，**不算界面残留**。

已处理的几处历史残留：

| 位置 | 以前 | 现在 |
|------|------|------|
| 顶栏面包屑 | `/ 商业发票 · Commercial Invoice` | 只显示当前语言的名字 |
| 页面副标题 | 永远显示中文名 | 英文模式下隐藏（标题已是英文） |
| 内置模板名 | 存档里固定 `完整版 (默认)` | `tmplDisplayName(t, isZh)` → `Full Version (Default)` |
| 币种下拉 | `USD - 美元` | `currencyLabel(code, isZh)` + `CURRENCY_NAMES_EN` |
| 成本估算分段名 | `一、国内段（起运港）` | `_ceSec(zh, en)` 建单据时按语言取 |
| 首页工具卡片 | 英文名 + 一行中文名 | 英文模式不再补那行中文 |
| 首页分组标题 | `单证生成` / `实用工具` | `I18N.en.sectionDoc/sectionUtil/sectionCert` 改成英文 |

---

## 基础卫生（2026-11 收尾批）

这一批都是「不影响主流程但迟早咬人」的问题，改动分散但每处都很小。

### 单一实现：不要重复定义同名函数
`common.js` 里曾有两份 `getDocRef` —— JS 后定义覆盖先定义的，于是**先写的那份带 14 个 case 的实现是死代码**，实际生效的是后写那份只认 4 种单证的版本。结果 `proforma_invoice` / `commercial_quotation` / `cost_estimation` 的导出文件名拿不到单号（实测返回 `''`）。现在合并成一份，并加 `if (!data) return ''`。

改 `common.js` 前可以顺手跑一次重复定义扫描：统计 `^function xxx` / `^var xxx =` 是否出现两次。

### 无障碍（a11y）
- `enhanceA11y()`（common.js）在 `renderAll()` 末尾调用，给 `#form-container` 里的 input/select/textarea 补 `aria-label`：
  1. 字段名取**紧邻的前一个兄弟** `.form-label`（`field-grid` 是平铺布局，label 与 input 同级，**不是**父子）；去掉末尾的 `*`。
  2. 明细表里的输入框用同列表头 `<th>`，要先把 `.col-label-cn` 那个 span 摘掉，否则会念成「唛头唛头」。
  3. 兜底用 `placeholder`。
- 只有图标（文字 ≤2 字符）的按钮，用 `title` 兜底成 `aria-label`。
- ⚠ 不要给页面加 `for/id`——19 页 × 几十个字段，改一遍就是几百处改动；这个函数一处搞定，新增字段自动带上。

### 首页统计与展示
- `getDashboardStats().templateCount` **只数 `builtIn === false` 的模板**。以前是数 `_templates_v1` 这个 key 的个数，6 个页面的内置模板就被算成「已保存模板 6」。
- 首页最近文档的所有字段都要 `esc()`（`title`/`ref`/`summary` 都来自用户输入，`ref` 是发票号）。
- `getTimeAgo()` 走语言：中文「刚刚 / N 分钟前 / N 小时前 / N 天前」，英文保持 `just now / Nh ago`。
- `getRecentDocuments()` 的 `title` 按界面语言给（同时保留 `titleZh`/`titleEn`）。

### 汇率来源
- **三家并发、取最先成功的**：`cdn.jsdelivr.net` 的 `@fawazahmed0/currency-api`（静态 JSON，小写币种键）、`open.er-api.com/v6`、`api.exchangerate-api.com/v4`。三家都允许跨域，响应格式在页面里归一化成 `{rate, source, rates}`。
- 所有请求共享一个 **6 秒超时**（`AbortController`），`window.FX_TIMEOUT_MS` 可覆盖；成功一家后中止其余请求，避免按钮卡死。
- 全部失败时按顺序回退：**上次缓存** → **内置参考汇率**（`FX_FALLBACK`，USD 基准、带 `asOf` 日期）→ 手动输入。内置参考只用于兜底，`rateHintHtml()` 会显示「参考汇率 · 内置参考汇率 2026-12-08」，不会冒充实时价。
- 取到实时汇率后写 `data.rateUpdatedAt` / `data.rateSource`，界面显示「实时汇率 · 11/27 12:37 · open.er-api.com」；缓存显示「缓存汇率」，内置显示「参考汇率」。
- `↻` 按钮补 `aria-label`（与 `title` 同文案）。提示里带代理说明：若开着系统代理且国外域名不可达，可把三个汇率域名设为直连或关闭代理。
- **一键调换**：目标货币左侧的 ⇄ 交换源/目标币种，汇率取倒数（6 位小数）并清空 `rateUpdatedAt` / `rateSource`，不自动联网；金额不变、结果按新币种对重算，同币种时按钮禁用。汇率输入框 `step="any"` 以容纳 `1/160.55` 这类倒数。货币对是一个整体控件（`1fr / auto / 1fr`）：两个下拉天然**等宽**，⇄ 按钮自动宽度、居中且不被压窄；源货币下拉与批量换算区左对齐，两个标签分别与自己的下拉左对齐。

---

## 离线可用（B5 · 2026-11）

「纯本地、不上传」是产品叙事，但之前有 3 个出网点，断网就残废。现在：

| 依赖 | 处理 |
|---|---|
| ExcelJS（原来只有 `cdn.jsdelivr.net`） | 下载到本地 `exceljs.bundle.min.js`（925KB）；`ensureExcelJs()` 按数组顺序试，本地失败才回落 CDN |
| 汇率（jsDelivr / open.er-api / exchangerate-api 三家） | 按源币种缓存 `fx_rates_<from> = { at, rates }`；三家都取不到先用缓存并提示旧汇率；连缓存都没有则填内置参考汇率（标注日期）并提示检查代理，最后才提示手动输入 |
| IP 语言探测 `ipapi.co` | `navigator.onLine === false` 时直接不发（它只是猜语言，没必要为它卡 3 秒） |
| 页面本身 | `sw.js`（Service Worker）预缓存 44 项（22 个页面 + 共享脚本/schema + 2 个库），断网刷新照常打开 |

### Service Worker 的两条规矩
1. **只在真实域名注册**。`localhost` / `127.0.0.1` 一律跳过 —— 那里是开发和 Playwright 跑测试的地方，注册了 SW 之后改文件刷新还是旧缓存，测试也会读到上一次的 HTML。本机想验证离线能力就用 `?sw=1` 强制注册。
2. **改站点内容必须把 `sw.js` 顶部的 `VERSION` 加一**（`trade_doc_v1` → `v2`）。`activate` 会删掉非当前版本的缓存，不加版本用户会一直看到旧页面。

### 离线回归怎么测（`tests/offline.spec.js`，10 例）
- 用 `context.route('**/*')` 拦掉所有非 `127.0.0.1:8123` 的请求，再跑一次 Excel 导出 —— 断言文件 >2KB、文件名带单号、`external` 请求列表为空。这条能直接抓出「又把某个库放回 CDN」。
- 断网状态下打开 CI、切到预览，断言标题/标签/表单都在、无未捕获错误。
- 汇率：用 `context.route` 把三家分别 mock/abort，覆盖主源失败落备用源、jsDelivr 小写键归一化、全部失败用缓存、无缓存用内置参考汇率、请求挂起按超时回退五种情况。
- 断言 localhost 下 `getRegistrations()` 为 0。
- `?sw=1` 注册后检查预缓存条目 >20、含 `common.js` 与 `exceljs.bundle.min.js`，然后 `context.setOffline(true)` 重新打开页面仍能渲染。

---

## 模板 v2（B6 · 2026-11）

### 配置弹窗
- 顶部**搜索框**（`#tmpl-field-search`）按字段标签过滤：命中的 `.tmpl-field-item` 保留，其余加 `.hidden`；整段没有命中就连 `.tmpl-modal-section` 一起隐藏；右侧显示「N 个匹配」。
- **分组标题可折叠**：标题是 `<button class="tmpl-modal-section-title" onclick="tmplToggleSection(this)">`，折叠态给 `.tmpl-modal-section` 加 `.collapsed`，CSS 隐藏 `.tmpl-field-row`。**搜索时会自动展开**，否则结果藏在折叠段落里。
- 标题右侧 `已选/总数`（`tmplUpdateSelCount()`），勾选时实时更新。
- 必填字段用 🔒 + `title`（`tmpl-lock`），不再用红色 `*`。

⚠ **搜索与折叠都只改 class，不重绘 DOM**。重绘会把用户此刻的勾选状态清掉（`tmplSaveFromModal` 是读 DOM 的，重绘等于把用户改动丢了）。

### 工具栏（复制 / 重命名 / 导入 / 导出）
`tmplInjectTools(dt, defaultFields)` 在 `tmplRenderBar()` 末尾注入 `#tmpl-tools`：

| 按钮 | 行为 |
|---|---|
| ⧉ 复制 | `tmplCloneCurrent()`：复制当前模板（内置模板也能复制，得到一个可编辑副本），字段与预览语言一起带过去 |
| ✎ 重命名 | `tmplRenameCurrent()`：仅自定义模板显示，内置模板隐藏 |
| ↓ 导出 | `tmplExportJson()`：**只导出自定义模板**，文件名 `TRADE_doc_templates_<dt>_<日期>.json` |
| ↑ 导入 | `tmplImportPicked()`：校验 `kind === 'templates'` 与 `dt` 一致 → 字段按键名对齐到 `defaultFields`（外来键丢弃）→ 重名加 ` (2)` 后缀 → 一律 `builtIn: false` |

- 按钮用事件委托挂在 `#tmpl-tools` 上一次，按钮自身每次重绘，避免重复绑定。
- 文件选择器 `#tmpl-import-file` 是隐藏 input，导入后清 `value` 以便重复选同一文件。
- **导出不含内置模板**：内置模板由代码里的 `DEFAULT_FIELDS` 生成，每个页面自带；导出去再导回来只会得到一堆同名可编辑副本（实测就这样，很乱）。
- `_tmplNameTaken(data, name)` 会同时比对自定义模板名和内置模板的中英文显示名，避免导入后出现两个「完整版 (默认)」。

### 适用范围
本轮只覆盖 **CI / CQ / CPL / PL** 这 4 个走 `common.js` 的页面。`bill-of-lading.html` 与 `trade-contract.html` 的模板栏是页面内拼字符串重绘的，注入的按钮会被它们自己的 `renderTmplBar()` 冲掉，**故不注入**（测试里有一条断言 BL 没有 `#tmpl-tools`）。要让它们也有这些能力，得先把它们的模板栏改成调用 common.js 的共享实现。

---

## 订单主数据（阶段 C · 1a · 2026-11）

**要解决的问题**：一笔生意要开形式发票、商业发票、装箱单、提单、原产地证，买方信息、品名、数量、唛头、金额要在 6 个页面里重复填 6 遍，改一个数字要回去改 6 次。

### 数据层 `orders.js`
- 独立 key `userKey('orders_v1')`，**绝不碰** `doc_data_<dt>`。回退方式：删掉这个 key 就回到没有订单的状态。
- 订单对象字段是**扁平 camelCase**（`buyerCompany`、`portOfLoading`…），为的是 1b 做预填时直接按键名映射，不用再写一层转换。
- `orderTotals()` 永远按 `qty × unitPrice` 现算，不读任何手存金额（和「合计全自动」同一条原则）。
- `ORDER_DOC_TYPES`：一份订单通常要开的 8 种单据，1b 用它在订单详情里显示「已生成/未生成」。
- 订单数据损坏时按空处理并 `console.warn`，不让整页崩。

### 页面 `orders.html`
- 列表视图（单号 / 买方 / 金额 / 编辑删除）+ 编辑视图（基本信息、买方、卖方、贸易装运、明细表格、备注）。
- 明细表格 11 列：品名 / HS / 数量 / 单位 / 单价 / **件数 / 净重 / 毛重 / 金额 / 唛头** / 删除。
  其中件数、净重、毛重、唛头是 C1d 补的——提单、装箱单、原产地证都要件数和重量，没有这几列，映射表指向的字段永远填不进去。金额列只读，始终按 `qty × unitPrice` 现算。
  列多了用 `.ord-items-wrap` 横向滚动（`min-width: 860px`），不硬压列宽。
- 明细行改动只刷当前行小计与总计，**不重绘整表**（重绘会抢焦点，这个坑 B6 已经踩过一次）。
- 空订单（既没有单号也没有买方公司）不允许保存。
- **加载示例**（`#ord-sample`）：和 19 个单据页一样一键填满表单，但**不自动保存**——订单是主数据，误存代价比单据大。`sampleOrder(isZh)` 的数刻意自洽（1000×3.50 + 500×2.20 = 4600、毛重都大于净重，否则导出体检直接报「毛重 < 净重」，用户会以为示例是错的）。编辑器里已有内容时先 `confirm` 再覆盖；空列表页也有一个入口（`#ord-sample-empty`）。
- 入口两处：首页导航栏「订单」+ 快速操作「订单管理」。

### 字段映射：两级单据链（C1b / C1d / C2）

**实务流程不是"订单直接开出所有单据"。** 订单只是商业意图；发票和装箱单才是最终成交事实；
提单、原产地证、保险单、报关单都是**从发票和装箱单派生**的。硬按订单填，结果是：

| 单据 | 字段数 | 按订单能填 | 按发票+装箱单能填 |
|---|---|---|---|
| 提单 | 34 | 18 | 20（含箱单的重量/尺码/包装） |
| 原产地证 | 18 | **0** | 9 |
| 报关单 | 19 | **0** | 12 |
| 保险单 | 21 | 10 | 12 |

关键在 `invoiceNo`：原产地证和报关单都有这个字段，它只能来自发票。从订单取，
这个字段永远是空的，而用户看不出"为什么空"。

```
订单 ──> 形式发票 / 商业发票 / 装箱单 / 详细装箱单      （一级，DOC_CHAIN level 1）
      ──> 提单 / 原产地证 / 保险单 / 报关单             （二级，level 2，从一级取数）
```

| 表 | 作用 |
|---|---|
| `DOC_CHAIN` | 每张单据的层级、二级单据依赖哪几张一级单据 |
| `ORDER_FIELD_MAP` | 订单 → 一级单据（`buildOrderPrefill` / `startOrderDoc`） |
| `DOC_TO_DOC` | 一级 → 二级（`buildDocPrefillFromSources` / `startDocFromSources`），写法 `'目标字段': 'ci.源字段'` / `'pl.源字段'`（ci = 当前商业发票，pl = 当前装箱单） |

**二级单据的取数原则**：

- 只映射商业性字段：当事人、品名、数量、唛头、重量、尺码、港口、船名。
- `blNo` / `carrierName` / `voyageNo` / `premiumRate` / `declarantCode` 这类运输与行政信息，
  订单和发票里都没有，**任何映射都填不出来**，必须人工填。生成时不会假装有值。
- 装船日期 `shippedOnBoardDate` 不映射：发票的 `dateOfExport` 是出运/开票日期，
  和"实际装船日"在法律上不是同一天。
- 保单金额不代算 CIF 110%，留空让导出的「保单金额为空」体检来提醒。

**UI 上的体现**：

- 订单页单据包分两组。一级 4 张直接可点；二级在缺底稿时按钮禁用，并写明「需先开：商业发票、装箱单」。
- 单据页来源条随层级变化：一级显示「来自订单 PO-xxx」+「回写订单」；二级显示「来自 商业发票 + 装箱单 CI-001 / PL-001」+「重新从底稿取数」。
- 底稿后来改过，来源条会显示「· 底稿已更新」（快照语义，不自动同步）。

**重新取数（`resyncFromSources`）**：只覆盖映射表里的商业字段，覆盖前用 `confirm` 列出会变几个值
（`字段: 旧 → 新`）、明细会变多少处。运输性字段不在映射表里，**天然不会被碰**——这是有测试守着的。

> ⚠ 现在没有"多份单据实例"的概念：每页只有一张当前单据（`doc_data_<dt>`），
> 所以二级只能取"当前这一张"发票/装箱单。同一批货开两张发票分别做提单，现在做不到。

### 回归网（与订单/链路相关）

- `tests/orders.spec.js`（10 例）：订单 CRUD、单据包分两级（一级 4 张可点、二级全拦住）、用订单开商业发票、预填包不匹配不生效、包装单取到唛头与港口。
- `tests/order-writeback.spec.js`（8 例）：来源条、回写带字段与明细、空值不清空、行数不一致不写、快照语义、解除关联、模块缺失自愈。
- `tests/doc-chain.spec.js`（7 例）：无底稿时二级被拦并说明缺什么、有底稿后解锁、原产地证取 invoiceNo/船名/港口、底稿更新提示与重取数只覆盖商业字段、报关单取申报要素、提单公司/联系人不错位、保险单被保险人与受益人、派生单据不给回写。

### 回写与快照语义（C1c）

**「生成 = 快照」**：用订单填出来的单据是**副本**。订单之后怎么改，已生成的单据一律不动——因为单据一旦开了就是对外文件，不能因为后台改了个地址就悄悄变。

反方向（单据 → 订单）必须由人点：

| 入口 | 位置 | 行为 |
|---|---|---|
| 来源条 | 单据页 `#form-container` 上方，`injectOrderBar()` 注入 | 显示「📑 来自订单 PO-xxx（日期生成）」，有「回写订单 / 解除关联」 |
| 回写订单 | `writeBackToOrder()` → `applyDocToOrder()` | 把单据里**有值**的字段写回订单，空的跳过；明细**行数一致**才按序号回写 |
| 解除关联 | `detachOrderFromDoc()` | 清掉 `_orderId` 等绑定字段，单据变成独立的一份 |

两条刻意的保守规则，都是为了防止"回写"变成"破坏"：
1. **空值一律不写** —— 回写是补充订单主数据，不是用一张没填完的单据去清空它。
2. **明细行数不一致就整块跳过** —— 按序号硬套会让品名和数量错位，宁可不动。

绑定字段存在 `doc_data_<dt>` 里：`_orderId` / `_orderNo` / `_orderAt` / `_orderSyncedAt`。它们不参与渲染，导出也读不到，删掉不会影响单据内容。

> ⚠ 19 个单据页都要引用 `orders.js`（`applyDocToOrder` 在里面）。新增页面时别忘了，否则点「回写订单」只会提示「订单模块没加载」。

### 一键整套（F1 · 2026-12）

订单页「单据包」上的四个动作：

| 动作 | 行为 |
|---|---|
| 生成整套（跳过已有） | `generateOrderBundle(order, { overwrite:false })`：已有 `doc_data_<dt>` 的原样保留，只补缺的 |
| 重新生成（覆盖） | 先 `confirm` 列出会被覆盖的单据，再 `overwrite:true` |
| 导出整套 Excel | 一个 workbook、8 个 sheet；装箱单与详细装箱单重名，自动加 ` (2)` 后缀；导出前汇总各单据体检问题，**一次**确认 |
| 打印整套 PDF | 一个打印窗口；隐藏 iframe 逐张加载单据页取 `#preview-content`，拼成 `.bundle-doc` 每张一页；每张补快照 |

生成顺序（写死在 `generateOrderBundle` 里，不能调换）：

1. **一级 4 张**：`buildOrderPrefill` → 合并默认结构 → `autoCalcItem` → 写 `_orderId/_orderNo/_orderAt`；
2. **二级 4 张**：`buildDocPrefillFromSources`（此时读到的就是刚写入的 CI/PL）→ 写 `_srcDocs/_srcRefs/_srcAt`。

**编号兜底**：订单没有独立的发票号字段，一级单据的 `invoiceNo` / `proformaInvoiceNo` 为空时用 `order.no` 补上
（PL/CPL 本来就把 `invoiceNo` 映射到 `order.no`）。不补的话 CI 发票号为空，CO / 保险单 / 报关单会一起空，
导出体检一路报「发票号码为空」。

**失败处理**：每张写后复核（`loadDocData` 拿不到就记 `failed`），单张失败不影响其余；
原因分 `save-failed`（配额等）/ `missing-parents`（底稿缺失）/ `no-mapping`（没有字段映射）。


### 回归网 `tests/orders.spec.js`（10 例）

空态引导 + 新建保存明细（断言金额 3740 = 1000×3.5 + 200×1.2）、刷新持久与编辑、删除要确认（先取消再确认）、空订单被拒、**保存订单不影响任何 `doc_data_*`**、首页两个入口都在；单据包列出 8 张单据且 5 张可填、用订单开商业发票后字段/明细/合计都对且一次性消费、预填包与 URL 订单不匹配时不生效、包装单能取到唛头与港口。

### 回归网 `tests/order-writeback.spec.js`（7 例）

来源条出现、回写带回字段与明细、**空字段不清空订单**、**明细行数不一致不回写**、**快照语义（订单改动不倒灌进已生成单据）**、解除关联、普通打开不冒出来源条。

---



---

## 数据管理（阶段 F2 · 2026-12）

**问题**：单据只存在 `localStorage`，用户看不到有哪些、占多少、有哪些历史版本，也删不掉。
**入口**：首页「数据管理」快捷卡 / 导航「数据」→ `storage.html`。

### 页面结构

| 区块 | 内容 |
|---|---|
| 概览 | 已用字节（UTF-16 估算）/ 5MB；分类表（单据 / 快照 / 元信息 / 订单 / 模板 / 汇率缓存 / 一次性预填 / 设置）；单据、快照、订单、模板计数 |
| 维护 | 导出完整备份、恢复备份、清理一次性预填、清空全部历史、删除全部单据 |
| 单据表 | 19 类单据：编号 / 摘要、最后保存、数据大小、历史条数 / 体积、打开 / 历史 / 导出 / 删除 |
| 历史 | 每张单据展开：时间、编号、大小、**只读预览**、查看 JSON、恢复为当前、导出、删除、清空 |

### 快照只读预览（`?snapshot=<id>`）

历史快照的「预览」会新开一个 `<单据页>?snapshot=<id>`：

- 把快照数据装进页面的 `data`，切到预览标签；**不写 localStorage、不产生新快照**；
- 表单全部禁用，编辑/历史标签、导出 PDF/Excel 按钮隐藏（避免误改或重复导出）；
- 顶部黄色横幅标明「只读预览 · 历史快照 <ref> · 时间」，并提供「恢复为当前单据」与「返回数据管理」；
- 快照不存在/已删除时提示后回到 `storage.html`。
- 实现：`common.js` 的 `applySnapshotPreview()`（load 时执行）、`injectSnapshotBanner()`、`restorePreviewSnapshot()`；`switchTab()` 在预览模式下强制停在 preview。

### 删除 / 恢复规则（硬约束 19）

- 删当前数据 = `doc_data_<dt>` + `doc_meta_<dt>`；默认**保留** `doc_snapshots_<dt>`；
- 只有选「数据 + 历史」才删快照；「删除全部单据」里也可以勾选是否连历史；
- 订单、模板、汇率缓存、设置、其他单据**永不受影响**；
- 恢复快照 = 覆盖当前 `doc_data`（`saveDocData` 更新 meta），快照保留；
- 所有删除 / 恢复都有 confirm，文案写清删什么、保留什么、释放多少。

### 容量

- 字节口径 `2 * (key 长度 + value 长度)`；容量条按浏览器常见 **5MB** 估算，≥80% 显示警告（首页也会提示）。
- 真实配额以写入失败为准：`saveDocData` / `saveSnapshots` 捕获 `QuotaExceededError` 时 toast 提示并置 `window.__storageFull`。
- 历史快照每类最多 50 条（`addSnapshot` 截断），数据管理页能看到条数与体积。

### 顺带修复

- `addSnapshot` 补 `_createdAt`；`getDashboardStats().monthExportCount` 同时认 `_createdAt` 与 `exportedAt`，首页「本月导出」不再永远为 0。

### 已知限制

- 删除时如果另一个标签页正开着该单据，那个页面继续编辑会把数据写回；删除后建议刷新该页（F2 不做跨标签锁）。
- 快照是导出时的数据副本，查看只提供 JSON；要看版式需「恢复为当前」后打开单据。

## 统一引擎试点（阶段 C3 · 2026-11）

**目标**：现在是 19 份 `renderForm` + 19 份 `renderPreview`（约 6000 行内联脚本），
加一种单据要复制一个页面再写 300 行渲染。引擎 = 每页一份字段描述（schema）+ 一份通用渲染器。

**试点范围（刻意收窄）**：

| | 状态 |
|---|---|
| 商业发票的**表单**（Edit 页） | ✅ 由 `doc-engine.js` 渲染（**默认生效**） |
| 装箱单的**表单**（Edit 页） | ✅ 同上，第二页验证通用性 |
| 形式发票的**表单**（Edit 页） | ✅ 同上，第三页 |
| 详细装箱单的**表单**（Edit 页） | ✅ 同上，第四页（结构最复杂） |
| 商业报价单的**表单**（Edit 页） | ✅ 同上，第五页 |
| 销售合同的**表单**（Edit 页） | ✅ 同上，第六页 |
| 保险单 / 原产地证 / 报关单（Edit 页） | ✅ 同上，第七～九页（这三页没有模板系统，字段无条件渲染） |
| 受益人证明 / 熏蒸证明 / 检验证明（Edit 页） | ✅ 同上，第十～十二页（只有检验证明有明细表） |
| 提单（Edit 页） | ✅ 同上，第十三页（**唯一有两张重复表**：货品明细 + 集装箱） |
| 发货人委托书（Edit 页） | ✅ 同上，第十四页（阶段 E · 2026-12：**海运 / 空运模式 Tab** + 两张明细表） |
| 成本估算（Edit 页） | ❌ **不接入**：五种运输模式 × 多级成本表 + 计算列 + 小计行，是表格计算不是普通表单，见下 |
| 商业发票的**预览**（Preview 页 → PDF/打印） | ❌ **完全不碰**，仍走页面原代码 |
| 其它页面（4 个工具 + 订单页） | ❌ 不动 |

**2026-12-02 E3 起：没有开关。** 旧 `renderForm` 已从 14 页删除，引擎是表单的唯一实现；`?legacy=1` / `?engine=0` 不再是退路。表单结构由 `tests/_fixtures/engine-structure.json` 锁定（改结构要跑 `node tests/_update-engine-structure.js` 并 review diff）。

**为什么只做表单**：预览就是导出模板，用户是按业务要求逐个调过的版式。
只要预览代码不动，导出在物理上就不可能变化 —— 这比"重构后声称没变"可靠。
以后接管预览时，必须用**金标准 HTML 快照**做门禁（`tests/_fixtures/ci-preview.html`，
新旧预览的 `outerHTML` 逐字符相等才算过）。

**文件**：

| 文件 | 作用 |
|---|---|
| `doc-engine.js` | 通用渲染器。输入 schema + 上下文（data / isFld / setter / 合计函数），输出表单 HTML |
| `schema-commercial-invoice.js` | 商业发票的字段描述：4 个分区 + 11 个明细列 + 声明签名区 |
| `schema-packing-list.js` | 装箱单：3 个分区 + 9 个明细列 + 备注 + 签名（sectionsAfter） |
| `schema-proforma-invoice.js` | 形式发票：3 个分区 + 8 个明细列 + 声明签名（alwaysShow、只读金额列） |
| `schema-commercial-packing-list.js` | 详细装箱单：整宽地址 + 两列运输区 + 15 列明细 + summary（合计/备注/签署合一） |
| `schema-commercial-quotation.js` | 商业报价单：Logo 受开关控制 + 列宽百分比 + 自绘四宫格合计 |
| `schema-trade-contract.js` | 销售合同：整宽条款 + 两列带 h4 的签署块（signatureBlocks） |
| `schema-insurance-policy.js` / `schema-certificate-of-origin.js` / `schema-customs-declaration.js` | 保险单 / 原产地证 / 报关单：整页 `alwaysShow`（无模板系统），报关单合计在明细卡片内 |
| `schema-beneficiary-certificate.js` / `schema-fumigation-certificate.js` / `schema-inspection-certificate.js` | 受益人 / 熏蒸 / 检验证明：无明细或 6 列明细，均无合计 |
| `schema-bill-of-lading.js` | 提单：5 个信息分区 + 货品明细 + **集装箱第二张表**（`extraTables`）+ 汇总与签发 |
| `schema-shipper-letter-instruction.js` | 发货人委托书：4 个共享信息区 + **模式 Tab（`modes`）** + 两张明细表（`items.rowsPath`）+ 两套汇总 |
| `tests/_fixtures/ci-preview.html` | 商业发票预览金标准快照（3718 bytes），守住"导出不许变" |
| `tests/_fixtures/pl-preview.html` | 装箱单预览金标准快照（3387 bytes） |
| `tests/_fixtures/sli-preview.html` | 发货人委托书预览金标准（5018 bytes） |
| `tests/_fixtures/engine-structure.json` | **表单结构基线**：14 页的字段名 / setter / 分区 / 明细列 / 行数 / 合计（SLI 海运、空运各一份） |
| `tests/_engine-structure.js` | 结构提取器；各页 spec 用 `toEqual` 与基线逐项比较 |
| `tests/ci-engine.spec.js` | 5 条：结构基线 / 编辑能存 / 预览金标准 / 模板弹窗 / 币种下拉 |
| `tests/engine-sli.spec.js` | 4 条：海运+空运结构基线、预览金标准、存取/Tab/明细/合计 |

**结构基线的判定口径**（`tests/_engine-structure.js`）：字段数量、每个字段的 `onchange`、
setter 名字集合、字段名、分区标题与顺序、h4 小节、明细列/行数、合计文本、只读/文件输入/整宽/横向滚动 ——
与 `engine-structure.json` 逐项相等。不比较 HTML 字符串，因为表单的空白与属性顺序不影响使用，预览才要求逐字符。

**已知差异（历史）**：原页面声明区块曾有一处多余的 `</div></div>`（浏览器自动纠正），
引擎输出的是结构正确的 HTML；旧实现删除后这条差异随之消失。

### 第二页证明的通用性（装箱单）

两张页面的结构差异很大，引擎都表达出来了 —— 否则只能算"为 CI 定制"：

| 差异点 | 商业发票 | 装箱单 | schema 里的表达 |
|---|---|---|---|
| Logo 区 | 有 | 无 | `logo: true/false` |
| 分区标题 | 纯字符串 | 走页面 `fB(zh,'')` | `ctx.titleFn` |
| 明细表头副标题 | 有 `.col-label-cn` | 没有 | `items.subLabel: false` |
| 描述框高度 | rows=3 | rows=2 | `items.textareaRows` |
| 合计位置 | 明细卡片**外** | 卡片**内**（`renderPlTotals` 依赖此位置） | `items.totalsInside` |
| 数字列对齐 | 按列类型推断 | 逐列指定（件数居中、重量右对齐） | 列上的 `align` |
| 备注 | 有标签、在声明区 | 无标签、整宽文本域 | `textareas[].{zh:'', wide:true}` |
| 签名 | 与声明同区 | 备注**之后**独立成区 | `sectionsAfter` |

实测（示例数据，与结构基线一致）：字段 37 个 / setter `[_plItem,_plSet]` /
分区 6 个（发货人、收货人、装运信息、货品明细、备注、签名）/ 明细 11 列 /
合计「总件数70 总净重205.00 总毛重235.00 总体积3.70 CBM」。

### 第 3–4 页：形式发票 + 详细装箱单

这 4 张单据的表单都由同一份引擎渲染：

| 单据 | 结构特点 | 引擎新增能力 |
|---|---|---|
| 形式发票 PI | Logo 是页面自己一套 markup；卖方/买方/发票信息**不受模板控制**；金额列只读 | `ctx.logoBlock`、`alwaysShow`、`items.ignoreVisibility`、列级 `readonly` |
| 详细装箱单 CPL | 地址横跨两列；运输区是**两列布局**；15 列要横向滚动；合计/备注/签署合成一块 | `f.full`、`sec.twoCol` + `groups`、`items.scrollX`、`summary` 复合块 |

实测（示例数据，与结构基线一致）：

- PI：字段 39 / setter `[_piItem,_piSet]` / 6 个分区 / 9 列明细 / 合计「总数量700 总金额2910.00」/ 只读 2 个 / 文件输入 1 个
- CPL：字段 51 / setter `[_plItem,_plSet]` / 4 个分区 / 17 列表头 / 合计「总件数90 总净重310.00 总毛重345.00 总体积0.180 CBM」/ 整宽字段 2 个 / 横向滚动 ✓

四份预览金标准（CI 3718 / PL 3387 / PI 2553 / CPL 4535 bytes）都在
`tests/_fixtures/`，逐字符比对 —— 导出模板始终没被碰过。

### 第 13 页：提单 —— 唯一有两张重复表的单据

提单逼出了引擎最后一项能力：**第二张重复表**。

| 表 | 数据键 | 增删 | 单元格 setter |
|---|---|---|---|
| 货品明细 | `d.items` | `_blAddItem` / `_blRemoveItem` | `_blItem` |
| 集装箱信息 | `d.containers` | `_blAddContainer` / `_blRemoveContainer` | `_blContainerItem` |

用 `s.extraTables` 表达：一张表只需声明数据键、列、增删函数名和 setter 名。
另外顺带支持了声明区里的三件小事：斜体文本域（大写件数）、
自定义 placeholder、以及单行 input（运费支付地）。

实测（示例数据）：字段 52 / 3 种 setter / 8 个分区 / 两张表（7 列×2 行、6 列×1 行）/
合计「总件数70 总毛重235.00 KG 总体积3.700 CBM」/ 斜体 1 处 / placeholder 1 个 —— 与结构基线一致。


### 转正（2026-12-01）与退场（2026-12-02 E3）

引擎先转正为默认，再由 **E3 删掉 14 页的旧 `renderForm`**，成为表单的唯一实现：

| 阶段 | 状态 |
|---|---|
| 转正（2026-12-01） | 默认引擎，`?legacy=1` 作为自救开关保留 |
| 退场（2026-12-02 E3） | 旧实现删除，`?legacy=1` / `?engine=0` 移除；结构等价测试换成**结构基线**（`engine-structure.json`），行为/预览/字段契约测试全部保留 |

**转正当场抓出三个真 bug**，都是以前"两种模式各自都对"时看不出来的：

1. **串键**（最严重）：报价单的条款字段真实键是 `termsAndConditions`、详细装箱单是
   `packingRemarks`，而 schema 里写成了 `terms` / `remarks`。旧实现下用户输入正常，
   引擎下会写进另一个键 —— **数据会静默分裂**。字段契约基线测试直接报了错。
2. **币种下拉变成空**：引擎里写 `window.CURRENCIES`，但 `CURRENCIES` 在 `common.js`
   里是 `const` 声明，**不会挂到 window 上** → 拿到 `undefined` → 下拉零选项。
3. **CI 的两个 placeholder 丢了**：`公司名称` / `联系人姓名`，schema 没写，
   导致按 placeholder 定位的测试超时（也说明 schema 漏抄了原有的 UI 细节）。

对应的加固：
- 所有引擎测试现在都比 **字段名**（从 `onchange` 里抽），不再只比数量 ——
  数量相同、setter 同名、但键不同的情况，以前是漏网的。
- 新增一条"币种下拉与旧实现逐项一致"的回归测试（双语）。

### 第十四页：发货人委托书（阶段 E · 2026-12-02）

这一页和前面 13 页的形状不同：**海运 / 空运两个模式**，两套字段、两张明细表、两套汇总。

引擎为此新增三件事（只在新 schema 里使用，其余 13 页的行为一行未动）：

| 能力 | 用途 |
|---|---|
| `modes` | Tab 栏 + 当前模式的 `sections` / `items` / `totalsHtml` + 卡片内 `footer`；`dataPath` 把 `data.sea` / `data.air` 合并成字段取值来源 |
| 字段级 `onchange` | 两个模式的 setter 不同（`_sliSetSea` / `_sliSetAir`）；布尔下拉需要 `this.value==='true'`；空运货币要顺带 `_sliCalcTotals();renderForm()` |
| `items.rowsPath` / `call` / `remove` | 两张表分别绑 `sea.items` / `air.items`，setter 多一个 mode 参数：`_sliItem('sea', idx, field, value)` |

**验证结果**：

- 海运 55 个字段、空运 60 个字段；字段名、`onchange`、label、`h3`/`h4` 标题、表头、行数、合计文本与**结构基线**逐项一致（`engine-structure.json` 里海运、空运各一份）；
- 转引擎时，两种模式与原旧实现的整页截图 **SHA256 逐字节相同**（`test-results/sli-sea-*.png`、`sli-air-*.png`）；
- 预览金标准 `tests/_fixtures/sli-preview.html` 逐字符相等；
- 行为用例（字段保存 / Tab 切换 / 明细增删 / 合计 / 布尔 / 货币重算 / 刷新保持）全绿。

**已知遗留（旧实现就有，本次原样保留）**：海运「付款条款」读的是顶层 `d.paymentTerms`，
写的却是 `data.sea.paymentTerms` —— 改了不会回显。转引擎时保持等价，没有顺手改，
避免在同一个提交里混进行为变更。

### 成本估算为什么没接

不是"字段多"，而是**形状不对**：

- 5 个运输模式 × 4 个成本段 × 每段一张 11 列表（币种下拉、`totalCost` / `totalSell` 计算列、毛利列、**小计行**）；
- 外加汇率表（下拉 + 数字 + 删除）、折算人民币的自定义合计区；
- 引擎的 `sections` / `items` 是"普通表单 + 一张明细表"，要表达它得再加一套**表格计算**能力
  （多表 / 计算列 / 小计行 / 行内下拉），schema 会比现在 230 行的 `renderForm` 更长、更难读。

**结论：不接入**，保留手写实现。这条判断写进了 [CLAUDE.md](../../CLAUDE.md) 硬约束 17，
避免以后反复尝试同一条路。