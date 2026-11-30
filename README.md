# TRADE_doc

免费开源的外贸单证生成工具。纯静态页面，无后端、无构建步骤，所有数据保存在你自己的浏览器里。

> 旧域名 `tradekit.treedeep.cn` 已于 2026-07 下线，新域名待定。本地运行方式见下文。

---

## 功能

- **19 个页面** — 15 种贸易单证（商业发票、装箱单、提单、外贸合同、报价单、形式发票、原产地证明、保险单、报关单、检验证书、熏蒸证书、受益人证明、发货人委托书、成本估算单、详细装箱单）+ 4 个实用工具（发票编号生成器、唛头生成器、汇率换算、付款条款计算器）
- **中英双语** — 界面与单证预览均可切换
- **自动计算** — 金额、件数、重量、CBM 随输入自动汇总
- **模板系统** — 6 个单证页面支持多模板与逐字段显隐配置
- **PDF 导出** — A4 版式，html2pdf.js 生成
- **Excel 导出** — 19 个页面均可导出 .xlsx
- **历史快照** — 每次点「导出PDF」生成一条本地快照，每个单证最多保留 50 条（「打印」不产生快照）
- **首页工作台** — 本月统计、最近打开的文档、关键词指令栏
- **数据本地** — 不注册、不上传，全部存于浏览器 localStorage

## 技术栈

| 层 | 实现 |
|---|---|
| 页面 | 原生 HTML / CSS / JavaScript，无框架、无打包 |
| PDF | `html2pdf.bundle.min.js`（随仓库分发，本地加载） |
| Excel | `exceljs@4.4.0`（cdn.jsdelivr.net）+ 自研 `excel-export.js` |
| 存储 | 浏览器 `localStorage` |

## 项目结构

```
TRADE_doc/
├── index.html                     # 首页工作台（统计 + 指令栏 + 工具网格 + 最近文档）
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
├── common.js                      # 共享逻辑：i18n、主题、存储、模板系统、PDF 导出、备份恢复
├── common.css                     # 共享样式，含深色主题与打印样式
├── excel-export.js                # Excel 导出：每种单证一个渲染器
├── html2pdf.bundle.min.js         # PDF 生成库
│
├── llms.txt / llms-full.txt       # 供 LLM 抓取的项目说明
├── robots.txt
├── docs/superpowers/              # 设计文档（specs）与实施计划（plans）
├── docs/guide/                    # 架构 / 功能 / 导出 / 工程 / 决策 五章（CLAUDE.md 的详细版）
├── CLAUDE.md                      # 入口：硬约束 + 关键坐标 + 命令 + 导航
├── AGENTS.md                      # 指针：规则只有一份，指向 CLAUDE.md
└── package.json                   # 仅含 @playwright/test 依赖（仓库当前无测试用例）
```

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

所有数据只写入当前浏览器的 `localStorage`，键名带 `getUserId()` 前缀（形如 `user_xxx_doc_data_commercial_invoice`）。**清理浏览器数据会一并清除，且目前没有界面化的备份入口**；`common.js` 里预留了 `backupTRADE_docData()` / `restoreTRADE_docData()`，但尚未接入任何页面。

## 测试

仓库内目前不含测试用例，`package.json` 只保留了 `@playwright/test` 依赖。早期版本的 E2E 测试工程未包含在本仓库中。

## License

MIT
