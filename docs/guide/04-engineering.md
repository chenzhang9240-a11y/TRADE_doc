# TRADE_doc — 工程规范、开发工作流、测试现状、常见陷阱

> 本文件由原 `CLAUDE.md` 拆分而来（原文 869 行 / 69KB，超过工作区指令预算 65536 字节会被截断）。
> 内容为**原样搬迁**，没有改写，只在开头加了这一行说明。
> 导航见 [CLAUDE.md](../../CLAUDE.md)；硬约束与常用命令也在那里。
> 正文里的「见上文 / 见下文」沿用原 `CLAUDE.md` 的顺序，跨章请用下面的导航链接。
> 上一章：[03-export-and-templates.md](03-export-and-templates.md) · 下一章：[05-decisions.md](05-decisions.md)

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
   node --check common.js && node --check excel-export.js && node --check orders.js && node --check doc-engine.js && node --check storage.js
   # 2. 回归测试（222 例，约 360 秒；会自动起 8123 端口的静态服务）
   npx playwright test
   ```
   CI（`.github/workflows/test.yml`）在 push `main` / 提 PR 时跑同样的检查；Linux 上 webServer 用 `python3`（`PYTHON` 环境变量可覆盖）。

---

## 测试现状

**已有自动化回归网：222 个 Playwright 用例，跑一遍约 360 秒。**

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
- `tests/ai.spec.js`（5）：配了 apiKey 按回车不抛错并解析出单号/买方/明细（含合计 3500）、无 key 也能解析、只写单据名只导航不预填、认不出时停在首页给提示、提示条真的显示在表单里
- `tests/orders.spec.js`（10）：订单页空态/新建含明细（断言金额 3740）/刷新持久与编辑/删除要确认/空订单被拒/不动 doc_data/首页两个入口
- `tests/schema-snapshot.spec.js`（2）：19 页的字段 key / 明细列 key / 下拉数量跟 `tests/_schema-baseline.json` 一一比对；另一条校验「基线覆盖全部页面，且每页都真抽到字段」（防止提取器的正则静默失效，把「抽不到」当成「没字段」）
- `tests/templates-v2.spec.js`（9）：配置弹窗搜索过滤、分组折叠、必填锁图标、已选计数；复制模板继承字段、重命名（内置模板不给改）、导出只含自定义模板、导入还原、坏文件被拒、工具只在 4 个标准页注入
- `tests/offline.spec.js`（5）：断网导出 Excel（断言无外网请求）+ 断网打开页面 + 汇率回退缓存并提示 + localhost 不注册 SW + `?sw=1` 注册后断网仍能渲染
- `tests/hygiene.spec.js`（8）：CI 公司字段不串到 shipperName、PI/CQ/成本估算能取到单号、表单与明细表都有 aria-label、图标按钮有 aria-label、首页模板数只算自定义、最近文档转义（`<img onerror>` 不执行）、相对时间中文、汇率提示带取价时间
- `tests/backup.spec.js`（2）：首页恢复合法备份会全量覆盖并刷新（旧键消失、`confirm` 文案说清"覆盖"）；坏 JSON 只提示、不清数据
- `tests/storage.spec.js`（14）：数据管理页的空态/19 行、概览字节与分类求和、删除当前数据（保留历史）、数据+历史、快照恢复/删除/清空、一次性预填清理、单张导出、容量 80% 警告、配额失败 toast、本月导出计数、英文与 390px 布局
- `tests/order-bundle.spec.js`（4）：一键生成 8 张（一级来自订单、二级来自本次 CI/PL）、默认跳过已有 / 覆盖后二级跟随、整套 Excel（一个文件 8 个不重名 sheet）、整套 PDF（一个窗口 8 段分页）
- 引擎 8 个 spec（`ci-engine` / `pl-engine` / `engine-pages-3-4` / `5-6` / `7-9` / `10-12` / `engine-page-13` / `engine-sli`）：14 页表单的字段名 / setter / 分区 / 明细列 / 行数 / 合计与 `tests/_fixtures/engine-structure.json` 逐项相等（E3 起旧实现已删除，不再做两模式对比）；14 份预览金标准逐字符相等
- `tests/engine-sli.spec.js`（4）：发货人委托书的海运/空运结构基线、预览金标准、引擎下的存取 / Tab / 明细增删 / 合计 / 布尔 / 货币重算

**写测试时的四个坑**：
- i18n 测试不要用 `addInitScript` 设 `app_lang` —— 它每次导航都会重跑，切语言后 reload 立刻把语言改回去，测出来永远是同一语言。要 `page.evaluate` 写 localStorage 再 `page.reload()`。
- `#lang-btn` 的 `EN/中文`、`#btn-preview-lang` 的 `Switch to 中文` 是"点它会切到中文"的提示语，必须进白名单，否则被判成残留。
- `#save-chip` 用 opacity 淡出，`toBeVisible()` 对 `opacity:0` 仍为真，要断言 `getComputedStyle(el).opacity`；`el.value = x` 直接赋值不会让浏览器认为值变了（blur 不触发 change），测「输入后丢焦」必须用真实键盘 `page.keyboard.type()`。
- **跨平台字体度量不一样**：`tests/mobile.spec.js` 断言移动端输入框高度 ≥38px，Windows 上量出来 38–40，Linux runner 只有 **36**（GitHub Actions 第一次跑就是这么红的）。正确修法是让 CSS 保证尺寸（移动端 `.input-field{min-height:38px}`），**不是**把断言放松——否则触控区还是会缩水。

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

