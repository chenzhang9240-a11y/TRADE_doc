# TRADE_doc

免费开源的外贸单证生成工具。纯静态页面，无后端、无构建步骤，所有数据保存在你自己的浏览器里。

> 旧域名 `tradekit.treedeep.cn` 已于 2026-07 下线，新域名待定。本地运行方式见下文。

---

## 功能

- **19 个页面** — 15 种贸易单证（商业发票、装箱单、提单、外贸合同、报价单、形式发票、原产地证明、保险单、报关单、检验证书、熏蒸证书、受益人证明、发货人委托书、成本估算单、详细装箱单）+ 4 个实用工具（发票编号生成器、唛头生成器、汇率换算、付款条款计算器）
- **中英双语** — 界面与单证预览均可切换
- **自动计算** — 金额、件数、重量、CBM 随输入自动汇总
- **模板系统** — 6 个单证页面支持多模板与逐字段显隐配置（含字段搜索、分组折叠、模板复制/导入导出）
- **订单主数据** — 一处录入买方、卖方、品名明细、贸易条款，再一键填进形式发票 / 商业发票 / 装箱单 / 详细装箱单 / 原产地证，或**一次生成整套 8 张**
- **PDF 导出** — 默认走浏览器打印（矢量、文字可搜索），预览页另有「图片版 PDF」（html2pdf.js）
- **Excel 导出** — 19 个页面均可导出 .xlsx
- **历史快照** — 每次点「导出PDF」生成一条本地快照，每个单证最多保留 50 条（「打印」不产生快照）
- **数据管理** — 集中查看 19 类单据与历史快照、存储占用（按 5MB 估算，超 80% 警告），可删除当前数据/历史、**只读预览快照**（不覆盖当前单据）、恢复快照、单张导出、清理一次性预填
- **首页工作台** — 本月统计、最近打开的文档、关键词指令栏（也支持「商业发票 PO-1 1000件 3.5美元」这类描述，本地解析、不联网）
- **数据本地** — 不注册、不上传，全部存于浏览器 localStorage

## 技术栈

| 层 | 实现 |
|---|---|
| 页面 | 原生 HTML / CSS / JavaScript，无框架、无打包 |
| 表单渲染 | `doc-engine.js` + 每页一份 `schema-*.js`（14 个单证页共用一套渲染器；旧 `renderForm` 已删除） |
| PDF | 默认浏览器打印（矢量、文字可搜索）；`html2pdf.bundle.min.js`（随仓库分发）仅用于「图片版 PDF」 |
| Excel | `exceljs@4.4.0`（**本地 `exceljs.bundle.min.js` 优先**，CDN 仅兜底）+ 自研 `excel-export.js` |
| 存储 | 浏览器 `localStorage` |

## 项目结构

```
TRADE_doc/
├── index.html                     # 首页工作台（统计 + 指令栏 + 工具网格 + 最近文档）
├── orders.html                    # 订单管理（订单主数据 + 两级单据包 + 一键整套）
├── storage.html                   # 数据管理（存储占用 / 单据 / 历史快照 / 删除恢复）
│
├── commercial-invoice.html        # 商业发票      ★ 模板系统
├── trade-contract.html            # 外贸合同      ★ 模板系统（自定义实现）
├── commercial-quotation.html      # 商业报价单    ★ 模板系统
├── commercial-packing-list.html   # 详细装箱单    ★ 模板系统
├── packing-list.html              # 装箱单        ★ 模板系统
├── bill-of-lading.html            # 提单          ★ 模板系统（自定义实现）
│
├── shipper-letter-instruction.html# 发货人委托书  ◆ 独立架构（海运 / 空运多 Tab）
│
├── cost-estimation.html           # 成本估算单
├── certificate-of-origin.html     # 原产地证明
├── proforma-invoice.html          # 形式发票
├── insurance-policy.html          # 保险单
├── customs-declaration.html       # 报关单
├── inspection-certificate.html    # 检验证书
├── fumigation-certificate.html    # 熏蒸证书
├── beneficiary-certificate.html   # 受益人证明
├── currency-converter.html        # 汇率换算
├── invoice-number.html            # 发票编号生成器
├── payment-calculator.html        # 付款条款计算器
├── shipping-mark.html             # 唛头生成器
│
├── common.js                      # 共享逻辑：i18n、主题、存储、模板系统、PDF 导出、备份恢复、AI 指令解析
├── orders.js                      # 订单数据层与「订单 → 单据」字段映射
├── doc-engine.js                  # 统一渲染引擎：吃 schema 出表单（14 个单证页共用，默认生效）
├── schema-*.js                    # 每页一份字段描述（14 份）：分区、字段、明细列、合计口径
├── common.css                     # 共享样式，含深色主题与打印样式
├── excel-export.js                # Excel 导出：每种单证一个渲染器
├── html2pdf.bundle.min.js         # 图片版 PDF 库（默认走浏览器矢量打印）
├── exceljs.bundle.min.js          # ExcelJS 本地副本（离线导出 Excel）
├── sw.js                          # Service Worker（离线缓存，仅真实域名注册）
│
├── llms.txt / llms-full.txt       # 供 LLM 抓取的项目说明
├── robots.txt
├── tests/                         # Playwright 回归（228 例）+ _fixtures 预览金标准
├── .github/workflows/test.yml     # CI：语法检查 + 全量回归
├── docs/superpowers/              # 设计文档（specs）与实施计划、设计稿（plans）
├── docs/guide/                    # 架构 / 功能 / 导出 / 工程 / 决策 五章（CLAUDE.md 的详细版）
├── CLAUDE.md                      # 入口：硬约束 + 关键坐标 + 命令 + 导航
├── AGENTS.md                      # 指针：规则只有一份，指向 CLAUDE.md
├── LICENSE                        # MIT
└── package.json                   # 仅含 @playwright/test 依赖；测试命令见下
```

> **表单渲染已统一**：14 个单证页的**表单**都由 `doc-engine.js` + 对应 `schema-*.js`
> 渲染，是表单的唯一实现（页面里的旧 `renderForm` 已在 E3 删除，没有回退开关）。
> 尚未接入的一页是**成本估算**（五种运输模式 × 多级成本表 + 计算列 + 小计行，属于表格计算，不是普通表单）。\n> **发货人委托书**已在阶段 E 接入（海运/空运双 Tab 用引擎的 `modes` 描述，两张明细表用 `items.rowsPath` 绑定）。
> 单证的**预览/导出**仍是各页手写版式 —— 引擎暂不接管，以免动到已调好的导出模板。

## 本地运行

项目没有构建步骤，三种方式任选：

```bash
# 方式一：Python 自带的静态服务器
python -m http.server 8000
# 打开 http://localhost:8000/index.html

# 方式二：Node
npx serve .

# 方式三：直接双击 index.html
```

> 直接以 `file://` 打开也能用；换用静态服务器可避免个别浏览器的本地文件限制。

## 部署

把仓库根目录作为静态站点根目录整体部署即可（Nginx、GitHub Pages、Netlify、对象存储皆可），无需构建产物。

## 数据说明

所有数据只写入当前浏览器的 `localStorage`，键名带 `getUserId()` 前缀（形如 `user_xxx_doc_data_commercial_invoice`）。**清理浏览器数据会一并清除。**首页「快速操作 → 导出数据」可以把整个 `localStorage` 备份成 JSON（`backupTRADE_docData()`）；旁边的「恢复备份数据」可以选择备份文件整体还原（`restoreTRADE_docData()`，全量覆盖，覆盖前二次确认）。

**数据管理页**（`storage.html`，首页快捷卡 / 导航「数据」）能看到每类单据的编号、最后保存时间、占用大小和历史快照，并按分类查看存储占用。删除规则：删当前单据只影响它的 `doc_data` + `doc_meta`，历史快照默认保留；只有选「数据 + 历史」才删快照。订单、模板、汇率缓存、设置永远不会被单据删除带走。恢复快照会覆盖当前数据但保留快照本身。

订单主数据单独存放在 `orders_v1` 这个键里，和各单据的 `doc_data_<类型>` 互不干扰——删掉订单不会带走已生成的单据，反过来也一样。

## 测试

回归网用 Playwright，共 **228 个用例**，一条命令跑完约 **360 秒**（`webServer` 会自动在 8123 端口起静态服务，不用手工启动服务器）。CI 在 `.github/workflows/test.yml`，push `main` 或提 PR 时跑语法检查 + 全量回归。

```bash
npm install          # 首次
npm test             # 全量回归

npm run test:smoke   # 只跑冒烟（页面能开、预览非空、无未捕获 JS 错误）
npm run test:totals  # 合计联动
npm run test:export  # Excel / PDF 导出
npm run test:report  # 打开上一次的 HTML 报告
```

覆盖范围：19 个页面的加载与渲染、合计联动、导出管线、保存反馈、导出前体检、移动端布局、i18n、离线（断网导出 / 汇率缓存 / Service Worker）、模板 v2、无障碍、订单与单据预填、整套生成（一键 8 张 / 整套 Excel / 整套 PDF）、数据管理（存储占用 / 删除 / 恢复 / 单张导出）、备份 / 恢复、AI 指令栏解析，以及 **19 页的字段契约基线**（`tests/_schema-baseline.json`：字段 key、明细列、下拉数量任何变化都会被拦下）。

统一引擎另有三重门禁（`tests/ci-engine.spec.js` 等 8 个 spec + `tests/_fixtures/engine-structure.json`）：

- **结构基线** — 14 页的表单结构（字段名、setter、分区、明细列、行数、合计）与 `tests/_fixtures/engine-structure.json` 逐项相等
- **预览金标准** — `tests/_fixtures/*-preview.html` 共 14 份，预览 HTML **逐字符相等**，守住「导出模板不许变」
- **双语一致** — 中文与英文模式下结构基线一致，且英文界面无中文残留

> 改过任何字段后，需要跑 `node tests/_update-schema-baseline.js` 重新生成字段契约基线；改过表单结构还要跑 `node tests/_update-engine-structure.js` 重建结构基线，并 `git diff` 确认变化就是你想改的。

## License

MIT — 见 [LICENSE](LICENSE)。
