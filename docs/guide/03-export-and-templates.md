# TRADE_doc — 导出管线、模板数据模型、语言与主题

> 本文件由原 `CLAUDE.md` 拆分而来（原文 869 行 / 69KB，超过工作区指令预算 65536 字节会被截断）。
> 内容为**原样搬迁**，没有改写，只在开头加了这一行说明。
> 导航见 [CLAUDE.md](../../CLAUDE.md)；硬约束与常用命令也在那里。
> 正文里的「见上文 / 见下文」沿用原 `CLAUDE.md` 的顺序，跨章请用下面的导航链接。
> 上一章：[02-features-core.md](02-features-core.md) · 下一章：[04-engineering.md](04-engineering.md)

## 导出与周边能力

### PDF 导出（两条路径，2026-11 起以矢量为主）

| 函数 | 用途 |
|------|------|
| `doExportPdf(dt, data, previewElId)` | **「导出PDF」按钮**的入口，是个 dispatcher：默认走 `exportPdfVector()`，`localStorage.pdf_mode='raster'` 时走 `doExportPdfRaster()` |
| `exportPdfVector(dt, data, previewElId)` | 矢量路径：`switchTab('preview')` → 取 `#preview-content` 的 **outerHTML** → 新窗口写入 `buildPrintDocument()` → 自动打印 |
| `buildPrintDocument(dt, data, contentHtml)` | 唯一的打印文档生成器：`<title>`（决定 PDF 默认文件名）、common.css、A4 `@page`、`thead` 重复、行不断页、固定页脚、顶部提示条 |
| `doExportPdfRaster(dt, data, previewElId)` | 位图路径（html2pdf 整页截图，排版与预览 100%；文字不可选），由预览页注入的「图片版 PDF」按钮调用 |
| `window._exportPdf()` | 「打印」按钮：同样走 `buildPrintDocument()`，只是不写快照 |
| `injectPdfExtras()` | 在 `#panel-preview .action-bar-right` 注入「图片版 PDF」按钮（幂等）；由 `renderAll()` 调用，19 个页面都不用改 HTML |

- 矢量 PDF = 浏览器打印：用户在打印对话框选「另存为 PDF」。文字可选中/可搜索，A4 正常分页。
- **页边距分两半保证**（2026-11 修正）：
  - **左右** → `.print-doc{padding:0 13mm}`。原因：`Microsoft Print to PDF` 这类系统虚拟打印机**忽略 CSS `@page` 的 margin**，实测导出的 PDF 左右留白 0mm、内容顶到纸张边缘；padding 是布局，任何驱动都照做，且横向 padding 对每一页都生效。
  - **上下** → `@page{margin:12mm 0}`。元素 padding 只作用于第一页/最后一页，撑不出每页留白，所以纵向必须交给 @page。
- **页码由浏览器提供**：Chrome 的打印对话框勾选「页眉和页脚」才有页码（CSS `@page` 的 margin box 计数器 Chrome 不支持，别去试）。
- 页脚：屏幕上走正常文档流（固定定位会压住最后一行），`@media print` 里改成 `position:fixed` —— Chrome 打印会逐页重复 fixed 元素且不占分页，既不压正文也不产生「只有页脚的孤页」。
- 相关开关：`setPdfMode('raster'|'vector')`、`setPdfAutoprint(false)`（改成先预览、用户自己 Ctrl+P）；对应 `localStorage.pdf_mode` / `pdf_autoprint`。
- ⚠ **打印内容必须传 `outerHTML`**：`doExportPdf` 收到的 `previewElId` 往往是 `preview-content`（`.invoice-preview` 元素本身），取 `innerHTML` 会把外层类名丢掉，打印窗口整页无样式。
- ⚠ 打印 CSS 已针对 `.print-doc table.items` 覆盖了屏幕用的 `word-break: break-word` 和 10px padding，否则窄列会把 `Carton` 切成 `Carto/n`。
- ⚠ **系统虚拟打印机（Microsoft Print to PDF / 各类 PDF 打印机驱动）**：除了丢页边距，它还会把整个页面转成描边路径 —— 实测 PDF 里 `Tf/Tj` 计数为 0、字体表为空，文字完全不可搜索。提示条已明确引导用户选「另存为 PDF」并说明这个坑。

`html2pdf.bundle.min.js` 是**本地文件**，不是 CDN，页面通过 `<script src="html2pdf.bundle.min.js">` 引入（只有位图路径和降级才用）。

### 导出前自检（钩子本身）

- 规则内容与调用链见上文「保存反馈与导出体检（B2）」；这里只记两条坑。
- ⚠ `doExportPdf()` 的顺序是**先 `switchTab('preview')` 重渲染、再取 `#preview-content`**；先取元素会拿到被替换掉的游离节点，导出空白或旧内容。
- 检查发生在「开打印窗口之前」：取消就完全不会打开新窗口，也不会写快照。

### Excel 导出
- `excel-export.js` 导出 `doExportExcel(dt, data)`（第 1417 行），内部 `switch(dt)` 分派到 19 个 `_renderXxx(wb, data)` 渲染器（商业发票、报价单、装箱单、合同、提单、成本估算、SLI 等各一份）
- 依赖 `exceljs@4.4.0`：**本地 `exceljs.bundle.min.js` 优先**，本地加载失败才回落 CDN（`ensureExcelJs()`）
- 每个单证页面有 `#btn-excel` 和 `#btn-excel-preview` 两个按钮，均绑定 `doExportExcel(DT, data)`
- 新增单证页面时，必须同时补一个 `_renderXxx` 和 `switch` 分支，否则导出落到 `default` 的兜底逻辑

### 备份 / 恢复
- `backupTRADE_docData()`（common.js:2710）：把整个 localStorage 导出为 `TRADE_doc_backup_YYYY-MM-DD.json`（2026-11 由 `tradekit_` 前缀改名）
- `restoreTRADE_docData(file)`（common.js:2732）：确认后 `localStorage.clear()` 再全量写入，最后 `location.reload()`
- 首页「快速操作 → 导出数据」调用 `backupTRADE_docData()`；旁边的「恢复备份数据」选文件后调用 `restoreTRADE_docData(file)`（全量覆盖，先 confirm 再 reload）。回归见 `tests/backup.spec.js`
- **数据管理页（`storage.html`，F2）**提供同一对入口，并额外支持按单据导出 JSON、单条快照导出、删除/恢复；完整备份仍是**全量 localStorage**（包含所有 `user_*` 命名空间），恢复会覆盖当前全部数据。

### 首页工作台（index.html）
- `getDashboardStats()`（common.js:1504）：统计文档数、本月生成数、模板数、本月导出数
- `DOC_CARDS`（common.js:148）：19 张工具卡片数据，分三组渲染（单证生成 / 实用工具 / 物流与认证）
- AI 指令栏：`handleAiCommand(input)` → 命中关键词就跳转；描述里带数据（单号/买方/数量/单价/币种/日期/港口）时走 `handleAiGenerate()` 本地解析，见下节
- `handleAiGenerate()` 曾经在 main 分支**没有被定义**，配了 `ai_config.apiKey` 按回车必抛 `TypeError`。2026-11-30 已补上（本地规则版，不联网）

### AI 预填

**两个写入方，一个消费方：**

| 写入方 | 触发 | 数据来源 |
|---|---|---|
| 订单页「用订单填这张」 | `startOrderDoc()`（`orders.js`） | 订单主数据 + `ORDER_FIELD_MAP` |
| 首页 AI 指令栏 | `handleAiGenerate()`（`common.js`） | 本地正则解析用户这句话 |

- 订单走 `userKey('order_prefill_' + dt)` + `?order=<id>`，由 `applyOrderPrefill()` 在 `window.load` 消费；
- AI 走 `userKey('ai_prefill_' + dt)`，由页面 `init()` 里的 `loadAiPrefill()` 消费。
- 两者都**只在页面还没有存档数据时生效**，消费后删除（一次性）。
- ⚠ **`showAiSuggestion()` 必须延后插入**：`init()` 里调用它时 `renderAll()` 还没跑，同步插入会被 `renderForm()` 的 `innerHTML` 冲掉。2026-11-30 之前就是这样，那条「AI 已填入」提示从来没显示过；现在用 `setTimeout(0)` 推到渲染之后。

#### 本地解析版 `handleAiGenerate()`

**不联网**，纯前端正则：`aiParseOrderDraft(text)` 抠出单号、买方、品名、数量、单价、币种、日期、港口 → `buildOrderPrefill()` 复用订单那张字段映射表 → 写 `ai_prefill_<dt>` → 跳转。

- 为什么不做真模型调用：纯静态站把 API key 放 `localStorage` 等于明文；要做就得后端代管 key。
- 认不出的部分**明说没认出来**，不编造；一个字段都没认出时只导航 + 提示。
- 明细行要在这里先跑一次 `autoCalcItem()`，否则 CI 的 `totalValue` 是空、合计显示 0。
- 已知边界：买方名里带数字会被截断（`买方 3M公司` → `3M公司` 可能被切），公司名很少这样写，暂不处理。

---

## 模板数据模型

```javascript
// localStorage key: userKey(DT + '_templates_v1')，如 'user_xxx_commercial_invoice_templates_v1'
{
  currentTemplateId: 'tmpl_default',
  previewLang: 'zh',
  templates: [
    {
      id: 'tmpl_default',
      name: '完整版 (默认)',
      builtIn: true,                // 内置模板不可删除、不可改名
      previewLang: 'zh',
      fields: {
        'shipper.company': 'required',  // 必填，不可取消
        'shipper.address': 'required',
        'shipper.name': true,          // 显示
        'items.marks': 'required',
        'items.description': 'required',
        'totals.weight': false,        // 隐藏
      }
    }
  ]
}
```

### common.js 模板系统函数
| 函数 | 用途 |
|------|------|
| `ensureTmplData(dt, defaultFields)` | 确保模板数据存在 |
| `migrateTmplData(dt, defaultFields, customizer)` | 迁移旧模板数据（添加新字段） |
| `getCurrentTmpl(dt, defaultFields)` | 获取当前模板 |
| `setCurrentTmpl(dt, id, defaultFields)` | 设置当前模板 |
| `getTmplPreviewLang(dt, defaultFields)` | 获取模板预览语言 |
| `isFieldVisible(dt, key, defaultFields)` | 判断字段是否可见 |
| `isFieldRequired(dt, key, defaultFields)` | 判断字段是否必填 |
| `saveNewTmpl(dt, name, fields, previewLang, defaultFields)` | 保存新模板 |
| `updateTmpl(dt, id, updates, defaultFields)` | 更新模板（跳过 `builtIn`） |
| `deleteTmpl(dt, id, defaultFields)` | 删除模板（跳过 `builtIn`） |
| `tmplRenderBar(dt, defaultFields)` | 渲染模板工具栏 |
| `tmplRenderModal(dt, fieldMeta, sections, sectionLabels, defaultFields, sectionFilter)` | 渲染配置弹窗 |
| `tmplSaveFromModal(dt, defaultFields)` | 从弹窗保存；内置模板改为引导「另存为新模板」 |
| `tmplSetupEvents(dt, defaultFields, tmplConfig)` | 绑定模板事件 |
| `tmplAskName(defaultValue, opts)` | 页面内命名弹窗（替代 `window.prompt`），返回 `Promise<string\|null>` |
| `tmplCollectFields(tmpl, defaultFields)` | 合并「模板字段 + 弹窗当前勾选」（弹窗未打开时不读 DOM，避免读到残影） |
| `tmplSaveAsNewFromModal(dt, tmpl, defaultFields, previewLang)` | 内置模板保存时的「另存为新模板」流程 |

> **内置模板（`builtIn: true`）是只读的**：`tmplSaveFromModal()` 遇到 builtIn 会引导另存为新模板，不再静默忽略；`migrateTmplData()` 只补缺失字段、不覆盖已有值（旧实现会把 builtIn 重置回默认值，导致「保存成功 → 刷新就回滚」）。
> **新建模板继承当前模板字段**：`btn-tmpl-new` 用当前模板的 `fields` 作为初始值（旧实现把所有非必填置 `false`，新建后表单只剩必填项）。
> **注意 `bill-of-lading.html` / `trade-contract.html`** 的模板工具栏与保存是页面内自定义实现，仍走 `_saveCurrTmpl()` / `_doSaveTmplFromModal()`，行为与 common.js 这套不同。

---

## 语言 & 主题

### 语言检测优先级
1. `localStorage.getItem('app_lang')` — 用户手动选择
2. `localStorage.getItem('app_geo_lang')` — IP 地理探测结果（异步）
3. `navigator.language` — 浏览器语言

### 语言切换
```javascript
function toggleLang() {
  // 在 common.js 中定义，由 #lang-btn 调用
}
```

### 主题
```javascript
function isDark() { return localStorage.getItem('app_theme') === 'dark'; }
function applyTheme() {
  const dark = isDark();
  document.documentElement.classList.toggle('dark', dark);  // 使用 classList，不是 data-theme
  return dark;
}
```

---

