# TRADE_doc — 架构与页面模型

> 本文件由原 `CLAUDE.md` 拆分而来（原文 869 行 / 69KB，超过工作区指令预算 65536 字节会被截断）。
> 内容为**原样搬迁**，没有改写，只在开头加了这一行说明。
> 导航见 [CLAUDE.md](../../CLAUDE.md)；硬约束与常用命令也在那里。
> 正文里的「见上文 / 见下文」沿用原 `CLAUDE.md` 的顺序，跨章请用下面的导航链接。
> 下一章：[02-features-core.md](02-features-core.md)

## 项目概述

TRADE_doc 是免费开源的外贸单证生成工具，19 个页面（15 种贸易单证 + 4 个实用工具），中英双语，支持 PDF 与 Excel 导出。

- **线上地址：** （待申请新域名后补充。旧域名 `tradekit.treedeep.cn` 已于 2026-07-12 的 `29cc46a` 提交中从全站移除：canonical / hreflang / og:url / JSON-LD / GoatCounter 埋点一并删除；该域名现已无法访问）
- **仓库：** https://github.com/chenzhang9240-a11y/TRADE_doc
- **技术栈：** 原生 HTML/CSS/JavaScript — **纯前端、无构建工具、无框架、无后端**
- **PDF 导出：** 默认矢量（`exportPdfVector()` → 浏览器打印 → 「另存为 PDF」，文字可搜索）；位图（`html2pdf.bundle.min.js` + `doExportPdfRaster()`）保留为预览页的「图片版 PDF」
- **Excel 导出：** `excel-export.js` + `exceljs@4.4.0`（**本地 exceljs.bundle.min.js**，CDN 仅作兜底）→ `doExportExcel()`
- **数据存储：** 浏览器 `localStorage`，不上传服务器。Key 使用 `getUserId()` 前缀（如 `'user_xxx_'`）
- **许可证：** MIT
- **当前目录：** `c:\Users\chenz\Documents\GitHub\TRADE_doc`
- **测试：** Playwright 回归 237 例（`tests/`，2026-11 阶段 B 建立），`npx playwright test` 一条命令跑完约 6 分钟

---

## 文件结构

```
TRADE_doc/
├── index.html                   10KB  # 首页工作台（统计 + AI 指令栏 + 工具网格 + 最近文档 + 备份/恢复）
├── orders.html                  15KB  # 订单管理（订单主数据 + 两级单据包 + 一键整套）
├── storage.html                 7KB   # 数据管理（存储占用 / 单据 / 历史快照 / 删除恢复）
│
├── commercial-invoice.html      55KB  # ★ 商业发票 — 模板系统参考实现（最完整）
├── trade-contract.html          50KB  # ★ 外贸合同 — 模板系统（自定义实现）
├── bill-of-lading.html          53KB  # ★ 提单 — 模板系统（自定义 renderTmplBar/Modal）
├── commercial-quotation.html    42KB  # ★ 商业报价单 — 模板系统
├── commercial-packing-list.html 37KB  # ★ 详细装箱单 — 模板系统
├── packing-list.html            35KB  # ★ 装箱单 — 模板系统
│
├── shipper-letter-instruction.html 52KB # ◆ 发货人委托书 — 唯一的无模板系统文档页
│
├── cost-estimation.html         41KB  #   ◇ 成本估算单
├── certificate-of-origin.html   23KB  #   ◇ 原产地证明
├── proforma-invoice.html        23KB  #   ◇ 形式发票
├── insurance-policy.html        21KB  #   ◇ 保险单
├── customs-declaration.html     21KB  #   ◇ 报关单
├── inspection-certificate.html  21KB  #   ◇ 检验证书
├── fumigation-certificate.html  19KB  #   ◇ 熏蒸证书
├── currency-converter.html      18KB  #   ◇ 汇率换算
├── beneficiary-certificate.html 17KB  #   ◇ 受益人证明
├── invoice-number.html          17KB  #   ◇ 发票编号生成器
├── payment-calculator.html      17KB  #   ◇ 付款条款计算器
├── shipping-mark.html           17KB  #   ◇ 唛头生成器
│
├── common.js                   198KB  # ★ 共享逻辑（3632 行）
├── common.css                   60KB  # ★ 共享样式（1233 行，含深色主题、移动端、打印样式）
├── excel-export.js              71KB  #   Excel 导出（1634 行，每种单证一个渲染器）
├── orders.js                    28KB  #   订单数据层 + 两级单据映射（625 行）
├── doc-engine.js                27KB  #   统一表单引擎（499 行，14 页共用）
├── schema-*.js                  ~6KB  #   14 份字段描述（每页一份：分区/字段/明细列/合计，含模式 Tab）
├── exceljs.bundle.min.js      925KB  #   ExcelJS 4.4.0 本地副本（离线导出 Excel）
├── html2pdf.bundle.min.js     906KB  #   图片版 PDF 库（默认走浏览器矢量打印）
├── sw.js                        3KB  #   Service Worker（离线缓存，仅真实域名注册）
│
├── llms.txt / llms-full.txt           #   供 LLM 抓取的项目说明
├── robots.txt                         #   站点爬虫规则
├── AGENTS.md                          #   其他 AI 助手的项目约定（与 CLAUDE.md 内容相近）
├── CLAUDE.md                          #   本文件
├── README.md                          #   面向使用者的项目文档
├── LICENSE                            #   MIT
├── package.json / package-lock.json   #   仅含 @playwright/test 依赖，无构建脚本
├── .gitignore
├── .github/workflows/                 #   CI（GitHub Actions 跑全量回归）
├── docs/superpowers/                  #   specs/ 设计文档、plans/ 实施计划与设计稿、sdd/ 任务报告
├── docs/guide/                        #   本目录：CLAUDE.md 拆分后的五章
├── docs/archive/                      #   旧 AGENTS.md 归档
└── node_modules/                      #   未跟踪（已加入 .gitignore，勿提交）
```

**页面文件大小参考：** 模板系统页面 35-55KB，简单页面 17-23KB

---

## 页面分类

### ★ 模板系统页面（6 个）
| 页面 | DT 值 | 特点 |
|------|-------|------|
| commercial-invoice | `commercial_invoice` | 参考实现，字段最全，**使用 common.js 共享函数** |
| commercial-quotation | `commercial_quotation` | 有 logo section 条件过滤 |
| commercial-packing-list | `commercial_packing_list` | 标准实现 |
| packing-list | `packing_list` | 标准实现 |
| trade-contract | `trade_contract` | **自定义实现** — 与 common.js 行为不同 |
| bill-of-lading | `bill_of_lading` | **自定义实现** — 自带 `renderTmplBar()` / `renderTmplModal()`，`setupTmplEvents()` 是空函数，但字段判定走 common.js 的 `isFieldVisible` / `isFieldRequired` |

**TC 与标准实现的关键差异：**
- `doSaveTmplFromModal()` **不检查** `builtIn`，可以保存内置模板的字段
- `btn-tmpl-new` 处理函数**不会自动打开**配置弹窗（CI/CQ/CPL/PL 通过 common.js 自动打开）
- 预览语言的 radio 使用内联样式而非 `.tmpl-preview-lang` 类
- `autoCalc` 有独立的 TC 版本（`autoCalcTC()`）

> 历史说明：2026-07 之前 BL 无模板系统，早期文档将其归为「独立架构页面」。现已改造为模板页面，但实现是页面内自定义的。

### ◆ 独立架构页面（1 个）
| 页面 | 特点 |
|------|------|
| shipper-letter-instruction | 复杂多 Tab 结构（海运/空运），数据对象深层嵌套，**无模板系统** |

### ◇ 简单页面（12 个）
这些页面 **没有模板系统**，结构简单：
- 共用的 `init()` 模式（含 AI 预填分支）：
  ```javascript
  function init() {
    applyTheme(); injectPageFaq();
    var s = loadDocData(DT);
    var p = loadAiPrefill(DT);
    if (p && !s) {
      data = mergeAiFields(getDefaultDoc(DT), p.fields);
      saveDocData(DT, data);
      localStorage.removeItem(getUserId() + '_ai_prefill_' + DT);
      showAiSuggestion(p.suggestion);
    } else { data = s ? s : getDefaultDoc(DT); }
    renderAll();
  }
  ```
  （`injectPageFaq()` 的调用位置各页面不完全一致，`insurance-policy.html` 等放在 init 之后）
- 部分页面有数据迁移：`cost-estimation.html`（`migrateData`）、`shipper-letter-instruction.html`（`_sliMigrateData`）
- 表单直接显示所有字段，无 `isFld()` 条件判断
- `UTILITY_TOOLS` = `['invoice_number', 'shipping_mark', 'currency_converter', 'payment_calculator']`（定义在 common.js 第 16 行）

### 非单据页面（3 个）
| 页面 | 作用 |
|------|------|
| index.html | 首页工作台：统计、最近文档、AI 指令栏、工具网格、备份 / 恢复入口 |
| orders.html | 订单主数据 + 两级单据包 + 一键整套（`orders.js`） |
| storage.html | **数据管理（F2）**：存储占用、19 类单据、历史快照的查看 / 恢复 / 导出 / 删除，以及一次性预填清理（`storage.js`） |

---

## 架构模式：每个页面如何工作

### 常量定义
```javascript
// 每个 HTML 文件在 `<script>` 标签开始处定义
var DT = 'commercial_invoice';        // 文档类型（用于 localStorage key）
var DT_META = DOC_META[DT];          // 文档元数据（标题、颜色、文件名）
```

### 模板系统常量（仅模板页面）
```javascript
var XXX_DEFAULT_FIELDS = {            // 所有字段的默认显示状态
  'shipper.company': 'required',      // 'required' = 必填（不可取消）
  'shipper.address': 'required',
  'shipper.name': true,               // true = 默认显示
  'items.marks': 'required',
  'items.description': 'required',
  'items.qty': true,                 // false = 默认隐藏（较少使用）
};
var XXX_FIELD_META = {                // 字段元数据：标签、所属 section
  'shipper.company': { label: 'Company', labelCn: '公司', section: 'shipper' },
  'invoice.invoiceNo': { label: 'Invoice No.', labelCn: '发票号码', section: 'invoice' },
};
var XXX_TMPL_SECTIONS = ['shipper', 'consignee', 'invoice', 'items', 'totals', 'declaration'];
var XXX_TMPL_SECTION_LABELS = {
  shipper: { en: 'Shipper / Consignee', zh: '发货人 / 收货人' },
  items: { en: 'Goods Description', zh: '商品明细' },
};
```

### init() 函数模式

**标准 init（简单页面，含 AI 预填分支）：**
```javascript
function init() {
  applyTheme();
  injectPageFaq();
  var saved = loadDocData(DT);
  var aiPrefill = loadAiPrefill(DT);              // 首页指令栏或 AI 生成器写入的预填数据
  if (aiPrefill && !saved) {
    data = mergeAiFields(getDefaultDoc(DT), aiPrefill.fields);
    saveDocData(DT, data);
    localStorage.removeItem(getUserId() + '_ai_prefill_' + DT);  // 一次性消费
    showAiSuggestion(aiPrefill.suggestion);
  } else { data = saved ? saved : getDefaultDoc(DT); }
  renderAll();
}
```

**模板页面 init（CI）：**
```javascript
function init() {
  applyTheme();
  ensureTmplData(DT, CI_DEFAULT_FIELDS);          // 1. 确保模板数据存在
  migrateTmplData(DT, CI_DEFAULT_FIELDS);         // 2. 数据迁移（新字段补充）
  injectPageFaq();                                // 3. FAQ
  var saved = loadDocData(DT);
  var aiPrefill = loadAiPrefill(DT);              // 4. AI 预填（仅在没有已存数据时生效）
  if (aiPrefill && !saved) {
    data = mergeAiFields(getDefaultDoc(DT), aiPrefill.fields);
    saveDocData(DT, data);
    localStorage.removeItem(getUserId() + '_ai_prefill_' + DT);
    showAiSuggestion(aiPrefill.suggestion);
  } else { data = saved ? saved : getDefaultDoc(DT); }
  renderAll();
  setupTmplEvents();                              // 6. 模板事件绑定
}
```

**带错误捕获的 init（PL/CPL）：**
```javascript
function init() {
  try {
    applyTheme();
    ensureTmplData(DT, XXX_DEFAULT_FIELDS);
    var saved = loadDocData(DT);
    data = saved ? saved : getDefaultDoc(DT);
    migrateTmplData(DT, XXX_DEFAULT_FIELDS);
    renderAll();
  } catch(e) {
    console.error('init error:', e);
    document.getElementById('form-container').innerHTML =
      '<div style="color:red;padding:20px;">Error: ' + esc(e.message) + '</div>';
  }
}
```

### 模板系统辅助函数（每个模板页面都定义）
```javascript
// 状态变量
var lang = getLang();           // 当前语言（'zh'/'en'）
var dark = isDark();            // 当前主题（true/false）
var previewLang = getTmplPreviewLang(DT, XXX_DEFAULT_FIELDS);  // 预览语言
var data = null;                // 表单数据

// 字段可见性辅助
function isFld(key)  { return isFieldVisible(DT, key, XXX_DEFAULT_FIELDS); }
function isFldR(key) { return isFieldRequired(DT, key, XXX_DEFAULT_FIELDS); }
function show(enabled, html) { return enabled ? html : ''; }
```

### renderAll() 渲染链（定义在 common.js，所有页面共用同一份）
```javascript
function renderAll() {
  renderTopBar();        // common.js - 顶部导航栏
  renderHeader();        // common.js - 页面标题
  renderTabs();          // common.js - 标签页（Edit/Preview/History）
  injectBackButton();    // common.js - 返回主页按钮
  if (typeof renderTmplBar === 'function') renderTmplBar();  // 模板工具栏（仅 6 个模板页面）
  renderForm();          // 页面内定义 - 表单内容
  renderPreview();       // 页面内定义 - 预览内容
  renderHistory();       // 页面内定义 - 历史记录
  renderClearModal();    // common.js - 清空确认弹窗
  injectPdfExtras();     // common.js - 预览页注入「图片版 PDF」按钮（幂等）
}
```

页面**不覆盖** `renderAll()`，只提供 `renderForm()` / `renderPreview()` / `renderHistory()` 三个函数（以及模板页面额外的 `renderTmplBar()` / `renderTmplModal()`）。

> **2026-12 E3 起：14 个单证页的 `renderForm()` 只做两件事**——① 绑定动作栏按钮，② 调 `DOC_ENGINE.renderForm(DT, ctx)` 把表单交给引擎（见 [02-features-core.md](02-features-core.md) 的「统一引擎」一节）。
> 页面里旧的手写渲染代码**已删除**，没有 `?legacy=1` 回退；**改字段只改 `schema-*.js`**（硬约束 17），表单结构由 `tests/_fixtures/engine-structure.json` 锁定。
> 预览 `renderPreview()` 尚未接入引擎，仍是每页手写版式。

> **标签页统一走 `switchTab(tab)`**：`renderTabs()` 绑定的 onclick 调用 `switchTab()`，后者在切到 preview/history 时会强制 `renderPreview()` / `renderHistory()`。**不要**再写「只切 class」的独立处理器——2026-11 之前 `renderTabs` 自己复制了一份只切 class 的逻辑，导致点标签页看到旧预览、而导出抓的正是这份旧 DOM。

### 模板系统包装函数（4 个 wrapper 调用 common.js 共享函数）
```javascript
function renderTmplBar()     { tmplRenderBar(DT, XXX_DEFAULT_FIELDS); }
function renderTmplModal()   { tmplRenderModal(DT, XXX_FIELD_META, XXX_TMPL_SECTIONS, XXX_TMPL_SECTION_LABELS, XXX_DEFAULT_FIELDS); }
function doSaveTmplFromModal() { tmplSaveFromModal(DT, XXX_DEFAULT_FIELDS); }
function setupTmplEvents()   { tmplSetupEvents(DT, XXX_DEFAULT_FIELDS, { fieldMeta: XXX_FIELD_META, sections: XXX_TMPL_SECTIONS, sectionLabels: XXX_TMPL_SECTION_LABELS }); }
```

**参数化设计：** 每个页面只定义自己的常量（`XXX_DEFAULT_FIELDS`、`XXX_FIELD_META` 等），通过 wrapper 函数传入 common.js 共享函数。新增模板页面只需定义常量和 wrapper，无需复制 common.js 中的模板渲染逻辑。

**例外：** `trade-contract.html` 与 `bill-of-lading.html` 的 `renderTmplBar()` / `renderTmplModal()` 是页面内自定义实现，不调用 common.js 的 wrapper；BL 的 `setupTmplEvents()` 是空函数。改模板系统时这两个页面需要单独看。

---

## HTML 结构约定

### 文档页面骨架
```html
<body>
  <!-- Top Bar -->
  <header class="top-bar">
    <div class="top-bar-left">
      <a href="index.html" class="toggle-btn" id="back-btn">
        <span id="back-icon"></span>
        <span id="back-text"></span>
      </a>
    </div>
    <div class="top-bar-right">
      <button class="toggle-btn" id="lang-btn">...</button>
      <button class="toggle-btn" id="theme-btn">...</button>
    </div>
  </header>

  <main class="doc-page">
    <div class="doc-page-content">
      <!-- Header -->
      <div class="doc-header">
        <h1 id="page-title"></h1>
        <p id="page-subtitle"></p>
      </div>
      <!-- Tabs -->
      <div class="tab-bar">
        <button class="tab-btn active" id="tab-edit"></button>
        <button class="tab-btn" id="tab-preview"></button>
        <button class="tab-btn" id="tab-history"></button>
      </div>
      <!-- Edit Tab -->
      <div class="tab-panel active" id="panel-edit">
        <div class="action-bar">...</div>
        <!-- 模板工具栏（仅模板页面） -->
        <div class="tmpl-bar">...</div>
        <div id="form-container"></div>
      </div>
      <!-- Preview Tab -->
      <div class="tab-panel" id="panel-preview">
        <div class="action-bar">...</div>
        <div id="preview-container"></div>
      </div>
      <!-- History Tab -->
      <div class="tab-panel" id="panel-history">...</div>
    </div>
  </main>

  <!-- 弹窗 -->
  <div class="clear-modal hidden" id="clear-modal">...</div>
  <div class="clear-modal hidden" id="tmpl-modal">...</div>

  <script src="common.js"></script>
  <script src="excel-export.js"></script>
  <script src="html2pdf.bundle.min.js"></script>
  <script>
    // 页面专用逻辑
  </script>
  <!-- GoatCounter --><!-- 埋点脚本已移除，仅保留占位注释 -->
</body>
```

> `index.html` 是唯一不遵循上述骨架的页面：它用 `.global-nav` + `.container` + `.hero`，自己实现 `render()`，且不引入 `excel-export.js`。
> 全部 20 个页面底部只保留 `<!-- GoatCounter -->` 注释，**实际埋点脚本已不存在**（随 2026-07-12 `29cc46a` 域名下线一并删除）；新域名上线后需要重新接回。

### 关键 DOM 节点
| ID/类 | 用途 | 存在 |
|-------|------|------|
| `.top-bar` | 文档页顶部导航栏 | 所有 19 个文档页面 |
| `.global-nav` | 首页顶部导航（`TRADE_OS v2.1` 标识） | 仅 `index.html` |
| `.doc-page` / `.doc-page-content` | 文档页面主容器（**不是 `.container`**） | 所有文档页面 |
| `.container` | 首页主容器 | 仅 `index.html` |
| `.hero` | 首页主区域 | 仅 `index.html` |
| `.ai-bar` / `#ai-input` / `#ai-hint` | 首页 AI 指令栏 | 仅 `index.html` |
| `.stats-row` / `.stat-card` | 首页统计卡片 | 仅 `index.html` |
| `.tools-grid` / `.tool-card` | 首页工具卡片网格 | 仅 `index.html` |
| `.mid-row` / `.panel` / `.doc-row` | 首页最近文档与快速操作 | 仅 `index.html` |
| `#form-container` | 表单容器 | 所有文档页面（Edit tab 可见） |
| `#preview-container` | 预览容器 | 所有文档页面（Preview tab 可见） |
| `#tmpl-bar` / `.tmpl-bar` | 模板工具栏 | 仅 6 个模板页面 |
| `#tmpl-selector` | 模板下拉选择器 | 仅 6 个模板页面 |
| `#btn-excel` / `#btn-excel-preview` | Excel 导出按钮 | 所有文档页面 |
| `#clear-modal` | 清空确认弹窗（自定义 HTML modal） | 所有文档页面 |
| `#tmpl-modal` | 字段配置弹窗 | 仅模板页面 |
| `#panel-edit` | Edit tab 面板 | 所有文档页面 |
| `#panel-preview` | Preview tab 面板 | 所有文档页面 |
| `#panel-history` | History tab 面板 | 所有文档页面 |

---

## 数据流

### 表单 → 保存 → 渲染
```
用户输入
  → onchange 事件触发 window._xxxSet('fieldName', this.value)
    → data.fieldName = value
    → saveDocData(DT, data)   → localStorage
    → （可选）renderForm() / renderPreview()  → DOM 更新
```

### 加载 → 恢复
```
页面加载
  → init()
    → loadDocData(DT)         ← localStorage
    → data = saved || getDefaultDoc(DT)
    → renderAll()             → DOM 填充
```

### localStorage Key 模式
```javascript
// 所有 key 都通过 getUserId() 加前缀
function getUserId() {
  let id = localStorage.getItem('invoice_gen_user_id');
  if (!id) {
    id = 'user_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    localStorage.setItem('invoice_gen_user_id', id);
  }
  return id;  // 返回类似 'user_xxx_' 的字符串
}
function userKey(key) { return getUserId() + '_' + key; }

// localStorage 中的 key
userKey('doc_data_' + DT)         // 当前表单数据
userKey('doc_meta_' + DT)         // 保存元数据：{ version, savedAt, bytes, hash }（2026-11 B2 新增）
userKey('doc_snapshots_' + DT)    // 导出历史快照（最多 50 条，见 saveSnapshots 的 slice(0,50)）
userKey(DT + '_templates_v1')     // 模板配置数据
userKey('orders_v1')              // 订单主数据（阶段 C，独立 key，不碰 doc_data）
userKey('ai_prefill_' + DT)       // AI 预填数据，页面 init 一次性消费后删除
userKey('order_prefill_' + DT)    // 订单开单的一次性预填（F1 / C1）
userKey('src_prefill_' + DT)      // 底稿开单的一次性预填（两级链）
userKey('fx_rates_' + FROM)       // 汇率缓存（currency-converter，断网回退）
'app_lang'                        // 语言设置（不带前缀）
'app_geo_lang'                    // IP 地理探测语言（不带前缀）
'app_theme'                       // 主题设置（不带前缀）
'ai_config'                       // AI 配置（不带前缀，含 apiKey）
'invoice_gen_user_id'             // 用户标识（不带前缀，getUserId 首次调用时生成）
```

**F2 数据管理怎么归类**：`common.js` 的 `storageCategoryOf(key)` 按上面的前缀把 key 分成
单据数据 / 历史快照 / 元信息 / 订单 / 模板 / 汇率缓存 / 一次性预填 / 设置 / 其他；
`getStorageReport()` 汇总字节与每类单据明细（含未保存的类型）。字节按 UTF-16 估算
（`2 * (key.length + value.length)`），容量条按浏览器常见 5MB 上限计算，仅作参考——
真实配额以写入失败为准（`isQuotaError` + `saveDocData` 的 toast）。

---

## 表单渲染模式

> **14 个单证页（商业发票、装箱单、形式发票、详细装箱单、报价单、销售合同、保险单、
> 原产地证、报关单、受益人/熏蒸/检验证明、提单、发货人委托书）的表单由 `doc-engine.js` 渲染**，
> 字段在各自 `schema-*.js` 里声明（分区 / 字段 / 明细列 / 合计口径 / 第二张表 / 模式 Tab）。
> 旧的手写 `renderForm` 已在 E3 删除；下面几段 HTML 形态是**引擎生成的结果**，只作排错/对照用，
> 新增字段请改 schema，不要照抄成页面代码。


### 普通字段
```javascript
// 通过 labelInput/labelInputDate/labelSelect 辅助函数（模板页面专用）
function labelInput(label, value, field, placeholder) {
  return '<div><div class="form-label">' + label + '</div>'
    + '<input class="input-field" value="' + esc(value) + '"'
    + ' onchange="window._ciSet(\'' + field + '\',this.value)"'
    + ' placeholder="' + (placeholder || '') + '"></div>';
}

// 使用 isFld() 控制显示
if (isFld('shipper.company')) {
  html += labelInput('Company', d.shipperCompany, 'shipperCompany', 'Company name');
}
```

### 商品表
```javascript
// 列定义 + 按模板过滤
var visCols = itemCols.filter(function(c) { return isFld(c.key); });
// 渲染表格
visCols.forEach(function(c) {
  if (c.type === 'textarea') {
    html += '<textarea onchange="window._ciItem(' + idx + ',\'' + c.field + '\',this.value)">...</textarea>';
  } else {
    html += '<input onchange="window._ciItem(' + idx + ',\'' + c.field + '\',this.value)">';
  }
});
```

---

## Window 级函数命名惯例

| 函数名 | 文档类型 | 用途 |
|-------|---------|------|
| `_ciSet` / `_ciItem` / `_ciAddItem` / `_ciRemoveItem` | commercial_invoice | 商业发票 |
| `_cqSet` / `_cqItem` / `_cqAddItem` / `_cqRemoveItem` | commercial_quotation | 报价单 |
| `_cplSet` / `_cplItem` / `_cplAddItem` / `_cplRemoveItem` | commercial_packing_list | 详细装箱单 |
| `_plSet` / `_plItem` / `_plAddItem` / `_plRemoveItem` | packing_list | 装箱单 |
| `_tcSet` / `_tcItem` / `_tcAddItem` / `_tcRemoveItem` | trade_contract | 外贸合同 |
| `_blSet` / `_blItem` / `_blAddItem` / `_blRemoveItem` | bill_of_lading | 提单 |
| `_sliMigrateData` / `_sliCalcTotals` | shipper_letter_instruction | 发货人委托书 |

**命名规则：** `_<DT缩写>Set`（普通字段）、`_<DT缩写>Item`（商品行）、`_<DT缩写>AddItem`（添加行）、`_<DT缩写>RemoveItem`（删除行）、`_<DT缩写>Restore`（恢复历史）、`_<DT缩写>DeleteSnap`（删除快照）、`_<DT缩写>ClearAllHistory`（清空历史）、`_<DT缩写>LogoUpload`（Logo 上传）、`_<DT缩写>RemoveLogo`（删除 Logo）。

**重要：** `onchange` 中的函数名和 `data` 中的字段名不一定相同！
- `onchange` 使用 `_ciSet('shipperName', this.value)` — JS 风格 camelCase
- `data.shipperName` — 数据字段名
- 模板 field key 使用 `'shipper.name'` — dot 分隔路径风格
- 映射关系：`'shipper.name'` → `_ciSet('shipperName',...)` → `data.shipperName`

---

## autoCalc 模式

```javascript
// common.js 中的通用 autoCalc 函数
function autoCalcItem(dt, item) {
  switch(dt) {
    case 'commercial_invoice':
      if (item.qty && item.unitValue)
        item.totalValue = (parseFloat(item.qty) * parseFloat(item.unitValue) || 0).toFixed(2);
      break;
    case 'commercial_quotation':
      item.lineTotal = ((parseFloat(item.quantity)||0) * (parseFloat(item.unitPrice)||0) - (parseFloat(item.discount)||0)).toFixed(2);
      break;
    case 'trade_contract':
    case 'proforma_invoice':
      if (item.qty && item.unitPrice)
        item.totalAmount = (parseFloat(item.qty) * parseFloat(item.unitPrice) || 0).toFixed(2);
      break;
    case 'commercial_packing_list':
      item.totalQty = ((parseFloat(item.qtyPerPkg)||0) * (parseFloat(item.numberOfPkgs)||0)).toFixed(0);
      // ...还计算 netWeight/grossWeight/CBM
      break;
  }
}
```

autoCalc 由 `window._xxxItem()` 在设置字段值后自动触发（`autoCalcItem(DT, data.items[idx])`），然后调用 `saveDocData()` 和 `renderForm()` 刷新显示。

---

## 预览渲染模式

预览容器通过 `renderPreview()` 生成最终的打印/PDF 用 HTML：

```javascript
function renderPreview() {
  var d = data;
  var isZhPreview = previewLang === 'zh';  // 使用模板的 previewLang，不是全局 lang
  // 计算汇总值
  var invoiceTotal = d.items.reduce(function(s, it) { return s + (parseFloat(it.totalValue) || 0); }, 0);
  // 生成预览 HTML（使用 show() 控制字段显示）
  var h = '<div class="preview-content">';
  if (show('logo')) { ... }
  // 发货人信息
  if (show('shipper.company') || show('shipper.address')) {
    h += '<div class="info-block">';
    if (show('shipper.company')) h += '<strong>' + esc(d.shipperCompany) + '</strong>';
    // ...
  }
  // 商品表
  if (show('items.description') || show('items.qty')) {
    h += '<table>...</table>';
  }
  document.getElementById('preview-container').innerHTML = h;
}
```

`show()` 辅助函数：`function show(enabled, html) { return enabled ? html : ''; }`
在 preview 中，字段不被 `<div>` 包裹，而是通过条件判断（`show()`）控制整个 HTML 片段的输出。

**标题行 logo**：CI / PI / CQ 的预览标题统一由 `common.js` 的 `docTitleMarkup(cls, text, logo)` 生成。有 logo 时输出
`<div class="cls has-logo"><img class="doc-title-logo"><span class="doc-title-text">标题</span></div>`，靠 `common.css` 的
`grid minmax(0,1fr) auto minmax(0,1fr)` 让 logo 贴内容左边缘、标题仍在页面正中；≤640px 改成上下堆叠。
**没有 logo 时必须输出与历史上逐字符相同的 `<div class="cls">标题</div>`**——三份预览金标准（`tests/_fixtures/{ci,pi,cq}-preview.html`）依赖这一点，改这里先跑 `tests/ci-engine.spec.js` / `tests/engine-pages-3-4.spec.js` / `tests/engine-pages-5-6.spec.js`。

---

