# TRADE_doc — CLAUDE.md

**任何代码更改前必须检查本文件**，了解项目架构和约定，避免改动破坏整体。

---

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
- **测试：** Playwright 冒烟/回归 129 例（`tests/`，2026-11 阶段 B 建立），`npx playwright test` 一条命令跑完约 155 秒

---

## 文件结构

```
TRADE_doc/
├── index.html                   10KB  # 首页工作台（统计 + AI 指令栏 + 工具网格 + 最近文档）
├── orders.html                  14KB  # 订单管理（阶段 C：订单主数据 + 单据包）
├── orders.js                    6KB   # 订单数据层（orders_v1，独立 key）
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
├── common.js                   109KB  # ★ 共享逻辑（1720 行）
├── common.css                   53KB  # ★ 共享样式（1090 行，含深色主题 + 打印样式）
├── excel-export.js              66KB  #   Excel 导出（1520 行，每种单证一个渲染器）
├── exceljs.bundle.min.js      925KB  #   ExcelJS 4.4.0 本地副本（离线导出 Excel）
├── html2pdf.bundle.min.js      906KB  #   PDF 生成库（本地文件）
├── sw.js                        3KB  #   Service Worker（离线缓存，仅真实域名注册）
│
├── llms.txt / llms-full.txt           #   供 LLM 抓取的项目说明
├── robots.txt                         #   站点爬虫规则
├── sli-layout-proposal.html     13KB  #   设计稿（非产品页面）
├── AGENTS.md                          #   其他 AI 助手的项目约定（与 CLAUDE.md 内容相近）
├── CLAUDE.md                          #   本文件
├── README.md                          #   面向使用者的项目文档
├── package.json / package-lock.json   #   仅含 @playwright/test 依赖，无构建脚本
├── .gitignore
├── docs/superpowers/                  #   specs/ 设计文档、plans/ 实施计划、sdd/ 任务报告
├── docs/TRADE_doc_V2.0_产品升级与技术改造规划.md  # V2.0 改造规划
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
| `.global-nav` | 首页顶部导航（`TRADE_OS v1.0` 标识） | 仅 `index.html` |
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
'app_lang'                        // 语言设置（不带前缀）
'app_geo_lang'                    // IP 地理探测语言（不带前缀）
'app_theme'                       // 主题设置（不带前缀）
'ai_config'                       // AI 配置（不带前缀，含 apiKey）
'invoice_gen_user_id'             // 用户标识（不带前缀，getUserId 首次调用时生成）
```

---

## 表单渲染模式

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

---

## 合计（2026-11 统一规则）

**所有单证的合计一律由明细自动汇总，页面上不再有"手动填写合计"的输入框。**

- 统一渲染器：`totalsSummaryHtml(rows, title)`（common.js）。`rows = [{label, value}, ...]`，空值显示 `—`，返回 `<div class="totals-summary">` 只读块。新页面/Section 直接调用它，不要再手写合计 HTML。
- 各单证的合计来源：

| 单证 | 合计计算位置 | 备注 |
|------|-------------|------|
| commercial_invoice | `renderForm()` 内 reduce items | 四格：总件数 / 总数量 / 总重量 / 总货值；模板键 `totals.packages` / `totals.qty` / `totals.weight` / `totals.invoiceValue` |
| packing_list | `plTotalsHtml()` / `renderPlTotals()` | `_plItem` 只刷合计块，不重绘整表（保焦点） |
| commercial_packing_list | `renderForm()` 内 reduce items | `_plItem` 里 renderForm，合计随之刷新 |
| proforma_invoice | `renderForm()` 内 reduce items | 总数量 / 总金额 |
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
- 取到实时汇率后写 `data.rateUpdatedAt` / `data.rateSource`，界面上 `rateHintHtml()` 显示「实时汇率 · 11/27 12:37 · exchangerate-api.com」；没有时间戳时提示「手动输入，或点 ↻ 取实时汇率」。
- `↻` 按钮补 `aria-label`（与 `title` 同文案）。

---

## 离线可用（B5 · 2026-11）

「纯本地、不上传」是产品叙事，但之前有 3 个出网点，断网就残废。现在：

| 依赖 | 处理 |
|---|---|
| ExcelJS（原来只有 `cdn.jsdelivr.net`） | 下载到本地 `exceljs.bundle.min.js`（925KB）；`ensureExcelJs()` 按数组顺序试，本地失败才回落 CDN |
| 汇率 `api.exchangerate-api.com` | 按源币种缓存 `fx_rates_<from> = { at, rates }`；取不到就用缓存，并弹提示说明是旧汇率；连缓存都没有就提示手动输入 |
| IP 语言探测 `ipapi.co` | `navigator.onLine === false` 时直接不发（它只是猜语言，没必要为它卡 3 秒） |
| 页面本身 | `sw.js`（Service Worker）预缓存 25 个文件（19 页 + 4 个库 + index），断网刷新照常打开 |

### Service Worker 的两条规矩
1. **只在真实域名注册**。`localhost` / `127.0.0.1` 一律跳过 —— 那里是开发和 Playwright 跑测试的地方，注册了 SW 之后改文件刷新还是旧缓存，测试也会读到上一次的 HTML。本机想验证离线能力就用 `?sw=1` 强制注册。
2. **改站点内容必须把 `sw.js` 顶部的 `VERSION` 加一**（`trade_doc_v1` → `v2`）。`activate` 会删掉非当前版本的缓存，不加版本用户会一直看到旧页面。

### 离线回归怎么测（`tests/offline.spec.js`，5 例）
- 用 `context.route('**/*')` 拦掉所有非 `127.0.0.1:8123` 的请求，再跑一次 Excel 导出 —— 断言文件 >2KB、文件名带单号、`external` 请求列表为空。这条能直接抓出「又把某个库放回 CDN」。
- 断网状态下打开 CI、切到预览，断言标题/标签/表单都在、无未捕获错误。
- 汇率：先 mock 一次成功响应（写缓存），再把接口 abort，断言 `data.exchangeRate` 变成缓存值、`rateSource` 含「缓存」、右上角有提示。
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
- 明细行改动只刷当前行小计与总计，**不重绘整表**（重绘会抢焦点，这个坑 B6 已经踩过一次）。
- 空订单（既没有单号也没有买方公司）不允许保存。
- 入口两处：首页导航栏「订单」+ 快速操作「订单管理」。

### 回归网 `tests/orders.spec.js`（6 例）
空态引导 + 新建保存明细（断言金额 3740 = 1000×3.5 + 200×1.2）、刷新持久与编辑、删除要确认（先取消再确认）、空订单被拒、**保存订单不影响任何 `doc_data_*`**、首页两个入口都在。

---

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
- `backupTRADE_docData()`（common.js:1450）：把整个 localStorage 导出为 `TRADE_doc_backup_YYYY-MM-DD.json`（2026-11 由 `tradekit_` 前缀改名）
- `restoreTRADE_docData(file)`（common.js:1472）：确认后 `localStorage.clear()` 再全量写入，最后 `location.reload()`
- 首页「快速操作 → 导出数据」已接入 `backupTRADE_docData()`；`restoreTRADE_docData()` **仍无页面调用**，要启用需自行加 `<input type="file">`

### 首页工作台（index.html）
- `getDashboardStats()`（common.js:1504）：统计文档数、本月生成数、模板数、本月导出数
- `DOC_CARDS`（common.js:148）：19 张工具卡片数据，分三组渲染（单证生成 / 实用工具 / 物流与认证）
- AI 指令栏：`handleAiCommand(input)` → `matchKeywordRoute()` 按关键词（中英文）跳转到对应单证页面
- ⚠ 未完成功能：`handleAiCommand()` 在配置了 `ai_config.apiKey` 时会调用 `handleAiGenerate()`，**该函数在 main 分支尚未定义**，触发会抛错

### AI 预填
- 写入方：向 `localStorage` 写 `userKey('ai_prefill_' + dt)`，格式 `{ fields: {...}, suggestion: '...' }`
- 消费方：页面 `init()` 中的 `loadAiPrefill(DT)` + `mergeAiFields(defaults, fields)` + `showAiSuggestion(msg)`，**仅在没有已存表单数据时生效，且消费后立即删除**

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

## 编码规范

### 变量声明
- 使用 `var` 声明变量（**不是** `let`/`const`，除了 common.js 中混用了 `const` 给常量）
- 使用 `function` 关键字定义函数（**不是** 箭头函数，除了 common.js 中的回调）

### HTML 转义
```javascript
function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
```
`esc(str)` 是项目中最常用的辅助函数。**所有插入到 HTML 中的用户数据必须经过 `esc()` 转义。**

### 事件绑定
- 表单元素使用 `onchange` 属性（内联事件）
- 按钮使用 `onclick` 属性（内联事件）
- 全局函数通过 `window._xxxXxx` 暴露
- `init()` 中通过 `document.getElementById('xxx').onclick = function() {...}` 绑定

---

## 图片识别能力

**规则：任何涉及图片、截图、设计稿的场景，必须先调用 `Skill(image-recognition)`。**

### 触发条件（只要满足任一即执行）
- 用户提供了图片路径或 URL
- 用户使用 Read 工具读取了 PNG/JPG/GIF/WebP/BMP 文件
- 用户说"看这张图"、"分析图片"、"识别截图"、"提取文字"、"OCR"、"这是什么"、"帮我看看"、"读取图片"、"图片里写了什么"
- 用户粘贴了剪贴板截图
- 涉及 UI 设计稿分析、网页截图生成代码、PPT 截图、数据截图转表格

### 执行流程
1. 调用 `Skill(image-recognition)` 进行图片分析
2. 如果分析成功 → 基于分析结果生成用户需要的内容
3. 如果分析失败（脚本返回错误、超时、无结果）→ 降级方案见 skill 内嵌的备用 Python 代码
4. 如果降级也失败 → 告知用户具体错误信息

### 模型信息
- 主模型：GLM-4.1V-Thinking-Flash（智谱）
- API Key 在 `"/d/Michael AI/.claude/settings.local.json"`
- 脚本在 `"/d/Michael AI/scripts/"`

---

## 开发工作流

### 分支策略
- **main 分支永远保持稳定**，原始代码不受影响
- 所有新功能在**功能分支**上开发：`git checkout -b feature/<feature-name>`
- 验收通过后合并到 main，验收不通过则删除分支
- 分步提交，每一步可回滚：`git revert <commit-id>`

### 变更原则
- 尽量以"新增"为主，不修改原有稳定逻辑
- 在已有页面中新增功能时，通过条件判断来控制渲染
- 回退时只需删除新增代码，原有功能完全不受影响

### 变更流程（必须遵守）
**所有代码修改必须按以下顺序进行，不得跳过任何一步：**
1. **分析问题原因** — 定位根因（Root Cause），而非表面现象
2. **给出解决方案** — 提出具体的代码修改方案
3. **评估方案风险** — 分析影响范围、回归风险、回退难度
4. **等待用户确认后实施** — 未经用户明确同意，不得实施修改
5. **实施后更新本文件** — 如有必要，更新 CLAUDE.md 反映新的项目知识

### 修改检查清单
1. **了解该页面属于哪个类别**（模板系统 / 独立架构 / 简单页面）
2. **检查 `init()` 模式** — 确保修改与初始化流程一致（含 AI 预填分支）
3. **检查变量名** — `data` 字段名、`onchange` 函数名、模板 field key 三者是一一映射的
4. **如果修改模板系统** — 确认 TC 和 BL 是否需要同步更新（这两个页面有自己的实现）
5. **如果新增页面** — 同步更新：`common.js` 的 `DOCUMENT_TYPES` / `DOC_META` / `PDF_PREFIX` / `DOC_CARDS`、`index.html` 的 `TOOL_ICONS`、`excel-export.js` 的 `_renderXxx` + `switch` 分支
6. **修改后自检**
   ```bash
   # 1. 语法检查（所有页面内联脚本 + 共享脚本）
   node --check common.js && node --check excel-export.js
   # 2. 回归测试（129 例，约 155 秒；会自动起 8123 端口的静态服务）
   npx playwright test
   ```

---

## 测试现状

**已有自动化回归网：129 个 Playwright 用例，跑一遍约 155 秒。**

```bash
npx playwright test                 # 全量
npx playwright test tests/smoke.spec.js   # 只跑冒烟
```

- `playwright.config.js`：`webServer` 自动起 `python -m http.server 8123`（**不要用 8000**，手工调试常占着这个端口）、`locale: zh-CN`、失败自动截图
- `tests/_pages.js`：19 个页面的能力清单（`tmpl` / `totals` / `sample`）+ 合计联动用例表；**加页面或改字段要同步这里**
- `tests/smoke.spec.js`（35）：首页卡片、19 页加载、三标签切换、预览非空、加载示例不报错、无未捕获 JS 错误（网络噪声已过滤）
- `tests/templates.spec.js`（12）：6 个模板页配置弹窗可开（BL 走自定义 `_showTmplConfig`）+ 新建模板刷新后仍在、previewLang 与字段翻转保持
- `tests/totals.spec.js`（10）：9 个单证改明细后合计必须变化；CI 四格齐全且无占位符
- `tests/export.spec.js`（9）：CI/PL/TC/BL 的 Excel 有真实文件（>2KB）；PDF 打印文档结构、导出/打印/预览三个按钮都开矢量窗口、图片版 PDF 仍能落地
- `tests/save.spec.js`（5）：初始化不弹提示、编辑后弹「已保存」并淡出、版本号递增、历史页显示最后保存、**输入未失焦切走也会补存**
- `tests/validate.spec.js`（4）：空发票导出被拦并列问题、填好不打扰、毛重<净重被提示、Excel 同样体检
- `tests/mobile.spec.js`（12）：390px 下 6 个关键页 + 首页无横向溢出、顶栏单行（高度/nowrap/按钮文案完整）、输入框 16px 且够高、标签栏横向滚动、预览字段行上下排，外加一条「1280px 桌面不受影响」的兜底
- `tests/i18n.spec.js`（8）：5 个页面英文模式界面外壳零中文、面包屑/副标题跟随语言、模板名与币种跟着切、中文模式双语标签不倒退
- `tests/orders.spec.js`（10）：订单页空态/新建含明细（断言金额 3740）/刷新持久与编辑/删除要确认/空订单被拒/不动 doc_data/首页两个入口
- `tests/schema-snapshot.spec.js`（2）：19 页的字段 key / 明细列 key / 下拉数量跟 `tests/_schema-baseline.json` 一一比对；另一条校验「基线覆盖全部页面，且每页都真抽到字段」（防止提取器的正则静默失效，把「抽不到」当成「没字段」）
- `tests/templates-v2.spec.js`（9）：配置弹窗搜索过滤、分组折叠、必填锁图标、已选计数；复制模板继承字段、重命名（内置模板不给改）、导出只含自定义模板、导入还原、坏文件被拒、工具只在 4 个标准页注入
- `tests/offline.spec.js`（5）：断网导出 Excel（断言无外网请求）+ 断网打开页面 + 汇率回退缓存并提示 + localhost 不注册 SW + `?sw=1` 注册后断网仍能渲染
- `tests/hygiene.spec.js`（8）：CI 公司字段不串到 shipperName、PI/CQ/成本估算能取到单号、表单与明细表都有 aria-label、图标按钮有 aria-label、首页模板数只算自定义、最近文档转义（`<img onerror>` 不执行）、相对时间中文、汇率提示带取价时间

**写测试时的三个坑**：
- i18n 测试不要用 `addInitScript` 设 `app_lang` —— 它每次导航都会重跑，切语言后 reload 立刻把语言改回去，测出来永远是同一语言。要 `page.evaluate` 写 localStorage 再 `page.reload()`。
- `#lang-btn` 的 `EN/中文`、`#btn-preview-lang` 的 `Switch to 中文` 是"点它会切到中文"的提示语，必须进白名单，否则被判成残留。
- `#save-chip` 用 opacity 淡出，`toBeVisible()` 对 `opacity:0` 仍为真，要断言 `getComputedStyle(el).opacity`；`el.value = x` 直接赋值不会让浏览器认为值变了（blur 不触发 change），测「输入后丢焦」必须用真实键盘 `page.keyboard.type()`。

**改动 `common.js` / `common.css` / `excel-export.js` 后必须跑全量**——这三处被 19 页共用，是"改一处坏一处"的主要来源。

历史：2026-07 曾有过同级 `forward-kit-e2e/`（83 个 Playwright 用例），该工程已不在磁盘上；现行测试是 2026-11 重新建立的轻量版。

---

## 常见陷阱

### 1. `esc()` 处理非字符串值
`esc()` 必须处理 `null`/`undefined`/`0`：

### 2. 字段 key 命名不一致
- 模板 field key：`'shipper.company'`（dot 风格）
- `onchange` 函数参数：`'shipperCompany'`（camelCase）
- `data` 对象属性：`data.shipperCompany`（camelCase）
- **两者不同！** 模板 `isFld('shipper.company')` 控制显示，但表单输入用 `_ciSet('shipperCompany', value)`

### 3. 内置模板是只读的
`tmplSaveFromModal()` 遇到 `builtIn: true` 的模板不会直接写入，而是弹出「另存为新模板」命名框；`migrateTmplData()` 只补缺失字段、不再把 builtIn 重置为默认值。这是设计行为，**不是 bug**。
（2026-11 之前的行为是：CI 等页面静默跳过保存、BL/TC 写入后被下次 `init()` 回滚，两者都让用户以为「保存成功」却没生效。）

### 4. TC 和 BL 是特例
- TC：模板系统但行为与 common.js 不同（无 builtIn 保护、无自动弹窗）
- BL：有模板系统，但工具栏/弹窗是页面内自定义实现，`setupTmplEvents()` 为空函数
- 对常见模板系统的修改，需要额外验证 TC 和 BL 是否受影响

### 5. 不同页面的 init() 顺序不同
- 简单页面：`applyTheme()` → `injectPageFaq()` → `loadDocData()` → AI 预填判断 → `renderAll()`
- CI：`applyTheme()` → `ensureTmplData()` → `migrateTmplData()` → `injectPageFaq()` → `loadDocData()` → AI 预填判断 → `renderAll()` → `setupTmplEvents()`
- PL/CPL：用 `try/catch` 包裹，有错误回退

---

## 文档索引

仓库内**没有** `memory/` 目录（早期版本引用过，已不存在）。项目知识分散在以下位置：

- [README.md](README.md) — 面向使用者的功能与运行说明
- [docs/superpowers/specs/](docs/superpowers/specs/) — 设计文档（装箱单模板升级、TC 预览优化、BL 重新设计、E2E 测试设计、Trade OS 改版、Excel 导出）
- [docs/superpowers/plans/](docs/superpowers/plans/) — 对应的实施计划
- [docs/superpowers/sdd/](docs/superpowers/sdd/) — 子任务执行报告
- [docs/TRADE_doc_V2.0_产品升级与技术改造规划.md](docs/TRADE_doc_V2.0_产品升级与技术改造规划.md) — V2.0 改造规划（本地 + 云端双模式、AI 深度集成、技术架构）
- [AGENTS.md](AGENTS.md) — 其他 AI 助手的项目约定，内容与 CLAUDE.md 相近但可能滞后，**以 CLAUDE.md 为准**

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
| 2026-11-26 | 实测报告：[docs/TRADE_doc_体验实测与升级改造建议_2026-11-26.md](docs/TRADE_doc_体验实测与升级改造建议_2026-11-26.md)（含 P1/P2 清单与三阶段路线图） |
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

Github 仓库地址：https://github.com/chenzhang9240-a11y/TRADE_doc