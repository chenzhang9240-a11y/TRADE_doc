/* ===== TRADE_doc - Shared JavaScript Utilities ===== */

// ===== Constants =====
const CURRENCIES = ['USD','CNY','EUR','GBP','JPY','HKD','AUD','CAD','KRW','SGD','THB','INR','BRL','RUB','MXN'];
const CURRENCY_NAMES = {USD:'美元',CNY:'人民币',EUR:'欧元',GBP:'英镑',JPY:'日元',HKD:'港币',AUD:'澳元',CAD:'加元',KRW:'韩元',SGD:'新元',THB:'泰铢',INR:'卢比',BRL:'雷亚尔',RUB:'卢布',MXN:'比索'};
// 英文模式下的币种说明：以前只有中文，切到 EN 下拉里还是"USD - 美元"
const CURRENCY_NAMES_EN = {USD:'US Dollar',CNY:'Chinese Yuan',EUR:'Euro',GBP:'Pound Sterling',JPY:'Japanese Yen',HKD:'Hong Kong Dollar',AUD:'Australian Dollar',CAD:'Canadian Dollar',KRW:'Korean Won',SGD:'Singapore Dollar',THB:'Thai Baht',INR:'Indian Rupee',BRL:'Brazilian Real',RUB:'Russian Ruble',MXN:'Mexican Peso'};
function currencyLabel(code, isZh) {
  var n = isZh ? CURRENCY_NAMES[code] : CURRENCY_NAMES_EN[code];
  return n ? code + ' - ' + n : code;
}

const DOCUMENT_TYPES = [
  'commercial_invoice','cost_estimation','commercial_quotation','invoice_number',
  'packing_list','proforma_invoice','trade_contract','shipping_mark',
  'currency_converter','certificate_of_origin','payment_calculator',
  'bill_of_lading','insurance_policy','customs_declaration','inspection_certificate',
  'fumigation_certificate','beneficiary_certificate','shipper_letter_instruction',
  'commercial_packing_list'
];

const UTILITY_TOOLS = new Set(['invoice_number','shipping_mark','currency_converter','payment_calculator']);

// ===== i18n =====
const I18N = {
  zh: {
    heroTitle: 'TRADE_doc 外贸单证工具箱',
    heroTitleEn: 'TRADE_doc — Trade Document Generator',
    heroDesc: '涵盖商业发票、装箱单、提单、合同等 19 种外贸单证，支持中英双语切换、A4 横版 PDF 一键导出。',
    heroDescEn: 'Generate 19 trade documents — invoices, packing lists, bills of lading, contracts and more. Bilingual support, one-click A4 PDF export.',
    badge: '免费开源 · 数据本地 · 无需注册',
    badgeEn: 'Free & Open Source · Local Data · No Signup',
    sectionDoc: '单证生成', sectionDocEn: 'Document Generators',
    sectionUtil: '实用工具', sectionUtilEn: 'Utility Tools',
    sectionCert: '物流与认证', sectionCertEn: 'Logistics & Certification',
    startCreate: '开始创建 →', startCreateEn: 'Get Started →',
    startUtil: '立即使用 →', startUtilEn: 'Use Now →',
    docCount: '7 款工具', docCountEn: '7 Tools',
    toolCount: '4 款工具', toolCountEn: '4 Tools',
    certCount: '8 款工具', certCountEn: '8 Tools',
    footerNote: '所有数据仅存储在浏览器本地，不会上传至任何服务器',
    footerNoteEn: 'All data is stored locally in your browser and never uploaded to any server.',
    featCustoms: '海关清关', featCustomsEn: 'Customs Clearance',
    featCustomsDesc: '单证规范，直接导出', featCustomsDescEn: 'Standard docs, direct export',
    featPdf: 'PDF 导出', featPdfEn: 'PDF Export',
    featPdfDesc: 'A4 横版，专业排版', featPdfDescEn: 'A4 landscape, professional',
    featBilingual: '中英双语', featBilingualEn: 'Bilingual',
    featBilingualDesc: '英文为主，中文辅助', featBilingualDescEn: 'English primary, Chinese assist',
    featLocal: '数据本地', featLocalEn: 'Local Data',
    featLocalDesc: '浏览器存储，不上传', featLocalDescEn: 'Browser storage, no upload',
    backHome: '返回主页', loadSample: '加载示例', clear: '清空',
    preview: '预览 →', backEdit: '← 返回编辑', exportPdf: '导出PDF', exportExcel: '导出Excel', generating: '生成中...',
    print: '打印',
    formEditor: 'Form Editor / 表单编辑', previewTab: 'Preview / 预览', historyTab: 'History / 历史记录',
    searchPlaceholder: '按编号搜索...', records: '条记录', clearAll: '清除全部',
    noHistory: '暂无记录，导出 PDF 时会自动保存数据快照。',
    restore: '恢复', delete: '删除',
    clearTitle: '清空确认', clearMsg: '确定要清空所有内容吗？', cancel: '取消',
    addItem: '+ Add Item / 添加项目',
    uploadLogo: 'Upload / 上传', logoHint: 'Recommended 200x60px, PNG/JPG/SVG, auto-fit',
    logoLabel: 'Company Logo / 企业 Logo',
    toggleLang: '中文/English',
    save: '保存', saveTemplate: '保存模板',
    dataMgmtTitle: '数据备份与恢复',
    dataMgmtDesc: '将所有本地数据（包含已存单据、历史快照、模板配置等）导出为 JSON 备份文件，或从备份恢复。',
    btnBackup: '备份全部数据 (JSON)',
    btnRestore: '恢复备份数据',
    restoreConfirm: '导入备份将完全覆盖所有现有的单证和配置数据，且不可撤销！您确定要继续吗？',
    restoreSuccess: '数据恢复成功！正在重新载入页面...',
    invalidBackupFile: '无效的备份文件格式！',
  },
  en: {
    heroTitle: 'TRADE_doc — Trade Document Generator',
    heroTitleEn: 'TRADE_doc — Trade Document Generator',
    heroDesc: 'Generate 19 trade documents — invoices, packing lists, bills of lading, contracts and more. Bilingual support, one-click A4 PDF export.',
    heroDescEn: 'Generate 19 trade documents — invoices, packing lists, bills of lading, contracts and more. Bilingual support, one-click A4 PDF export.',
    badge: 'Free & Open Source · Local Data · No Signup',
    badgeEn: 'Free & Open Source · Local Data · No Signup',
    sectionDoc: 'Documents', sectionDocEn: 'Document Generators',
    sectionUtil: 'Tools', sectionUtilEn: 'Utility Tools',
    sectionCert: 'Logistics & Certification', sectionCertEn: 'Logistics & Certification',
    startCreate: 'Get Started →', startCreateEn: 'Get Started →',
    startUtil: 'Use Now →', startUtilEn: 'Use Now →',
    docCount: '7 Tools', docCountEn: '7 Tools',
    toolCount: '4 Tools', toolCountEn: '4 Tools',
    certCount: '8 Tools', certCountEn: '8 Tools',
    footerNote: 'All data is stored locally in your browser and never uploaded to any server.',
    footerNoteEn: 'All data is stored locally in your browser and never uploaded to any server.',
    featCustoms: 'Customs Clearance', featCustomsEn: 'Customs Clearance',
    featCustomsDesc: 'Standard docs, direct export', featCustomsDescEn: 'Standard docs, direct export',
    featPdf: 'PDF Export', featPdfEn: 'PDF Export',
    featPdfDesc: 'A4 landscape, professional', featPdfDescEn: 'A4 landscape, professional',
    featBilingual: 'Bilingual', featBilingualEn: 'Bilingual',
    featBilingualDesc: 'English primary, Chinese assist', featBilingualDescEn: 'English primary, Chinese assist',
    featLocal: 'Local Data', featLocalEn: 'Local Data',
    featLocalDesc: 'Browser storage, no upload', featLocalDescEn: 'Browser storage, no upload',
    backHome: 'Home', loadSample: 'Load Sample', clear: 'Clear',
    preview: 'Preview →', backEdit: '← Back to Edit', exportPdf: 'Export PDF', exportExcel: 'Export Excel', generating: 'Generating...',
    print: 'Print',
    formEditor: 'Form Editor', previewTab: 'Preview', historyTab: 'History',
    searchPlaceholder: 'Search by reference...', records: 'snapshots', clearAll: 'Clear All',
    noHistory: 'No history yet. Export PDF to save a snapshot.',
    restore: 'Restore', delete: 'Delete',
    clearTitle: 'Clear All Fields', clearMsg: 'Are you sure you want to clear all fields?', cancel: 'Cancel',
    addItem: '+ Add Item',
    uploadLogo: 'Upload', logoHint: 'Recommended 200x60px, PNG/JPG/SVG, auto-fit',
    logoLabel: 'Company Logo',
    toggleLang: 'EN/中文',
    save: 'Save', saveTemplate: 'Save Template',
    dataMgmtTitle: 'Data Backup & Restore',
    dataMgmtDesc: 'Export all local data (including documents, templates, history) as a JSON file, or restore from a backup.',
    btnBackup: 'Backup All Data (JSON)',
    btnRestore: 'Restore Backup Data',
    restoreConfirm: 'Importing backup will completely overwrite all existing documents and settings, and cannot be undone. Are you sure you want to proceed?',
    restoreSuccess: 'Data restored successfully! Reloading page...',
    invalidBackupFile: 'Invalid backup file format!',
  }
};

// ===== Document Metadata =====
const DOC_META = {
  commercial_invoice: { title: 'Commercial Invoice Generator', titleZh: '商业发票', gradient: '#581c87, #7e22ce', badge: '#7c3aed', page: 'commercial-invoice.html' },
  cost_estimation: { title: 'Cost Estimation Generator', titleZh: '成本估算单', gradient: '#1e3a8a, #2563eb', badge: '#1d4ed8', page: 'cost-estimation.html' },
  commercial_quotation: { title: 'Commercial Quotation Generator', titleZh: '商业报价单', gradient: '#064e3b, #059669', badge: '#059669', page: 'commercial-quotation.html' },
  invoice_number: { title: 'Invoice Number Generator', titleZh: '发票编号生成器', gradient: '#7c2d12, #ea580c', badge: '#c2410c', page: 'invoice-number.html' },
  packing_list: { title: 'Packing List Generator', titleZh: '装箱单', gradient: '#134e4a, #0d9488', badge: '#0f766e', page: 'packing-list.html' },
  proforma_invoice: { title: 'Proforma Invoice Generator', titleZh: '形式发票', gradient: '#312e81, #4f46e5', badge: '#3730a3', page: 'proforma-invoice.html' },
  trade_contract: { title: 'Trade Contract Generator', titleZh: '外贸合同', gradient: '#0f172a, #334155', badge: '#334155', page: 'trade-contract.html' },
  shipping_mark: { title: 'Shipping Mark Generator', titleZh: '唛头生成器', gradient: '#164e63, #06b6d4', badge: '#0891b2', page: 'shipping-mark.html' },
  currency_converter: { title: 'Currency Converter', titleZh: '汇率换算', gradient: '#881337, #e11d48', badge: '#be123c', page: 'currency-converter.html' },
  certificate_of_origin: { title: 'Certificate of Origin', titleZh: '原产地证明', gradient: '#78350f, #d97706', badge: '#b45309', page: 'certificate-of-origin.html' },
  payment_calculator: { title: 'Payment Terms Calculator', titleZh: '付款条款计算器', gradient: '#0c4a6e, #0ea5e9', badge: '#0369a1', page: 'payment-calculator.html' },
  bill_of_lading: { title: 'Bill of Lading Generator', titleZh: '提单', gradient: '#022c22, #10b981', badge: '#047857', page: 'bill-of-lading.html' },
  insurance_policy: { title: 'Insurance Policy Generator', titleZh: '保险单', gradient: '#831843, #db2777', badge: '#be185d', page: 'insurance-policy.html' },
  customs_declaration: { title: 'Customs Declaration Generator', titleZh: '报关单', gradient: '#581c87, #a855f7', badge: '#9333ea', page: 'customs-declaration.html' },
  inspection_certificate: { title: 'Inspection Certificate Generator', titleZh: '检验证书', gradient: '#713f12, #eab308', badge: '#ca8a04', page: 'inspection-certificate.html' },
  fumigation_certificate: { title: 'Fumigation Certificate Generator', titleZh: '熏蒸证书', gradient: '#14532d, #22c55e', badge: '#15803d', page: 'fumigation-certificate.html' },
  beneficiary_certificate: { title: 'Beneficiary Certificate Generator', titleZh: '受益人证明', gradient: '#431407, #c2410c', badge: '#7c2d12', page: 'beneficiary-certificate.html' },
  shipper_letter_instruction: { title: "Shipper's Letter of Instruction", titleZh: '发货人委托书', gradient: '#1e3a8a, #3b82f6', badge: '#1e40af', page: 'shipper-letter-instruction.html' },
  commercial_packing_list: { title: 'Commercial Packing List Generator', titleZh: '详细装箱单', gradient: '#312e81, #6366f1', badge: '#4338ca', page: 'commercial-packing-list.html' },
};

const PDF_PREFIX = {
  commercial_invoice:'Commercial_Invoice', cost_estimation:'Cost_Estimation', commercial_quotation:'Commercial_Quotation',
  invoice_number:'Invoice_Number', packing_list:'Packing_List', proforma_invoice:'Proforma_Invoice',
  trade_contract:'Trade_Contract', shipping_mark:'Shipping_Mark', currency_converter:'Currency_Converter',
  certificate_of_origin:'Certificate_of_Origin', payment_calculator:'Payment_Terms', bill_of_lading:'Bill_of_Lading',
  insurance_policy:'Insurance_Policy', customs_declaration:'Customs_Declaration', inspection_certificate:'Inspection_Certificate',
  fumigation_certificate:'Fumigation_Certificate', beneficiary_certificate:'Beneficiary_Certificate',
  shipper_letter_instruction:'Shippers_Letter_Instruction', commercial_packing_list:'Commercial_Packing_List',
};

// ===== Home Page Doc Card Data =====
const DOC_CARDS = [
  // Document Generators
  { type:'commercial_invoice', title:'Commercial Invoice', subtitle:'商业发票', desc:'符合国际贸易规范的商业发票，涵盖买卖双方、商品明细与金额汇总。', descEn:'Commercial invoices complying with international trade standards with auto-summary.', features:['海关清关','自动汇总','正式发票'], featuresEn:['Customs Clearance','Auto Summary','Formal Invoice'] },
  { type:'packing_list', title:'Packing List', subtitle:'装箱单', desc:'详细列出货品包装信息的装箱单，与商业发票配套使用。', descEn:'Detailed packing list used alongside commercial invoices.', features:['包装明细','重量汇总','体积计算'], featuresEn:['Packing Details','Weight Summary','Volume Calc'] },
  { type:'proforma_invoice', title:'Proforma Invoice', subtitle:'形式发票', desc:'装船前发给买方的形式发票，用于申请进口许可证、开立信用证。', descEn:'Proforma invoice for import license application and L/C opening.', features:['信用证开立','进口许可','预开发票'], featuresEn:['L/C Opening','Import License','Pre-invoice'] },
  { type:'commercial_quotation', title:'Commercial Quotation', subtitle:'商业报价单', desc:'专业外贸报价单，涵盖买卖双方信息、付款与交货条款。', descEn:'Professional foreign trade quotation with flexible terms.', features:['条款灵活','折扣计算','签名确认'], featuresEn:['Flexible Terms','Discount Calc','Signature'] },
  { type:'trade_contract', title:'Trade Contract', subtitle:'外贸合同', desc:'买卖双方正式外贸合同，涵盖商业条款、法律条款与双方签署。', descEn:'Formal trade contract with commercial and legal clauses.', features:['条款完整','双方签署','法律条款'], featuresEn:['Complete Terms','Dual Signature','Legal Clauses'] },
  { type:'cost_estimation', title:'Cost Estimation', subtitle:'成本估算单', desc:'面向出口报价的详细成本分解工具，自动叠加利润、税金。', descEn:'Detailed cost breakdown for export pricing.', features:['分项核算','利润叠加','多币种'], featuresEn:['Itemized Calc','Profit Markup','Multi-currency'] },
  { type:'certificate_of_origin', title:'Certificate of Origin', subtitle:'原产地证明', desc:'原产地证明参考模板，包含出口商、收货人、运输路线。', descEn:'Certificate of origin reference template.', features:['参考模板','关税优惠','贸易合规'], featuresEn:['Reference Template','Tariff Benefit','Trade Compliance'] },
  // Utility Tools
  { type:'currency_converter', title:'Currency Converter', subtitle:'汇率换算', desc:'实时汇率换算工具，支持手动输入汇率。', descEn:'Currency converter with manual rate input.', features:['手动汇率','批量换算','历史记录'], featuresEn:['Manual Rate','Batch Convert','History'] },
  { type:'payment_calculator', title:'Payment Terms Calculator', subtitle:'付款条款计算器', desc:'快速计算外贸合同各阶段付款金额。', descEn:'Calculate payment amounts for trade contracts.', features:['付款模板','金额分解','灵活配置'], featuresEn:['Payment Presets','Amount Breakdown','Custom Config'] },
  { type:'invoice_number', title:'Invoice Number Generator', subtitle:'发票编号生成器', desc:'按规则自动生成和管理发票编号。', descEn:'Auto-generate and manage invoice numbers.', features:['规则配置','批量生成','编号管理'], featuresEn:['Rule Config','Batch Generate','Number Mgmt'] },
  { type:'shipping_mark', title:'Shipping Mark Generator', subtitle:'唛头生成器', desc:'快速生成标准化外箱唛头，三种样式可选。', descEn:'Generate standardized shipping marks with 3 styles.', features:['三种样式','一键复制','实时更新'], featuresEn:['3 Styles','One-click Copy','Live Update'] },
  // Logistics & Certification
  { type:'bill_of_lading', title:'Bill of Lading', subtitle:'提单', desc:'提单参考模板，包含发货人、收货人、通知方等信息。', descEn:'Bill of lading reference template.', features:['参考模板','船名航次','三方信息'], featuresEn:['Reference Template','Vessel/Voyage','Tri-party Info'] },
  { type:'insurance_policy', title:'Insurance Policy', subtitle:'保险单', desc:'保险单参考模板，涵盖投保人与受益人信息。', descEn:'Insurance policy reference template.', features:['参考模板','自动算费','险别选择'], featuresEn:['Reference Template','Auto Premium','Coverage Type'] },
  { type:'customs_declaration', title:'Customs Declaration', subtitle:'报关单', desc:'报关单参考模板，包含申报人信息与商品明细。', descEn:'Customs declaration reference template.', features:['参考模板','HS编码','贸易方式'], featuresEn:['Reference Template','HS Code','Trade Mode'] },
  { type:'inspection_certificate', title:'Inspection Certificate', subtitle:'检验证书', desc:'检验证书参考模板，包含检验标准与结果。', descEn:'Inspection certificate reference template.', features:['参考模板','批次管理','ISO标准'], featuresEn:['Reference Template','Batch Mgmt','ISO Standard'] },
  { type:'fumigation_certificate', title:'Fumigation Certificate', subtitle:'熏蒸证书', desc:'熏蒸证书参考模板，包含熏蒸剂类型、方法等信息。', descEn:'Fumigation certificate reference template.', features:['参考模板','熏蒸记录','检疫证明'], featuresEn:['Reference Template','Fumigation Log','Quarantine Cert'] },
  { type:'beneficiary_certificate', title:'Beneficiary Certificate', subtitle:'受益人证明', desc:'受益人证明参考模板，包含信用证号码、开证行。', descEn:'Beneficiary certificate reference template.', features:['参考模板','信用证','开证行'], featuresEn:['Reference Template','L/C','Issuing Bank'] },
  { type:'shipper_letter_instruction', title:"Shipper's Letter of Instruction", subtitle:'发货人委托书', desc:'向货代提供详细发货指示的委托书。', descEn:"Letter of instruction for freight forwarders.", features:['货代委托','运输指示','特殊要求'], featuresEn:['Forwarder SLI','Shipping Directive','Special Req'] },
  { type:'commercial_packing_list', title:'Commercial Packing List', subtitle:'详细装箱单', desc:'详细的商业装箱单，涵盖每项商品的包装信息。', descEn:'Detailed commercial packing list with itemized packaging.', features:['详细装箱','CBM计算','集装箱信息'], featuresEn:['Detailed Packing','CBM Calc','Container Info'] },
];

// ===== SVG Icons =====
const ICONS = {
  FileText: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>',
  Package: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
  ClipboardList: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6"/><path d="M9 16h6"/></svg>',
  DollarSign: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
  FileSignature: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M9 15l1.343-1.343a3 3 0 0 1 4.131 0l.171.172a2 2 0 0 1 0 2.828L13 18"/></svg>',
  Calculator: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="8" x2="8" y1="10" y2="10"/><line x1="12" x2="12" y1="10" y2="10"/><line x1="16" x2="16" y1="10" y2="10"/><line x1="8" x2="8" y1="14" y2="14"/><line x1="12" x2="12" y1="14" y2="14"/><line x1="16" x2="16" y1="14" y2="14"/><line x1="8" x2="8" y1="18" y2="18"/><line x1="12" x2="12" y1="18" y2="18"/><line x1="16" x2="16" y1="18" y2="18"/></svg>',
  Globe: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
  ArrowLeftRight: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m8 3 4 4-4 4"/><path d="M4 7h8"/><path d="m16 21 4-4-4-4"/><path d="M20 17h-8"/></svg>',
  CreditCard: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>',
  Hash: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/></svg>',
  Tag: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/></svg>',
  Anchor: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="3"/><line x1="12" x2="12" y1="22" y2="8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/></svg>',
  Shield: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6l8-4 8 4Z"/></svg>',
  FileSearch: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><circle cx="15" cy="15" r="3"/><path d="m20 20-1.5-1.5"/></svg>',
  ScrollText: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 9V5a2 2 0 0 0-2-2H8"/><line x1="10" x2="14" y1="9" y2="9"/><line x1="10" x2="14" y1="13" y2="13"/></svg>',
  Bug: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/><path d="M6.53 9C4.6 8.8 3 7.1 3 5"/><path d="M6 13H2"/><path d="M3 21c0-2.1 1.7-3.9 3.8-4"/><path d="M20.97 5c0 2.1-1.6 3.8-3.5 4"/><path d="M22 13h-4"/><path d="M17.2 17c2.1.1 3.8 1.9 3.8 4"/></svg>',
  Award: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M8.271 14.055 5 21l3.271-2.105L12 21l2.729-2.105L18 21l-3.271-6.945"/><path d="M15.5 5.5a5.5 5.5 0 0 1-7 0"/></svg>',
  Plane: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>',
  PackageCheck: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/><path d="m16.5 14.5 2 2 3.5-3.5"/></svg>',
  ShieldCheck: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6l8-4 8 4Z"/><path d="m9 12 2 2 4-4"/></svg>',
  FileOutput: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/></svg>',
  Globe2: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 1 0 10 10H12z"/><path d="M2 12a10 10 0 0 1 10-10v22A10 10 0 0 1 2 12z"/></svg>',
  Database: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.657 4.03 3 9 3s9-1.343 9-3V5"/><path d="M3 12c0 1.657 4.03 3 9 3s9-1.343 9-3"/></svg>',
  FileStack: '<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/></svg>',
  Languages: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 6 6"/><path d="m4 14 6-6 3 3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg>',
  Sun: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
  Moon: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
  Upload: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17,8 12,3 7,8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>',
  X: '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  ArrowLeft: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
  Clock: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>',
};

function svg(name, size, color) {
  let s = ICONS[name];
  if (!s) return '';
  if (size) {
    s = s.replace(/width="[^"]*"/, 'width="'+size+'"').replace(/height="[^"]*"/, 'height="'+size+'"');
  }
  if (color) s = s.replace('currentColor', color);
  return s;
}

// ===== Doc card gradient and badge colors =====
const DOC_GRADIENTS = {
  commercial_invoice:'#581c87, #7e22ce', packing_list:'#134e4a, #0d9488', proforma_invoice:'#312e81, #4f46e5',
  commercial_quotation:'#064e3b, #059669', trade_contract:'#0f172a, #334155', cost_estimation:'#1e3a8a, #2563eb',
  certificate_of_origin:'#78350f, #d97706', currency_converter:'#881337, #e11d48', payment_calculator:'#0c4a6e, #0ea5e9',
  invoice_number:'#7c2d12, #ea580c', shipping_mark:'#164e63, #06b6d4', bill_of_lading:'#022c22, #10b981',
  insurance_policy:'#831843, #db2777', customs_declaration:'#581c87, #a855f7', inspection_certificate:'#713f12, #eab308',
  fumigation_certificate:'#14532d, #22c55e', beneficiary_certificate:'#431407, #c2410c',
  shipper_letter_instruction:'#1e3a8a, #3b82f6', commercial_packing_list:'#312e81, #6366f1',
};
const DOC_BADGES = {
  commercial_invoice:'#7c3aed', packing_list:'#0f766e', proforma_invoice:'#3730a3',
  commercial_quotation:'#059669', trade_contract:'#334155', cost_estimation:'#1d4ed8',
  certificate_of_origin:'#b45309', currency_converter:'#be123c', payment_calculator:'#0369a1',
  invoice_number:'#c2410c', shipping_mark:'#0891b2', bill_of_lading:'#047857',
  insurance_policy:'#be185d', customs_declaration:'#9333ea', inspection_certificate:'#ca8a04',
  fumigation_certificate:'#15803d', beneficiary_certificate:'#7c2d12',
  shipper_letter_instruction:'#1e40af', commercial_packing_list:'#4338ca',
};
const DOC_ICONS = {
  commercial_invoice:'FileText', packing_list:'Package', proforma_invoice:'ClipboardList',
  commercial_quotation:'DollarSign', trade_contract:'FileSignature', cost_estimation:'Calculator',
  certificate_of_origin:'Globe', currency_converter:'ArrowLeftRight', payment_calculator:'CreditCard',
  invoice_number:'Hash', shipping_mark:'Tag', bill_of_lading:'Anchor',
  insurance_policy:'Shield', customs_declaration:'FileSearch', inspection_certificate:'ScrollText',
  fumigation_certificate:'Bug', beneficiary_certificate:'Award',
  shipper_letter_instruction:'Plane', commercial_packing_list:'PackageCheck',
};

// ===== User & Key Management =====
function getUserId() {
  let id = localStorage.getItem('invoice_gen_user_id');
  if (!id) {
    id = 'user_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    localStorage.setItem('invoice_gen_user_id', id);
  }
  return id;
}
function userKey(key) { return getUserId() + '_' + key; }

// ===== Snapshot Management =====
function loadSnapshots(dt) {
  try {
    const raw = localStorage.getItem(userKey('doc_snapshots_' + dt));
    return raw ? JSON.parse(raw) : [];
  } catch(e) { return []; }
}
function saveSnapshots(dt, snaps) {
  try { localStorage.setItem(userKey('doc_snapshots_' + dt), JSON.stringify(snaps.slice(0, 50))); } catch(e) {
    console.warn('[TRADE_doc] Failed to save snapshots for', dt, e.message);
    if (isQuotaError(e)) {
      window.__storageFull = true;
      try {
        showToast(getLang() === 'zh'
          ? '存储空间已满，历史快照没保存成功；请到「数据管理」清理'
          : 'Storage full — snapshot not saved. Clean up in Data Manager.', 'warn');
      } catch (_) {}
    }
  }
}
function addSnapshot(dt, ref, data) {
  const snap = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2,7),
    docType: dt, label: ref || 'draft', ref: ref || '',
    exportedAt: new Date().toISOString(),
    // 首页「本月导出」按这个字段统计：以前只写 exportedAt，统计读 _createdAt，永远是 0
    _createdAt: Date.now(),
    data: JSON.parse(JSON.stringify(data))
  };
  const existing = loadSnapshots(dt);
  existing.unshift(snap);
  saveSnapshots(dt, existing);
  return snap;
}
function deleteSnapshot(dt, id) {
  const existing = loadSnapshots(dt);
  saveSnapshots(dt, existing.filter(s => s.id !== id));
}
function clearAllSnapshots(dt) {
  saveSnapshots(dt, []);
}

// ===== F2：数据管理（2026-12）=====
// localStorage 没有索引，只能按 key 前缀归类。口径与首页统计保持一致：
//   <uid>_doc_data_<dt>       当前单据（每类一份，覆盖式保存）
//   <uid>_doc_meta_<dt>       保存元信息（version / savedAt / bytes / hash）
//   <uid>_doc_snapshots_<dt>  历史快照（导出时写入，最多 50 条）
//   <uid>_orders_v1           订单主数据
//   <uid>_<dt>_templates_v1   模板
//   <uid>_*_prefill_*         一次性预填（导航后应被消费，失败会残留）
//   <uid>_fx_rates_*          汇率缓存
//   其余                      设置（语言 / 主题 / PDF 模式 / AI 配置）
//
// 字节口径：按 UTF-16 计 2 * (key.length + value.length)。浏览器常见上限约 5MB，
// 这里只做“估算”，真实配额以写入失败为准（见 isQuotaError / saveDocData）。
var STORAGE_ASSUMED_QUOTA_BYTES = 5 * 1024 * 1024;

var STORAGE_CATEGORY_ORDER = ['documents', 'snapshots', 'meta', 'orders', 'templates', 'fx', 'prefills', 'settings', 'other'];

var STORAGE_CATEGORY_LABELS = {
  documents: { zh: '单据数据', en: 'Documents' },
  snapshots: { zh: '历史快照', en: 'Snapshots' },
  meta: { zh: '单据元信息', en: 'Doc metadata' },
  orders: { zh: '订单', en: 'Orders' },
  templates: { zh: '模板', en: 'Templates' },
  fx: { zh: '汇率缓存', en: 'FX cache' },
  prefills: { zh: '一次性预填', en: 'One-time prefills' },
  settings: { zh: '设置', en: 'Settings' },
  other: { zh: '其他 / 其他用户', en: 'Other / other users' }
};

function storageCategoryOf(key) {
  var uid = getUserId();
  if (key === 'invoice_gen_user_id' || key === 'app_lang' || key === 'app_geo_lang' ||
      key === 'app_theme' || key === 'pdf_mode' || key === 'pdf_autoprint' || key === 'ai_config') {
    return 'settings';
  }
  if (key.indexOf(uid + '_doc_data_') === 0) return 'documents';
  if (key.indexOf(uid + '_doc_snapshots_') === 0) return 'snapshots';
  if (key.indexOf(uid + '_doc_meta_') === 0) return 'meta';
  if (key === uid + '_orders_v1') return 'orders';
  if (key.indexOf(uid + '_') === 0 && /_templates_v1$/.test(key)) return 'templates';
  if (key.indexOf(uid + '_order_prefill_') === 0 ||
      key.indexOf(uid + '_src_prefill_') === 0 ||
      key.indexOf(uid + '_ai_prefill_') === 0) return 'prefills';
  if (key.indexOf(uid + '_fx_rates_') === 0) return 'fx';
  return 'other';
}

function getStorageBytes(key, value) {
  return 2 * ((key ? key.length : 0) + (value ? value.length : 0));
}

function formatBytes(n) {
  n = Number(n) || 0;
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
  return (n / (1024 * 1024)).toFixed(2) + ' MB';
}

function isQuotaError(err) {
  if (!err) return false;
  return err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    err.code === 22 || err.code === 1014;
}

// 汇总报告：分类占用 + 19 类单据明细 + 一次性预填 / 未知 key。
// 快照只算条数与字节，不把 data 全量带出（查看时再按需 loadSnapshots）。
function getStorageReport() {
  var uid = getUserId();
  var categories = {};
  STORAGE_CATEGORY_ORDER.forEach(function (k) { categories[k] = { key: k, count: 0, bytes: 0 }; });
  var totalBytes = 0;
  var docs = {};
  var prefillKeys = [];
  var otherKeys = [];
  var docCount = 0, snapshotCount = 0, orderCount = 0, templateCount = 0;

  function ensureDoc(dt) {
    if (!docs[dt]) {
      docs[dt] = {
        dt: dt, dataBytes: 0, metaBytes: 0, snapshotBytes: 0,
        snapshotCount: 0, savedAt: 0, ref: '', summary: '', meta: null, lastSnapshotAt: 0
      };
    }
    return docs[dt];
  }

  for (var i = 0; i < localStorage.length; i++) {
    var key = localStorage.key(i);
    var val = localStorage.getItem(key) || '';
    var bytes = getStorageBytes(key, val);
    totalBytes += bytes;
    var cat = storageCategoryOf(key);
    categories[cat].count++;
    categories[cat].bytes += bytes;

    if (cat === 'documents') {
      docCount++;
      var dt = key.slice((uid + '_doc_data_').length);
      var d = ensureDoc(dt);
      d.dataBytes = bytes;
      try {
        var parsed = JSON.parse(val);
        d.savedAt = parsed._updatedAt || 0;
        d.ref = getDocRef(dt, parsed) || '';
        d.summary = getDocSummary(dt, parsed) || '';
      } catch (e) {}
    } else if (cat === 'meta') {
      var dt2 = key.slice((uid + '_doc_meta_').length);
      var dm = ensureDoc(dt2);
      dm.metaBytes = bytes;
      try { dm.meta = JSON.parse(val); } catch (e) {}
      if (dm.meta && dm.meta.savedAt && dm.meta.savedAt > dm.savedAt) dm.savedAt = dm.meta.savedAt;
    } else if (cat === 'snapshots') {
      var dt3 = key.slice((uid + '_doc_snapshots_').length);
      var ds = ensureDoc(dt3);
      ds.snapshotBytes = bytes;
      try {
        var arr = JSON.parse(val);
        if (Array.isArray(arr)) {
          ds.snapshotCount = arr.length;
          snapshotCount += arr.length;
          if (arr.length) {
            ds.lastSnapshotAt = Date.parse(arr[0].exportedAt) || 0;
            if (!ds.ref && arr[0].ref) ds.ref = arr[0].ref;
          }
        }
      } catch (e) {}
    } else if (cat === 'orders') {
      try { var od = JSON.parse(val); orderCount = (od && od.orders && od.orders.length) || 0; } catch (e) {}
    } else if (cat === 'templates') {
      try {
        var td = JSON.parse(val);
        ((td && td.templates) || []).forEach(function (t) { if (t && !t.builtIn) templateCount++; });
      } catch (e) {}
    } else if (cat === 'prefills') {
      prefillKeys.push({ key: key, bytes: bytes });
    } else if (cat === 'other') {
      otherKeys.push({ key: key, bytes: bytes });
    }
  }

  // 每类单据都列出（未保存的也给一行），有数据的排前面、按最后保存倒序
  var list = Object.keys(DOC_META).map(function (dt) {
    var d = ensureDoc(dt);
    d.titleZh = DOC_META[dt].titleZh;
    d.title = DOC_META[dt].title;
    d.page = DOC_META[dt].page;
    return d;
  });
  list.sort(function (a, b) {
    var ah = a.dataBytes > 0 ? 1 : 0, bh = b.dataBytes > 0 ? 1 : 0;
    if (ah !== bh) return bh - ah;
    return (b.savedAt || 0) - (a.savedAt || 0);
  });

  var quotaBytes = STORAGE_ASSUMED_QUOTA_BYTES;
  return {
    totalBytes: totalBytes,
    quotaBytes: quotaBytes,
    percent: quotaBytes ? Math.min(100, totalBytes / quotaBytes * 100) : 0,
    categories: categories,
    docs: list,
    docCount: docCount,
    snapshotCount: snapshotCount,
    orderCount: orderCount,
    templateCount: templateCount,
    prefillKeys: prefillKeys,
    prefillBytes: prefillKeys.reduce(function (s, x) { return s + x.bytes; }, 0),
    otherKeys: otherKeys,
    otherBytes: otherKeys.reduce(function (s, x) { return s + x.bytes; }, 0)
  };
}

// 删除一类单据的存储：data + meta 必须成组删；历史默认保留，只有显式 includeHistory 才删
function deleteDocStorage(dt, opts) {
  opts = opts || {};
  var keys = [userKey('doc_data_' + dt), userKey('doc_meta_' + dt)];
  if (opts.includeHistory) keys.push(userKey('doc_snapshots_' + dt));
  var removed = 0;
  keys.forEach(function (key) {
    try {
      var val = localStorage.getItem(key);
      if (val === null) return;
      removed += getStorageBytes(key, val);
      localStorage.removeItem(key);
    } catch (e) {}
  });
  return removed;
}

// 把历史快照恢复成当前单据：只覆盖 doc_data（saveDocData 会更新 meta），快照本身保留
function restoreSnapshotToDoc(dt, id) {
  var snaps = loadSnapshots(dt);
  var snap = snaps.find(function (s) { return s.id === id; });
  if (!snap || !snap.data) return { ok: false };
  try {
    var next = JSON.parse(JSON.stringify(snap.data));
    saveDocData(dt, next);
    return { ok: true, ref: getDocRef(dt, next) || snap.ref || '' };
  } catch (e) {
    return { ok: false, error: e && e.message };
  }
}

// 删除当前用户全部历史快照（整条 key 删掉，不留空数组）；当前单据不受影响
function deleteAllSnapshotStorage() {
  var uid = getUserId();
  var keys = [];
  for (var i = 0; i < localStorage.length; i++) {
    var key = localStorage.key(i);
    if (key.indexOf(uid + '_doc_snapshots_') === 0) keys.push(key);
  }
  var bytes = 0, count = 0;
  keys.forEach(function (key) {
    try {
      var val = localStorage.getItem(key);
      bytes += getStorageBytes(key, val);
      try { var arr = JSON.parse(val); if (Array.isArray(arr)) count += arr.length; } catch (e) {}
      localStorage.removeItem(key);
    } catch (e) {}
  });
  return { count: count, bytes: bytes };
}

// 一次性预填：正常导航后会被消费，用户取消/刷新会残留
function purgePrefillStorage() {
  var uid = getUserId();
  var prefixes = [uid + '_order_prefill_', uid + '_src_prefill_', uid + '_ai_prefill_'];
  var keys = [];
  for (var i = 0; i < localStorage.length; i++) {
    var key = localStorage.key(i);
    if (prefixes.some(function (p) { return key.indexOf(p) === 0; })) keys.push(key);
  }
  var removed = 0;
  keys.forEach(function (key) {
    try {
      var val = localStorage.getItem(key);
      removed += getStorageBytes(key, val);
      localStorage.removeItem(key);
    } catch (e) {}
  });
  return { count: keys.length, bytes: removed };
}

// 删除当前用户的全部单据（data + meta；可选连历史一起删）；订单 / 模板 / 设置一律不动
function deleteAllDocStorage(opts) {
  opts = opts || {};
  var uid = getUserId();
  var dts = {};
  for (var i = 0; i < localStorage.length; i++) {
    var key = localStorage.key(i);
    if (key.indexOf(uid + '_doc_data_') === 0) dts[key.slice((uid + '_doc_data_').length)] = true;
    if (opts.includeHistory && key.indexOf(uid + '_doc_snapshots_') === 0) {
      dts[key.slice((uid + '_doc_snapshots_').length)] = true;
    }
  }
  var removed = 0, count = 0;
  Object.keys(dts).forEach(function (dt) {
    var b = deleteDocStorage(dt, { includeHistory: !!opts.includeHistory });
    if (b > 0) { removed += b; count++; }
  });
  return { count: count, bytes: removed };
}

function exportJsonFile(filename, obj) {
  var safe = String(filename || 'TRADE_doc_export.json').replace(/[\\/:*?"<>|\s]+/g, '_');
  if (!/\.json$/i.test(safe)) safe += '.json';
  var blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = safe;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
  return safe;
}


// ===== Language & Theme =====
function getLang() {
  var saved = localStorage.getItem('app_lang');
  if (saved) return saved;
  // Check if we already did geo detection
  var geo = localStorage.getItem('app_geo_lang');
  if (geo) return geo;
  // Fallback: browser language
  var navLang = (navigator.language || navigator.userLanguage || 'zh-CN').toLowerCase();
  if (navLang.startsWith('en')) return 'en';
  return 'zh';
}

// ===== Service Worker（离线可用，2026-11 B5）=====
// 只在真实域名下注册：localhost / 127.0.0.1 是开发和 Playwright 跑测试的地方，
// 一旦注册了 SW，改了文件刷新还是旧缓存，测试也会读到上一次的内容。
// 想在本机验证离线能力，用 ?sw=1 打开任意页面即可强制注册。
(function registerServiceWorker() {
  if (typeof navigator === 'undefined' || !navigator.serviceWorker) return;
  if (location.protocol === 'file:') return;
  var host = location.hostname;
  var isLocal = host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || host === '';
  var force = /[?&]sw=1\b/.test(location.search);
  if (isLocal && !force) {
    // 本机不注册。但如果之前在 localhost 用 ?sw=1 试过离线，会残留一个 SW，
    // 之后每次打开都读到旧缓存 —— 现象是"页面里有新按钮，点下去却报模块没加载"。
    // 这里主动清掉，免得开发机被自己的一次离线实验长期污染。
    if (navigator.serviceWorker.getRegistrations) {
      navigator.serviceWorker.getRegistrations().then(function (regs) {
        regs.forEach(function (r) { r.unregister(); });
      }).catch(function () { /* 忽略 */ });
    }
    return;
  }
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function (e) {
      console.warn('[TRADE_doc] Service Worker 注册失败:', e && e.message);
    });
  });
})();

// ===== 订单预填（阶段 C · 1b）=====
// 订单页点「用这个订单开单」会写一个一次性 key（order_prefill_<dt>），
// 然后带 ?order=<id> 跳到单据页。这里在页面 init() 之后把它合并进 data。
//
// 为什么不让页面各自改 init()：19 个页面各有一份 init，改一遍就是 19 处风险；
// 统一在 window.load 时补一刀，页面代码一行都不用动。
function applyOrderPrefill() {
  try {
    var m = /[?&]order=([A-Za-z0-9_]+)/.exec(location.search);
    if (!m) return;
    if (typeof DT === 'undefined' || typeof data === 'undefined' || !data) return;

    var key = userKey('order_prefill_' + DT);
    var raw = localStorage.getItem(key);
    if (!raw) return;
    var p = JSON.parse(raw);
    if (!p || p.orderId !== m[1]) return;

    for (var k in p.fields || {}) data[k] = p.fields[k];
    if (p.items && p.items.length) {
      var base = (data.items && data.items.length) ? data.items[0] : {};
      data.items = p.items.map(function (it) {
        var row = {};
        for (var bk in base) row[bk] = '';   // 先按单据自己的列建行，避免多出订单独有的键
        for (var ik in it) row[ik] = it[ik];
        return row;
      });
      // 明细行合计交给各页自己的算法（CI 是 totalValue、CPL 是 totalQty…），不在这里硬编码
      if (typeof autoCalcItem === 'function') {
        data.items.forEach(function (it) { autoCalcItem(DT, it); });
      }
    }

    saveDocData(DT, data);
    localStorage.removeItem(key);            // 一次性消费，刷新不会重复覆盖
    // 记下"这张单据是从哪张订单生成的"，顶部来源条和「回写订单」靠它
    data._orderId = p.orderId;
    data._orderNo = p.orderNo || '';
    data._orderAt = Date.now();
    saveDocData(DT, data);
    if (typeof renderAll === 'function') renderAll();
    if (typeof showToast === 'function') {
      showToast((getLang() === 'zh' ? '已按订单 ' : 'Prefilled from order ') + (p.orderNo || '') + (getLang() === 'zh' ? ' 填入，请核对后保存' : ' — please review'));
    }
  } catch (e) {
    console.warn('[TRADE_doc] 订单预填失败:', e && e.message);
  }
}

window.addEventListener('load', applyOrderPrefill);

// ===== 底稿预填（阶段 C · 2）=====
// 二级单据（提单 / 原产地证 / 保险单 / 报关单）不从订单来，从「当前商业发票 + 装箱单」来。
// 订单页的「用底稿填这张」写 src_prefill_<dt>，带 ?src=1 跳到这里消费。
function applySourcePrefill() {
  try {
    if (!/[?&]src=1\b/.test(location.search)) return;
    if (typeof DT === 'undefined' || typeof data === 'undefined' || !data) return;
    var key = userKey('src_prefill_' + DT);
    var raw = localStorage.getItem(key);
    if (!raw) return;
    var p = JSON.parse(raw);
    if (!p) return;

    for (var k in p.fields || {}) data[k] = p.fields[k];
    if (p.items && p.items.length) {
      var base = (data.items && data.items.length) ? data.items[0] : {};
      data.items = p.items.map(function (it) {
        var row = {};
        for (var bk in base) row[bk] = '';
        for (var ik in it) row[ik] = it[ik];
        return row;
      });
      if (typeof autoCalcItem === 'function') {
        data.items.forEach(function (it) { autoCalcItem(DT, it); });
      }
    }

    data._srcDocs = p.sources || [];
    data._srcRefs = p.refs || {};
    data._srcAt = Date.now();
    saveDocData(DT, data);
    localStorage.removeItem(key);            // 一次性
    if (typeof renderAll === 'function') renderAll();
    if (typeof showToast === 'function') {
      showToast(getLang() === 'zh' ? '已从底稿填入，请核对' : 'Prefilled from base documents — please review');
    }
  } catch (e) {
    console.warn('[TRADE_doc] 底稿预填失败:', e && e.message);
  }
}

window.addEventListener('load', applySourcePrefill);

// ===== F2：快照只读预览（?snapshot=<id>）=====
// 数据管理页点「预览」打开 <doc-page>?snapshot=<id>：
//   把快照数据装进 data → 切换预览标签 → 禁用表单与导出按钮；
//   不写 localStorage、不产生新快照；顶部横幅提供「恢复为当前」与返回数据管理。
function getSnapshotPreviewId() {
  var m = /[?&](?:snapshot|snap)=([A-Za-z0-9_-]+)/.exec(location.search);
  return m ? m[1] : null;
}

function applySnapshotPreview() {
  var id = getSnapshotPreviewId();
  if (!id) return;
  if (typeof DT === 'undefined' || typeof DOC_META === 'undefined' || !DOC_META[DT]) return;
  var snaps = (typeof loadSnapshots === 'function') ? loadSnapshots(DT) : [];
  var snap = snaps.find(function (s) { return s.id === id; });
  if (!snap || !snap.data) {
    alert(getLang() === 'zh' ? '快照不存在或已被删除，返回数据管理。'
      : 'Snapshot not found or deleted — opening Data Manager.');
    location.replace('storage.html');
    return;
  }
  try {
    window.__SNAPSHOT_PREVIEW = {
      id: id,
      ref: snap.ref || snap.label || '',
      exportedAt: snap.exportedAt || '',
      data: JSON.parse(JSON.stringify(snap.data))
    };
    data = window.__SNAPSHOT_PREVIEW.data;

    document.body.classList.add('snapshot-preview-mode');
    // 表单仍然渲染在 DOM 里（只是隐藏），全部禁用，防止误编辑后触发 saveDocData
    var form = document.getElementById('form-container');
    if (form) {
      form.querySelectorAll('input,select,textarea,button').forEach(function (el) { el.disabled = true; });
    }

    injectSnapshotBanner(snap);
    if (typeof switchTab === 'function') switchTab('preview');
    else if (typeof renderPreview === 'function') renderPreview();
    if (typeof showToast === 'function') {
      showToast(getLang() === 'zh' ? '只读预览：不会覆盖当前单据' : 'Read-only preview — current document is untouched');
    }
  } catch (e) {
    console.warn('[TRADE_doc] snapshot preview failed:', e && e.message);
    location.replace('storage.html');
  }
}
window.addEventListener('load', applySnapshotPreview);

function injectSnapshotBanner(snap) {
  if (document.getElementById('snapshot-banner')) return;
  var isZh = getLang() === 'zh';
  var when = snap.exportedAt ? new Date(snap.exportedAt).toLocaleString(isZh ? 'zh-CN' : 'en-US') : '';
  var el = document.createElement('div');
  el.id = 'snapshot-banner';
  el.className = 'snapshot-banner';
  el.innerHTML = '<div><b>' + (isZh ? '只读预览' : 'Read-only preview') + '</b> · '
    + (isZh ? '历史快照' : 'Snapshot') + ' <b>' + esc(snap.ref || snap.label || snap.id) + '</b>'
    + (when ? ' · ' + esc(when) : '')
    + '<span class="snapshot-banner-note">' + (isZh ? '（不会保存，也不会产生新快照）'
      : ' (not saved, no new snapshot)') + '</span></div>'
    + '<div class="snapshot-banner-actions">'
    + '<button class="btn btn-primary btn-sm" id="snapshot-restore" onclick="restorePreviewSnapshot()">'
    + (isZh ? '恢复为当前单据' : 'Restore as current') + '</button>'
    + '<a class="btn btn-secondary btn-sm" href="storage.html">'
    + (isZh ? '返回数据管理' : 'Data Manager') + '</a>'
    + '</div>';
  var nav = document.querySelector('.global-nav');
  if (nav && nav.parentNode) nav.parentNode.insertBefore(el, nav.nextSibling);
  else document.body.insertBefore(el, document.body.firstChild);
}

window.restorePreviewSnapshot = function () {
  var p = window.__SNAPSHOT_PREVIEW;
  if (!p || typeof DT === 'undefined') return;
  var isZh = getLang() === 'zh';
  if (!confirm(isZh ? '把这条快照恢复为当前单据？当前内容会被覆盖（快照本身保留）。'
    : 'Restore this snapshot as the current document? Current content will be overwritten; the snapshot is kept.')) return;
  var res = restoreSnapshotToDoc(DT, p.id);
  if (!res || !res.ok) {
    alert(isZh ? '恢复失败：快照可能已不存在' : 'Restore failed — snapshot may be gone');
    return;
  }
  location.href = DOC_META[DT].page;   // 去掉 ?snapshot，回到正常编辑
};

// ===== 订单来源条 + 回写（阶段 C · 1c）=====
// 语义：生成 = 快照。用订单填出来的单据是副本，订单之后怎么改都不影响它；
// 要把单据里的改动带回订单，必须由人点「回写订单」——没有自动同步。
function docLevelOf(dt) {
  return (typeof DOC_CHAIN !== 'undefined' && DOC_CHAIN[dt]) ? DOC_CHAIN[dt].level : 1;
}

function docLabelOf(dt, isZh) {
  if (typeof DOC_LABEL !== 'undefined' && DOC_LABEL[dt]) return isZh ? DOC_LABEL[dt].zh : DOC_LABEL[dt].en;
  if (typeof DOC_META !== 'undefined' && DOC_META[dt]) return isZh ? DOC_META[dt].titleZh : DOC_META[dt].title;
  return dt;
}

// 来源条：一级单据挂在订单上（可回写），二级单据挂在底稿上（可重新取数）。
function injectOrderBar() {
  var hasOrder = !!(typeof data !== 'undefined' && data && data._orderId);
  var hasSrc = !!(typeof data !== 'undefined' && data && data._srcDocs && data._srcDocs.length);
  if (typeof DT === 'undefined' || !data || (!hasOrder && !hasSrc)) {
    var stale = document.getElementById('order-bar');
    if (stale && stale.parentNode) stale.parentNode.removeChild(stale);
    return;
  }
  var anchor = document.getElementById('form-container');
  if (!anchor || !anchor.parentNode) return;

  var isZh = getLang() === 'zh';
  var bar = document.getElementById('order-bar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'order-bar';
    bar.className = 'order-bar';
    anchor.parentNode.insertBefore(bar, anchor);
  }

  var text, actions;
  if (hasOrder && !hasSrc) {
    var when = data._orderAt ? new Date(data._orderAt).toLocaleDateString() : '';
    var synced = data._orderSyncedAt
      ? (isZh ? ' · 已回写 ' + new Date(data._orderSyncedAt).toLocaleDateString() : ' · synced ' + new Date(data._orderSyncedAt).toLocaleDateString())
      : '';
    text = '\ud83d\udcd1 ' + (isZh ? '来自订单 <b>' : 'From order <b>') + esc(data._orderNo || data._orderId) + '</b>'
      + (when ? (isZh ? '（' + when + ' 生成）' : ' (' + when + ')') : '') + esc(synced);
    // 二级单据即使还挂着旧订单绑定，也不给「回写订单」——它没有订单语义
    actions = (docLevelOf(DT) === 1)
      ? '<button type="button" class="btn btn-secondary btn-sm" data-order-sync>' + (isZh ? '回写订单' : 'Write back') + '</button>'
      : '<span class="order-bar-hint">' + (isZh ? '派生单据不回写订单' : 'Derived document — no write-back') + '</span>';
    actions += '<button type="button" class="btn btn-secondary btn-sm" data-order-detach>' + (isZh ? '解除关联' : 'Detach') + '</button>';
  } else {
    var names = (data._srcDocs || []).map(function (dt) { return docLabelOf(dt, isZh); }).join(isZh ? ' + ' : ' + ');
    var refs = [];
    for (var k in (data._srcRefs || {})) if (data._srcRefs[k]) refs.push(data._srcRefs[k]);
    var when2 = data._srcAt ? new Date(data._srcAt).toLocaleDateString() : '';
    // 底稿后来改过就提示一下（快照语义，不自动同步）
    var staleHint = '';
    if (typeof DOC_CHAIN !== 'undefined' && DOC_CHAIN[DT] && typeof getDocRef === 'function' && typeof loadDocData === 'function') {
      var changed = DOC_CHAIN[DT].parents.some(function (p) {
        var d = loadDocData(p);
        return d && data._srcRefs && data._srcRefs[p] !== undefined && getDocRef(p, d) !== data._srcRefs[p];
      });
      if (changed) staleHint = isZh ? ' · 底稿已更新' : ' · base docs changed';
    }
    text = '\ud83d\udcc4 ' + (isZh ? '来自 ' : 'From ') + esc(names)
      + (refs.length ? ' <b>' + esc(refs.join(' / ')) + '</b>' : '')
      + (when2 ? (isZh ? '（' + when2 + ' 生成）' : ' (' + when2 + ')') : '')
      + esc(staleHint);
    actions = '<button type="button" class="btn btn-secondary btn-sm" data-src-resync>' + (isZh ? '重新从底稿取数' : 'Re-sync') + '</button>'
      + '<button type="button" class="btn btn-secondary btn-sm" data-order-detach>' + (isZh ? '解除关联' : 'Detach') + '</button>';
  }

  bar.innerHTML = '<span class="order-bar-text">' + text + '</span>'
    + '<span class="order-bar-actions">' + actions + '</span>';
  var syncBtn = bar.querySelector('[data-order-sync]');
  if (syncBtn) syncBtn.onclick = writeBackToOrder;
  var resyncBtn = bar.querySelector('[data-src-resync]');
  if (resyncBtn) resyncBtn.onclick = resyncFromSources;
  var detachBtn = bar.querySelector('[data-order-detach]');
  if (detachBtn) detachBtn.onclick = detachOrderFromDoc;
}
// 旧页面可能没引 orders.js（改版前缓存下来的 HTML 就是这样），
// 与其让用户看到"模块没加载"这种死路，不如补一次脚本再重试。
var _ordersModuleLoading = false;
function ensureOrdersModule(cb) {
  if (typeof applyDocToOrder === 'function') { cb(true); return; }
  if (_ordersModuleLoading) { cb(false); return; }
  _ordersModuleLoading = true;
  var s = document.createElement('script');
  s.src = 'orders.js';
  s.onload = function () { _ordersModuleLoading = false; cb(typeof applyDocToOrder === 'function'); };
  s.onerror = function () { _ordersModuleLoading = false; cb(false); };
  document.head.appendChild(s);
}

// 二级单据「重新从底稿取数」：只覆盖映射表里的**商业字段**。
// 运输性字段（blNo / 船名 / 航次 / 保费 / 报关员…）不在映射表里，天然不会被碰。
// 覆盖前先列出会变几个值让人确认——静默冲掉手改是最糟的体验。
function resyncFromSources() {
  if (typeof DT === 'undefined' || !data) return;
  var isZh = getLang() === 'zh';
  if (typeof buildDocPrefillFromSources !== 'function') {
    ensureOrdersModule(function (ok) {
      if (ok) { resyncFromSources(); return; }
      showToast(isZh ? '订单模块加载失败，请刷新页面（Ctrl+F5）' : 'Module failed to load — reload (Ctrl+F5)', 'warn');
    });
    return;
  }
  var built = buildDocPrefillFromSources(DT);
  if (!built) { showToast(isZh ? '这种单据没有底稿映射' : 'No mapping for this document', 'warn'); return; }
  if (built.missing.length) {
    showToast((isZh ? '缺少底稿：' : 'Missing base docs: ') + built.missingLabels.join('、'), 'warn');
    return;
  }

  var diff = [];
  for (var k in built.fields) {
    var cur = data[k] === undefined ? '' : String(data[k]);
    var next = String(built.fields[k]);
    if (cur !== next) diff.push({ k: k, from: cur, to: next });
  }

  var map = (typeof DOC_TO_DOC !== 'undefined' && DOC_TO_DOC[DT]) ? DOC_TO_DOC[DT] : { items: {} };
  var keys = Object.keys(map.items || {});
  var curItems = data.items || [];
  var itemDiffs = 0;
  if (built.items.length) {
    var n = Math.max(curItems.length, built.items.length);
    for (var i = 0; i < n; i++) {
      var a = curItems[i] || {}, b = built.items[i] || {};
      for (var j = 0; j < keys.length; j++) {
        var kk = keys[j];
        if (b[kk] === undefined) continue;
        if (String(a[kk] === undefined ? '' : a[kk]) !== String(b[kk])) itemDiffs++;
      }
    }
  }

  if (!diff.length && !itemDiffs) {
    showToast(isZh ? '底稿没有变化，不需要重取' : 'Nothing changed — no re-sync needed');
    return;
  }

  var preview = diff.slice(0, 6).map(function (d) {
    return '· ' + d.k + ': ' + (d.from || (isZh ? '（空）' : '(empty)')) + ' → ' + d.to;
  }).join('\n');
  var msg = (isZh ? '将用底稿覆盖 ' + diff.length + ' 个字段' : 'Will overwrite ' + diff.length + ' fields')
    + (itemDiffs ? (isZh ? '、明细 ' + itemDiffs + ' 处' : ', ' + itemDiffs + ' item values') : '')
    // 只有底稿真的带明细时才提示行数变化（否则明细根本不会被重建，提示会误导）
    + (built.items.length && curItems.length !== built.items.length
      ? (isZh ? '\n明细行数：' + curItems.length + ' → ' + built.items.length : '\nItem rows: ' + curItems.length + ' → ' + built.items.length)
      : '')
    + (isZh ? '\n\n运输信息（提单号、船名、保费等）不在映射范围，不会被改动。\n\n' : '\n\n')
    + preview
    + (diff.length > 6 ? (isZh ? '\n…还有 ' + (diff.length - 6) + ' 项' : '\n…and more') : '')
    + (isZh ? '\n\n继续？' : '\n\nContinue?');
  if (!confirm(msg)) return;

  diff.forEach(function (d) { data[d.k] = d.to; });
  if (built.items.length) {
    var base = data.items || [];
    data.items = built.items.map(function (si, idx) {
      var row = base[idx] ? JSON.parse(JSON.stringify(base[idx])) : {};
      keys.forEach(function (kk) { if (si[kk] !== undefined) row[kk] = si[kk]; });
      return row;
    });
    if (typeof autoCalcItem === 'function') data.items.forEach(function (it) { autoCalcItem(DT, it); });
  }

  data._srcAt = Date.now();
  data._srcRefs = {};
  (data._srcDocs || []).forEach(function (p) {
    var d = (typeof loadDocData === 'function') ? loadDocData(p) : null;
    data._srcRefs[p] = (d && typeof getDocRef === 'function') ? getDocRef(p, d) : '';
  });
  saveDocData(DT, data);
  renderAll();
  showToast(isZh ? '已重新从底稿取数' : 'Re-synced from base documents');
}

function writeBackToOrder() {
  if (typeof DT === 'undefined' || !data || !data._orderId) return;
  var isZh = getLang() === 'zh';
  // 派生单据从发票/装箱单取数，回写订单只会把两套数据搞乱
  if (docLevelOf(DT) === 2) {
    showToast(isZh ? '派生单据不回到订单，请改商业发票或装箱单' : 'Derived documents do not write back to the order', 'warn');
    return;
  }
  if (typeof applyDocToOrder !== 'function') {
    // 自愈：补加载 orders.js 再重试一次
    ensureOrdersModule(function (ok) {
      if (ok) { writeBackToOrder(); return; }
      showToast(isZh ? '订单模块加载失败，请刷新页面（Ctrl+F5）' : 'Order module failed to load — please reload (Ctrl+F5)', 'warn');
    });
    return;
  }
  var r = applyDocToOrder(data._orderId, DT, data);
  if (r.missing) { showToast(isZh ? '这张订单已被删除，关联已失效' : 'That order was deleted', 'warn'); return; }
  if (r.noMap) { showToast(isZh ? '这种单据还没有做字段映射' : 'No field mapping for this document type', 'warn'); return; }

  var n = r.updated.length + (r.itemsSynced ? 1 : 0);
  if (!n) {
    showToast(isZh ? '没有需要回写的改动' : 'Nothing to write back');
  } else {
    data._orderSyncedAt = Date.now();
    saveDocData(DT, data);
    showToast((isZh ? '已回写订单 ' : 'Written back to ')
      + (data._orderNo || '') + (isZh ? '：' : ': ')
      + r.updated.length + (isZh ? ' 个字段' : ' fields')
      + (r.itemsSynced ? (isZh ? ' + 明细' : ' + items') : ''));
  }
  if (r.itemsSkipped) {
    console.info('[TRADE_doc] 明细行数与订单不一致（单据 ' + r.itemsSkipped + ' 行），明细未回写');
  }
  renderAll();
}

function detachOrderFromDoc() {
  if (!data || !data._orderId) return;
  var isZh = getLang() === 'zh';
  delete data._orderId;
  delete data._orderNo;
  delete data._orderAt;
  delete data._orderSyncedAt;
  delete data._srcDocs;
  delete data._srcRefs;
  delete data._srcAt;
  saveDocData(DT, data);
  renderAll();
  showToast(isZh ? '已解除关联，这张单据不再挂到订单上' : 'Detached from order');
}

// Async IP-based language detection (called once per session)
function detectLangByIP() {
  if (localStorage.getItem('app_lang') || localStorage.getItem('app_geo_lang')) return;
  // 离线时不发这个请求：它只是猜语言，没必要为它卡 3 秒
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(3000) })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      if (data.country_code) {
        var geoLang = ['US','GB','CA','AU','NZ','IE'].includes(data.country_code) ? 'en' : 'zh';
        localStorage.setItem('app_geo_lang', geoLang);
        // Re-render if different from initial
        if (typeof render === 'function') render();
        if (typeof renderAll === 'function') renderAll();
      }
    })
    .catch(function() {});
}
function isDark() { return localStorage.getItem('app_theme') === 'dark'; }
function setLang(lang) { localStorage.setItem('app_lang', lang); }
function setTheme(dark) { localStorage.setItem('app_theme', dark ? 'dark' : 'light'); }

function applyTheme() {
  const dark = isDark();
  document.documentElement.classList.toggle('dark', dark);
  return dark;
}


// ===== FAQ Data =====
const FAQ_GENERAL = {
  zh: [
    { q: 'TRADE_doc是什么？需要付费吗？', a: 'TRADE_doc是免费开源的外贸单证生成工具，支持19种外贸单证类型。完全免费，无需注册或登录，打开网页即可使用。' },
    { q: '数据会上传到服务器吗？', a: '所有数据仅存储在浏览器 localStorage 中，不会上传至任何服务器。数据完全本地化，不会被第三方访问。' },
    { q: '导出的PDF是什么格式？', a: '导出的PDF为A4横版格式，采用专业的商业单证排版，适合打印和电子传输。' }
  ],
  en: [
    { q: 'What is TRADE_doc? Is it free?', a: 'TRADE_doc is a free, open-source trade document generator supporting 19 document types. No signup or login required — just open the page and start using it.' },
    { q: 'Is my data uploaded to a server?', a: 'All data is stored in your browser\'s localStorage and never uploaded to any server. Your data stays completely local and cannot be accessed by third parties.' },
    { q: 'What format is the exported PDF?', a: 'The exported PDF uses A4 landscape format with professional trade document layout, suitable for both printing and electronic transmission.' }
  ]
};

const FAQ_DOC_SPECIFIC = {
  commercial_invoice: {
    zh: [
      { q: '商业发票(Commercial Invoice)的作用是什么？', a: '商业发票是国际贸易中最核心的单证之一，用于海关清关、银行结汇和税务申报。它详细列明了买卖双方的信息、商品描述、数量、单价、总价、HS编码等关键数据。' },
      { q: '商业发票和形式发票有什么区别？', a: '商业发票是实际发货后出具的正式收款凭证，用于海关清关和财务入账；形式发票(Proforma Invoice)是发货前出具的预估发票，主要用于买方申请进口许可证或开立信用证，不具备收款效力。' }
    ],
    en: [
      { q: 'What is a Commercial Invoice used for?', a: 'A Commercial Invoice is one of the most critical documents in international trade, used for customs clearance (declaring goods value for duty), bank settlement, and buyer accounting. It details buyer/seller info, product descriptions, HS codes, quantities, and prices.' },
      { q: 'What is the difference between Commercial Invoice and Proforma Invoice?', a: 'A Commercial Invoice is the formal billing document issued after shipment for customs clearance and accounting. A Proforma Invoice is a pre-shipment estimated invoice used by the buyer to obtain import licenses or open letters of credit — it is not a demand for payment.' }
    ]
  },
  packing_list: {
    zh: [
      { q: '装箱单(Packing List)包含哪些信息？', a: '装箱单详细列明了每批货物的包装信息，包括包装件数、每件的毛重/净重、体积(CBM)、唛头、商品明细等。是海关查验和物流操作的重要依据。' },
      { q: '装箱单和商业发票有什么关系？', a: '装箱单和商业发票通常配套使用：发票侧重商品价值和交易条款，装箱单侧重实物包装和物流信息。两者一起用于海关清关和货物运输。' }
    ],
    en: [
      { q: 'What information does a Packing List contain?', a: 'A Packing List details the physical aspects of the shipment: number of packages, gross/net weights per package, dimensions (CBM), shipping marks, and itemized contents. It is essential for customs inspection and logistics operations.' },
      { q: 'How does a Packing List relate to a Commercial Invoice?', a: 'They are used together: the Commercial Invoice focuses on goods value and transaction terms, while the Packing List focuses on physical packaging and logistics. Both are required for customs clearance and cargo transportation.' }
    ]
  },
  proforma_invoice: {
    zh: [
      { q: '形式发票(Proforma Invoice)什么时候使用？', a: '形式发票在正式发货前使用，主要用于买方申请进口许可证、办理外汇审批、开立信用证等。它是预估的发票，不作为正式的收款凭证。' },
      { q: '形式发票能用来收款吗？', a: '形式发票不是正式的收款凭证。它仅用于预估交易金额和提前办理相关手续，实际收款和报关需使用正式的商业发票。' }
    ],
    en: [
      { q: 'When should a Proforma Invoice be used?', a: 'A Proforma Invoice is used before actual shipment, primarily for the buyer to apply for import licenses, arrange foreign exchange approvals, or open letters of credit. It is an estimated invoice, not a formal payment demand.' },
      { q: 'Can a Proforma Invoice be used for payment collection?', a: 'No, a Proforma Invoice is not a formal payment document. It only provides estimated transaction amounts for advance procedures. Actual payment collection and customs clearance require a formal Commercial Invoice.' }
    ]
  },
  commercial_quotation: {
    zh: [
      { q: '报价单(Commercial Quotation)包含哪些关键条款？', a: '报价单包含商品描述、规格参数、数量、单价、总价、贸易术语(FOB/CIF等)、付款条件、有效期、交货期等。是买卖双方议价和签订合同的基础文件。' },
      { q: '报价单的有效期怎么设置？', a: '报价单应设置明确的有效期（如30天），超过有效期后报价自动失效。这有助于保护卖方免受市场价格波动和汇率变化的影响。' }
    ],
    en: [
      { q: 'What key terms should a Commercial Quotation include?', a: 'A Commercial Quotation should include product descriptions, specifications, quantities, unit prices, total amounts, trade terms (FOB/CIF/etc.), payment terms, validity period, and delivery dates. It forms the basis for price negotiation and contract signing.' },
      { q: 'How to set the validity period of a quotation?', a: 'A quotation should have a clear validity period (e.g., 30 days). After expiry, the quote automatically becomes invalid, protecting the seller from market price fluctuations and exchange rate changes.' }
    ]
  },
  trade_contract: {
    zh: [
      { q: '外贸合同必须包含哪些条款？', a: '外贸合同应包含买卖双方信息、商品描述、数量和规格、单价和总价、贸易术语、付款方式、交货期限、包装要求、质量标准、检验条款、不可抗力、争议解决等。' },
      { q: '合同中的不可抗力条款是什么？', a: '不可抗力是指无法预见、无法避免且无法克服的客观情况（如自然灾害、战争、政府行为等）。该条款规定在不可抗力事件发生时，受影响方可部分或全部免除合同责任。' }
    ],
    en: [
      { q: 'What clauses must a Trade Contract include?', a: 'A Trade Contract should include buyer/seller information, product descriptions, quantity and specifications, unit and total prices, trade terms, payment methods, delivery schedule, packaging requirements, quality standards, inspection clauses, force majeure, and dispute resolution.' },
      { q: 'What is the Force Majeure clause?', a: 'Force Majeure refers to unforeseeable, unavoidable, and insurmountable objective circumstances (natural disasters, war, government actions, etc.). This clause states that the affected party may be partially or fully exempted from contract obligations when such events occur.' }
    ]
  },
  cost_estimation: {
    zh: [
      { q: '成本估算单如何计算利润和税金？', a: '成本估算单根据各项成本（产品成本、运费、保险、关税等）为基础，按设定的利润率（如10%）和税率（如13%增值税）计算。还支持折扣和手续费的调整。' },
      { q: '成本估算和正式发票有什么关系？', a: '成本估算是交易前的预估工具，用于报价参考和成本分析。正式发票是交易后的收款凭证。两者数据可以相互对照，但估算值不等于最终交易金额。' }
    ],
    en: [
      { q: 'How does a Cost Estimation calculate profit and tax?', a: 'Cost Estimation calculates based on itemized costs (product, shipping, insurance, duties, etc.) with configurable profit margin (e.g., 10%) and tax rate (e.g., 13% VAT). It also supports discount and surcharge adjustments.' },
      { q: 'What is the relationship between Cost Estimation and formal invoice?', a: 'Cost Estimation is a pre-transaction planning tool for quotation reference. A formal invoice is the post-transaction payment document. The two can be cross-referenced, but estimated values do not equal final transaction amounts.' }
    ]
  },
  certificate_of_origin: {
    zh: [
      { q: '原产地证明(Certificate of Origin)的作用是什么？', a: '原产地证明用于证明货物的生产或制造地，是海关征收关税、实施贸易政策和执行原产地优惠政策的重要依据。部分国家凭此享受关税减免。' },
      { q: '原产地证明由哪个机构签发？', a: '原产地证明通常由出口国的商会（如中国国际贸易促进委员会CCPIT）或海关签发。中国出口企业可向当地贸促会或海关申请。' }
    ],
    en: [
      { q: 'What is the purpose of a Certificate of Origin?', a: 'A Certificate of Origin certifies where goods were manufactured. It is essential for customs duty assessment, trade policy implementation, and enjoying preferential tariff treatment under free trade agreements.' },
      { q: 'Who issues a Certificate of Origin?', a: 'Certificates of Origin are typically issued by the exporter\'s national chamber of commerce (such as CCPIT in China) or customs authorities. Chinese exporters can apply through local CCPIT or customs offices.' }
    ]
  },
  bill_of_lading: {
    zh: [
      { q: '提单(Bill of Lading)有哪三种类型？', a: '提单按物权转移方式分为：记名提单（不可转让）、指示提单（通过背书转让）、不记名提单（持单人可提货）。按运输方式又分为海运提单和空运提单。' },
      { q: '提单和海运单(Sea Waybill)有什么区别？', a: '提单是物权凭证，可以转让和用于信用证结汇；海运单不是物权凭证，不能转让，货物到达目的港后收货人凭身份证明即可提货，适用于信用证外的交易。' }
    ],
    en: [
      { q: 'What are the three types of Bill of Lading?', a: 'Bills of Lading are classified by transferability: Straight B/L (non-transferable), Order B/L (transferable by endorsement), and Bearer B/L (transferable by possession). They are also classified by transport mode: Ocean B/L and Air Waybill.' },
      { q: 'What is the difference between Bill of Lading and Sea Waybill?', a: 'A Bill of Lading is a document of title that can be transferred and used for L/C settlement. A Sea Waybill is NOT a title document, cannot be transferred, and goods are released to the consignee upon identity verification at the destination port.' }
    ]
  },
  insurance_policy: {
    zh: [
      { q: '货运保险有哪些基本险别？', a: '国际货运保险主要包括：平安险(FPA，仅保重大损失)、水渍险(WA，保海水损坏)、一切险(All Risks，保全部损失)。附加险包括战争险、罢工险、偷窃险等。' },
      { q: '保险金额如何确定？', a: '保险金额通常按发票金额的110%计算（CIF价加10%），以覆盖货物在运输过程中可能发生的损失和相关费用。具体比例可根据合同约定调整。' }
    ],
    en: [
      { q: 'What are the basic cargo insurance coverage types?', a: 'International cargo insurance mainly includes: FPA (Free from Particular Average, major losses only), WA (With Average, covers seawater damage), and All Risks (covers all losses). Additional coverage includes war risk, strike risk, theft risk, etc.' },
      { q: 'How to determine the insured amount?', a: 'The insured amount is typically calculated as 110% of the invoice value (CIF price plus 10%), to cover potential losses and related expenses during transit. The exact percentage can be adjusted per contract terms.' }
    ]
  },
  customs_declaration: {
    zh: [
      { q: '报关单由谁来填写申报？', a: '报关单通常由出口企业的报关员或委托专业报关行填写。申报人需具备报关资质，熟悉海关法规和商品归类规则，确保申报信息准确。' },
      { q: 'HS编码在报关中有什么作用？', a: 'HS编码(Harmonized System Code)是国际通用的商品分类编码，用于确定商品的关税税率、监管条件和贸易政策。正确归类HS编码是报关成功的关键。' }
    ],
    en: [
      { q: 'Who fills out a Customs Declaration?', a: 'Customs Declarations are typically completed by the exporter\'s customs broker or a professional customs clearance agency. The declarant must have customs clearance qualifications and knowledge of tariff classification and regulations.' },
      { q: 'What is the role of HS Code in customs declaration?', a: 'The HS Code (Harmonized System Code) is an internationally standardized product classification code used to determine tariff rates, regulatory requirements, and trade policies. Correct HS Code classification is essential for successful customs clearance.' }
    ]
  },
  inspection_certificate: {
    zh: [
      { q: '检验证书(Inspection Certificate)由谁出具？', a: '检验证书由第三方检验机构（如SGS、BV、Intertek等）或买卖双方约定的检验人员出具。部分国家要求由政府指定的检验机构签发。' },
      { q: '检验证书的有效期是多久？', a: '检验证书通常没有固定有效期，但大多数进口国要求在货物到达后的一定时间内完成清关（通常30-90天）。建议按信用证或合同要求执行。' }
    ],
    en: [
      { q: 'Who issues an Inspection Certificate?', a: 'Inspection Certificates are issued by independent inspection agencies (such as SGS, BV, Intertek) or inspectors agreed upon by both parties. Some countries require certificates from government-designated inspection bodies.' },
      { q: 'What is the validity period of an Inspection Certificate?', a: 'Inspection Certificates typically do not have a fixed expiry date, but most importing countries require customs clearance within a specified period after goods arrival (usually 30-90 days). Follow L/C or contract requirements.' }
    ]
  },
  fumigation_certificate: {
    zh: [
      { q: '什么货物需要熏蒸证书(Fumigation Certificate)？', a: '使用实木包装材料（如木箱、木托盘、木垫板）的货物需要熏蒸处理并出具证书，以防止有害生物跨境传播。部分国家对所有木质包装强制执行ISPM 15标准。' },
      { q: '熏蒸处理的常用方法有哪些？', a: '常用熏蒸方法包括：溴甲烷熏蒸、热处理（56°C持续30分钟）、硫酰氟熏蒸。处理后需在规定时间后检测残留气体浓度，合格后方可出具证书。' }
    ],
    en: [
      { q: 'When is a Fumigation Certificate required?', a: 'Fumigation is required for goods shipped with solid wood packaging (wooden crates, pallets, dunnage) to prevent cross-border pest transmission. Many countries enforce ISPM 15 standards for all wood packaging materials.' },
      { q: 'What are common fumigation methods?', a: 'Common methods include: methyl bromide fumigation, heat treatment (56°C for 30 minutes), and sulfuryl fluoride fumigation. After treatment, residual gas concentration must be tested and certified as safe before issuing the certificate.' }
    ]
  },
  beneficiary_certificate: {
    zh: [
      { q: '受益人证明(Beneficiary Certificate)什么时候需要？', a: '受益人证明通常在信用证交易中，由受益人（卖方）出具，证明已按信用证要求完成特定操作（如寄送单据副本、通知发货等）。是信用证交单的组成部分。' },
      { q: '受益人证明和信用证(L/C)的关系？', a: '受益人证明是信用证要求的交单单据之一。如果信用证条款规定需要提供受益人证明，卖方必须严格按照信用证要求的格式和内容出具，否则构成不符点。' }
    ],
    en: [
      { q: 'When is a Beneficiary Certificate needed?', a: 'A Beneficiary Certificate is typically required in L/C transactions, issued by the beneficiary (seller) to certify that specific actions have been completed as per L/C terms (e.g., sending document copies, notifying shipment). It is part of the L/C document presentation.' },
      { q: 'What is the relationship between Beneficiary Certificate and Letter of Credit?', a: 'A Beneficiary Certificate is one of the documents required by the L/C. If the L/C terms stipulate a Beneficiary Certificate, the seller must issue it strictly in the format and content specified, otherwise it constitutes a discrepancy.' }
    ]
  },
  shipper_letter_instruction: {
    zh: [
      { q: '发货人委托书(SLI)给谁使用？', a: '发货人委托书是发货人（出口商）向货运代理提供的书面运输指示，用于委托货代安排订舱、报关、装运等物流操作。是货代出具提单的依据。' },
      { q: 'SLI包含哪些运输指示？', a: 'SLI包含发货人和收货人信息、起运港和目的港、货物描述、件数、重量、体积、运费预付/到付、提单类型、保险要求、特殊处理指示等。' }
    ],
    en: [
      { q: 'Who uses a Shipper\'s Letter of Instruction (SLI)?', a: 'An SLI is a written instruction from the shipper (exporter) to the freight forwarder, authorizing them to arrange booking, customs clearance, loading, and other logistics operations. It serves as the basis for the forwarder to issue the Bill of Lading.' },
      { q: 'What shipping directives are included in an SLI?', a: 'An SLI includes shipper and consignee information, ports of loading and destination, cargo descriptions, piece count, weights, volumes, freight prepaid/collect, B/L type, insurance requirements, and special handling instructions.' }
    ]
  },
  commercial_packing_list: {
    zh: [
      { q: '详细装箱单(Commercial Packing List)和普通装箱单有什么区别？', a: '详细装箱单比标准装箱单包含更精细的包装信息，如每个包装箱的具体内容物、内件编号、尺寸规格、堆放要求、危险品标识等，适合复杂货物和定制化包装。' },
      { q: '详细装箱单如何计算CBM体积？', a: 'CBM(Cubic Meter)计算公式为：长(m)×宽(m)×高(m)×件数。详细装箱单会自动累加每箱体积得出总体积，用于确定集装箱装载量和运费。' }
    ],
    en: [
      { q: 'What is the difference between Commercial Packing List and basic Packing List?', a: 'A Commercial Packing List contains more detailed packaging information than a standard Packing List, such as specific contents per carton, inner item numbers, dimensional specifications, stacking requirements, and hazardous material labels — suitable for complex or customized shipments.' },
      { q: 'How to calculate CBM in a Commercial Packing List?', a: 'CBM (Cubic Meter) is calculated as: length(m) × width(m) × height(m) × number of pieces. The Commercial Packing List automatically sums per-carton volumes to determine total container load capacity and freight costs.' }
    ]
  },
  currency_converter: {
    zh: [
      { q: '汇率需要手动输入吗？', a: '汇率需手动输入或根据实时汇率更新。工具本身不自动获取实时汇率，建议参考中国银行、XE.com或其他权威汇率源的数据。' },
      { q: '汇率换算支持哪些货币？', a: '支持主要国际贸易货币，包括USD、EUR、GBP、JPY、CNY、AUD、CAD、CHF、HKD、SGD、KRW等，可根据需要自定义添加。' }
    ],
    en: [
      { q: 'Do I need to input exchange rates manually?', a: 'Yes, exchange rates must be entered manually or updated from real-time sources. The tool does not auto-fetch live rates. We recommend referencing Bank of China, XE.com, or other authoritative rate sources.' },
      { q: 'Which currencies are supported for conversion?', a: 'Major international trade currencies are supported, including USD, EUR, GBP, JPY, CNY, AUD, CAD, CHF, HKD, SGD, KRW, and more — customizable as needed.' }
    ]
  },
  invoice_number: {
    zh: [
      { q: '发票编号可以自定义规则吗？', a: '支持多种编号规则：按日期(YYYYMMDD-XXX)、按前缀+序号(CI-0001)、自定义格式等。可设置起始序号和递增步长。' },
      { q: '发票编号可以按天/月/年重置吗？', a: '支持按日期自动重置。选择"按日期"模式时，编号会在每天/每月/每年自动从零开始，确保编号的唯一性和可读性。' }
    ],
    en: [
      { q: 'Can I customize invoice number rules?', a: 'Multiple numbering rules are supported: by date (YYYYMMDD-XXX), by prefix + sequence (CI-0001), custom formats, etc. You can set the starting number and increment step.' },
      { q: 'Can invoice numbers be reset daily/monthly/yearly?', a: 'Yes, automatic date-based reset is supported. In "by date" mode, numbers reset from zero daily/monthly/yearly, ensuring uniqueness and readability.' }
    ]
  },
  shipping_mark: {
    zh: [
      { q: '唛头(Shipping Mark)有几种样式可选？', a: '支持标准唛头（含收发货人、目的港、件号等）和菱形唛头两种样式。可根据目的港要求和客户偏好选择，支持自定义内容。' },
      { q: '唛头必须包含哪些信息？', a: '标准唛头通常包含：收货人简称/代码、目的港名称、合同号或订单号、箱号/件号。部分客户要求添加原产地、重量、尺寸等额外信息。' }
    ],
    en: [
      { q: 'How many shipping mark styles are available?', a: 'Two styles are supported: Standard Mark (with consignee, destination port, piece number, etc.) and Diamond Mark. Choose based on destination port requirements and customer preferences. Custom content is also supported.' },
      { q: 'What information must a shipping mark contain?', a: 'A standard shipping mark typically includes: consignee abbreviation/code, destination port name, contract or order number, and carton/piece number. Some customers require additional info such as country of origin, weight, and dimensions.' }
    ]
  },
  payment_calculator: {
    zh: [
      { q: '付款计算器支持哪些付款方式？', a: '支持T/T电汇（前T/T、后T/T）、L/C信用证、D/P付款交单、D/A承兑交单、30%定金+70%尾款等常见外贸付款方式。' },
      { q: '30/70付款方式怎么计算？', a: '30/70表示买方预付30%定金，剩余70%在发货后或见提单副本支付。计算器会自动算出定金金额和尾款金额，方便报价和收款。' }
    ],
    en: [
      { q: 'What payment methods does the Payment Calculator support?', a: 'It supports common trade payment methods: T/T (advance T/T, deferred T/T), L/C (Letter of Credit), D/P (Documents against Payment), D/A (Documents against Acceptance), and 30% deposit + 70% balance.' },
      { q: 'How does 30/70 payment work?', a: '30/70 means the buyer pays 30% as advance deposit, with the remaining 70% paid after shipment or upon receiving the B/L copy. The calculator automatically computes the deposit and balance amounts for quoting and collection.' }
    ]
  }
};

function injectPageFaq() {
  if (document.getElementById('page-faq-section')) return;
  var dt = typeof DT !== 'undefined' ? DT : null;
  if (!dt) return;
  var lang = getLang();
  var isZh = lang === 'zh';
  var main = document.querySelector('main');
  if (!main) return;

  var general = FAQ_GENERAL[isZh ? 'zh' : 'en'];
  var specific = FAQ_DOC_SPECIFIC[dt] && FAQ_DOC_SPECIFIC[dt][isZh ? 'zh' : 'en'];
  var allFaqs = general.concat(specific || []);
  if (allFaqs.length === 0) return;

  var faqHtml = '<section id="page-faq-section" class="faq-section">'
    + '<h2>' + (isZh ? '常见问题 / FAQ' : 'Frequently Asked Questions') + '</h2>'
    + '<div class="faq-list">';
  allFaqs.forEach(function(faq) {
    faqHtml += '<div class="faq-item">'
      + '<div class="faq-question" onclick="this.parentElement.classList.toggle(\'open\')">'
      + faq.q + '<span class="faq-arrow">&#9654;</span></div>'
      + '<div class="faq-answer">' + faq.a + '</div></div>';
  });
  faqHtml += '</div></section>';
  main.insertAdjacentHTML('beforeend', faqHtml);

  // Inject FAQPage JSON-LD
  var ldScript = document.createElement('script');
  ldScript.type = 'application/ld+json';
  ldScript.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': allFaqs.map(function(faq) {
      return { '@type': 'Question', 'name': faq.q, 'acceptedAnswer': { '@type': 'Answer', 'text': faq.a } };
    })
  });
  document.head.appendChild(ldScript);
}

function t(zh, en) {
  return getLang() === 'zh' ? zh : en;
}

// ===== Default Document Factories =====
// 成本估算的分段名是默认数据，之前固定中文，英文界面新建单据时一排中文
function _ceSec(zh, en) {
  var l = (typeof getLang === 'function' ? getLang() : 'zh');
  return l === 'en' ? en : zh;
}

function getDefaultDoc(dt) {
  const empty = getEmptyItem(dt);
  switch(dt) {
    case 'commercial_invoice': return {
      logo:'', shipperName:'', shipperAddress:'', shipperPhone:'', shipperTaxId:'',
      consigneeName:'', consigneeCompany:'', consigneeAddress:'', consigneePhone:'', consigneeTaxId:'',
      invoiceNo:'', poNo:'', dateOfExport:'', waybillNo:'', reasonForExport:'commercial',
      paymentTerms:'', currency:'USD', lCNo:'', exportCountry:'', destinationCountry:'',
      items:[empty], totalPkgs:'', totalWeight:'', totalInvoiceValue:'',
      declaration:'I DECLARE ALL THE INFORMATION CONTAINED IN THE INVOICE TO BE TRUE AND CORRECT.',
      footerNote:'NOTE: All shipments must be accompanied by an International Air Waybill and two duplicate copies of CI.',
      signatureName:'', signatureTitle:'', signatureDate:''
    };
    case 'cost_estimation': return {
      projectName:'', client:'', preparationDate:'', preparedBy:'',
      origin:'', destination:'', tradeTerms:'', priceValidity:'',
      containerSpec:'', grossWeight:'', chargeableWeight:'', volume:'', cargoType:'',
      exchangeRates:[{currency:'USD', rate:'7.25'}],
      activeTab:'sea',
      sea:{route:'', sections:[{name:_ceSec('一、国内段（起运港）','1. Origin (port of loading)'), items:[]},{name:_ceSec('二、主运费（海运）','2. Main freight (sea)'), items:[]},{name:_ceSec('三、目的港段','3. Destination port'), items:[]},{name:_ceSec('四、隐性费用','4. Hidden costs'), items:[]}]},
      lcl:{sections:[{name:_ceSec('一、国内段（起运港）','1. Origin (port of loading)'), items:[]},{name:_ceSec('二、主运费（海运）','2. Main freight (sea)'), items:[]},{name:_ceSec('三、目的港段','3. Destination port'), items:[]},{name:_ceSec('四、隐性费用','4. Hidden costs'), items:[]}]},
      air:{route:'', sections:[{name:_ceSec('一、国内段','1. Origin'), items:[]},{name:_ceSec('二、主运费（空运）','2. Main freight (air)'), items:[]},{name:_ceSec('三、目的港段','3. Destination port'), items:[]},{name:_ceSec('四、隐性费用','4. Hidden costs'), items:[]}]},
      courier:{route:'', sections:[{name:_ceSec('一、取件 & 操作','1. Pickup & handling'), items:[]},{name:_ceSec('二、运费（按重量段）','2. Freight (by weight band)'), items:[]},{name:_ceSec('三、目的港 & 清关','3. Destination & customs'), items:[]},{name:_ceSec('四、隐性费用','4. Hidden costs'), items:[]}]},
      parcel:{route:'', sections:[{name:_ceSec('一、国内操作','1. Domestic handling'), items:[]},{name:_ceSec('二、干线运输','2. Main leg'), items:[]},{name:_ceSec('三、隐性费用','3. Hidden costs'), items:[]}]},
      notes:''
    };
    case 'commercial_quotation': return {
      logo:'', quotationNo:'', quotationDate:'', validityPeriod:'', currency:'USD',
      sellerName:'', sellerCompany:'', sellerAddress:'', sellerPhone:'', sellerEmail:'', sellerTaxId:'',
      buyerName:'', buyerCompany:'', buyerAddress:'', buyerPhone:'', buyerEmail:'', buyerTaxId:'',
      paymentTerms:'', deliveryTerms:'', leadTime:'', minOrderQty:'',
      items:[empty], subtotal:'', totalDiscount:'', totalTax:'', grandTotal:'',
      termsAndConditions:'This quotation is valid until the date specified above.',
      remarks:'', signatureName:'', signatureTitle:'', signatureDate:''
    };
    case 'packing_list': return {
      logo:'', shipperCompany:'', shipperName:'', shipperAddress:'', shipperPhone:'',
      consigneeCompany:'', consigneeName:'', consigneeAddress:'', consigneePhone:'',
      invoiceNo:'', poNo:'', dateOfExport:'', waybillNo:'',
      vessel:'', portOfLoading:'', portOfDischarge:'',
      items:[empty], totalPkgs:'', totalNetWeight:'', totalGrossWeight:'', totalMeasurement:''
    };
    case 'proforma_invoice': return {
      logo:'', sellerName:'', sellerAddress:'', sellerPhone:'', sellerTaxId:'',
      buyerName:'', buyerCompany:'', buyerAddress:'', buyerPhone:'', buyerTaxId:'',
      proformaInvoiceNo:'', poNo:'', dateOfIssue:'', validityPeriod:'',
      lCNo:'', waybillNo:'', currency:'USD', paymentTerms:'T/T',
      countryOfExport:'', destinationCountry:'',
      items:[empty], totalPkgs:'', totalWeight:'', totalInvoiceValue:'',
      declaration:'This proforma invoice is issued for the purpose of obtaining import license and/or opening L/C.',
      signatureName:'', signatureTitle:'', signatureDate:''
    };
    case 'trade_contract': return {
      logo:'', contractNo:'', dateOfSigning:'', placeOfSigning:'',
      sellerName:'', sellerCompany:'', sellerAddress:'', sellerPhone:'', sellerEmail:'', sellerTaxId:'',
      buyerName:'', buyerCompany:'', buyerAddress:'', buyerPhone:'', buyerEmail:'', buyerTaxId:'',
      currency:'USD', paymentTerms:'', deliveryTerms:'', shipmentDate:'',
      portOfLoading:'', portOfDischarge:'',
      insuranceTerms:'', inspectionTerms:'', forceMajeure:'', arbitrationTerms:'',
      items:[empty], totalAmount:'', penaltyClause:'',
      sellerSignatureName:'', sellerSignatureTitle:'', sellerSignatureDate:'',
      buyerSignatureName:'', buyerSignatureTitle:'', buyerSignatureDate:''
    };
    case 'shipping_mark': return {
      consigneeName:'', destinationPort:'', poNumber:'',
      packageNumberStart:'1', packageNumberEnd:'1',
      itemDescription:'', specification:'', netWeight:'', grossWeight:'',
      countryOfOrigin:'China',
      dimensionL:'', dimensionW:'', dimensionH:'',
      customLine1:'', customLine2:'', customLine3:'', customLine4:'', customLine5:'',
      markStyle:'standard'
    };
    case 'currency_converter': return {
      baseCurrency:'USD', targetCurrency:'CNY', exchangeRate:'', amount:'', convertedAmount:'',
      items:[{fromCurrency:'USD', toCurrency:'CNY', rate:'', amount:'', result:''}]
    };
    case 'certificate_of_origin': return {
      exporterName:'', exporterAddress:'', exporterCountry:'',
      consigneeName:'', consigneeAddress:'', consigneeCountry:'',
      meansOfTransport:'', portOfLoading:'', portOfDischarge:'', vessel:'',
      countryOfOrigin:'', destinationCountry:'',
      invoiceNo:'', dateOfExport:'',
      items:[empty],
      declaration:'The undersigned hereby declares that the above details are correct and that the goods described herein originate from the country specified.',
      certifyingAuthority:'', certifyingLocation:'', certifyingDate:''
    };
    case 'payment_calculator': return {
      contractValue:'', currency:'USD',
      advancePct:'30', shipmentPct:'70', balancePct:'0', balanceDays:'0',
      advanceAmount:'', shipmentAmount:'', balanceAmount:'', preset:'2'
    };
    case 'invoice_number': return {
      prefix:'INV', separator:'-', dateFormat:'YYYYMMDD', sequenceDigits:4, resetRule:'monthly',
      numbers:[]
    };
    case 'bill_of_lading': return {
      shipperName:'', shipperAddress:'', shipperContact:'', shipperPhone:'', shipperEmail:'',
      consigneeName:'', consigneeAddress:'', consigneeContact:'', consigneePhone:'', consigneeEmail:'',
      notifyPartyName:'', notifyPartyAddress:'', notifyPartyContact:'', notifyPartyPhone:'', notifyPartyEmail:'',
      vessel:'', voyageNo:'', portOfLoading:'', portOfDischarge:'',
      placeOfDelivery:'',
      blNo:'', bookingNo:'',
      freightTerms:'Prepaid', issueType:'', contractNo:'',
      items:[empty], totalPkgs:'', totalGrossWeight:'', totalMeasurement:'',
      declaration:'The shipper hereby declares that the goods described herein are correctly described.',
      carrierName:'', carrierSignatureDate:'',
      totalPkgsWords:'', placeOfIssue:'',
      noOfOriginals:'THREE', preCarriageBy:'',
      shippedOnBoardDate:'', freightPayableAt:'',
      containers:[{containerNo:'',containerType:'',sealNo:'',cPkgs:'',cGrossWeight:'',cMeasurement:''}]
    };
    case 'insurance_policy': return {
      insuredName:'', insuredAddress:'',
      beneficiaryName:'', beneficiaryAddress:'',
      policyNo:'', invoiceNo:'', contractNo:'', dateOfInsurance:'',
      voyageFrom:'', voyageTo:'',
      meansOfTransport:'By Sea', vessel:'',
      insuranceConditions:'All Risks', insuranceClauses:'PICC Ocean Marine Cargo Clauses',
      currency:'USD', totalInsuredAmount:'', premiumRate:'0.3', premiumAmount:'',
      items:[empty],
      declaration:'This is to certify that the above mentioned goods are insured against All Risks.',
      insurerName:'', signatureDate:''
    };
    case 'customs_declaration': return {
      declarantName:'', declarantCode:'', declarantPhone:'',
      shipperName:'', consigneeName:'',
      tradeMode:'General Trade', customsPort:'',
      contractNo:'', invoiceNo:'', blNo:'',
      dateOfDeclaration:'', dateOfExport:'',
      transportMode:'Sea', vessel:'',
      currency:'USD', paymentTerms:'T/T',
      items:[empty], totalValue:'', totalWeight:'',
      declaration:'I hereby declare that the information provided is true and accurate.',
      declarantSignature:'', signatureDate:''
    };
    case 'inspection_certificate': return {
      applicantName:'', applicantAddress:'',
      manufacturerName:'', manufacturerAddress:'',
      consigneeName:'', consigneeAddress:'',
      certificateNo:'', invoiceNo:'', contractNo:'',
      dateOfInspection:'', dateOfIssue:'',
      inspectionStandard:'ISO 9001', inspectionLocation:'', inspectionResult:'Passed',
      vessel:'', portOfLoading:'', portOfDischarge:'',
      countryOfOrigin:'', destinationCountry:'',
      items:[empty],
      declaration:'We hereby certify that the goods have been inspected and found to be in conformity with the contract specifications.',
      inspectorName:'', certifyingAuthority:'', signatureDate:''
    };
    case 'fumigation_certificate': return {
      shipperName:'', shipperAddress:'', consigneeName:'', consigneeAddress:'',
      commodityName:'', commodityDescription:'',
      numberOfPkgs:'', typeOfPackaging:'Wooden Pallet',
      grossWeight:'', volume:'',
      fumigant:'Methyl Bromide', fumigationMethod:'Gas Fumigation',
      fumigationTemperature:'25°C', fumigationDuration:'24 hours',
      fumigationDate:'', fumigationLocation:'',
      fumigatorName:'', fumigatorLicense:'',
      vessel:'', portOfLoading:'', portOfDischarge:'',
      countryOfOrigin:'', destinationCountry:'',
      certificateNo:'', invoiceNo:'', dateOfIssue:'',
      declaration:'We hereby certify that the above goods have been fumigated and are free from pests.'
    };
    case 'beneficiary_certificate': return {
      beneficiaryName:'', beneficiaryAddress:'',
      consigneeName:'', consigneeAddress:'',
      lcNo:'', invoiceNo:'', contractNo:'', dateOfIssue:'',
      issuingBank:'', vessel:'',
      portOfLoading:'', portOfDischarge:'',
      countryOfOrigin:'', destinationCountry:'', shipmentDate:'',
      goodsDescription:'', certificateType:'Quality',
      declaration:'We hereby certify that the goods shipped under the above L/C are in conformity with the contract.',
      beneficiarySignature:'', signatureDate:''
    };
    case 'shipper_letter_instruction': return {
      activeTab:'sea',
      clientName:'', clientAddress:'', clientContact:'', clientPhone:'', clientEmail:'',
      shipperName:'', shipperAddress:'', shipperPhone:'', shipperEmail:'', shipperTaxId:'',
      consigneeCompany:'', consigneeAddress:'', consigneeContact:'', consigneePhone:'', consigneeEmail:'', consigneeTaxId:'',
      notifyPartyCompany:'', notifyPartyAddress:'', notifyPartyContact:'', notifyPartyPhone:'', notifyPartyEmail:'', notifyPartyTaxId:'',
      paymentTerms:'T/T',
      shipperSignature:'', signatureDate:'',
      specialInstructions:'',
      sea:{
        portOfLoading:'', portOfDischarge:'', placeOfDelivery:'',
        estSailingDate:'', vessel:'',
        tradeTerms:'FOB', directVoyage:'N', freeDemurrage:'', shipmentMode:'FCL', containerInfo:'',
        blType:'Original',
        insuranceRequired:false, insuranceValue:'',
        items:[{marks:'',description:'',hsCode:'',quantity:'',unitOfMeasure:'',weight:'',volume:'',value:''}],
        totalValue:'', totalWeight:'', totalPkgs:'', totalVolume:''
      },
      air:{
        pol:'', pod:'', placeOfDelivery:'', etd:'',
        airline:'', flightNo:'',
        masterHouse:'', randomDocs:'', tradeTerms:'FOB',
        insuranceRequired:false, insuranceValue:'', currency:'USD',
        hasBattery:false, hasMagnet:false, hasLiquidGas:false,
        items:[{marks:'',description:'',hsCode:'',quantity:'',unitOfMeasure:'',weight:'',volume:'',value:'',length:'',width:'',height:''}],
        totalPkgs:'', totalGrossWeight:'', totalVolume:'', totalValue:'',
        volumeWeight:'', chargeableWeight:''
      }
    };
    case 'commercial_packing_list': return {
      shipperName:'', shipperCompany:'', shipperAddress:'',
      consigneeName:'', consigneeCompany:'', consigneeAddress:'',
      invoiceNo:'', poNo:'', contractNo:'',
      dateOfPacking:'', dateOfExport:'',
      vessel:'', portOfLoading:'', portOfDischarge:'',
      shippingMark:'', containerNo:'', sealNo:'',
      items:[empty], totalPkgs:'', totalNetWeight:'', totalGrossWeight:'', totalMeasurement:'',
      packingRemarks:'', preparerName:'', preparerTitle:'', signatureDate:''
    };
    default: return {};
  }
}

function getEmptyItem(dt) {
  switch(dt) {
    case 'commercial_invoice': return {marks:'',noOfPkgs:'',typeOfPackaging:'',countryOfOrigin:'',description:'',hsCode:'',qty:'',unitOfMeasure:'',weight:'',unitValue:'',totalValue:''};
    case 'cost_estimation': return {costItem:'', supplier:'', basePrice:'', currency:'CNY', ourCost:'', sellPrice:'', qty:'1', note:''};
    case 'packing_list': return {marks:'',noOfPkgs:'',typeOfPackaging:'',description:'',qty:'',unitOfMeasure:'',netWeight:'',grossWeight:'',measurement:''};
    case 'proforma_invoice': return {itemNo:'',marks:'',description:'',hsCode:'',qty:'',unitOfMeasure:'',unitPrice:'',totalAmount:''};
    case 'trade_contract': return {itemNo:'',description:'',specification:'',qty:'',unitOfMeasure:'',unitPrice:'',totalAmount:''};
    case 'certificate_of_origin': return {marks:'',numberOfPkgs:'',description:'',hsCode:'',grossWeight:'',quantity:''};
    case 'bill_of_lading': return {marks:'',numberOfPkgs:'',description:'',packagingType:'',grossWeight:'',measurement:''};
    case 'insurance_policy': return {marks:'',numberOfPkgs:'',description:'',hsCode:'',quantity:'',insuredAmount:''};
    case 'customs_declaration': return {itemNo:'',hsCode:'',description:'',specification:'',quantity:'',unitOfMeasure:'',unitPrice:'',totalAmount:'',originCountry:'',destinationCountry:'',netWeight:'',grossWeight:''};
    case 'inspection_certificate': return {itemNo:'',description:'',specification:'',quantity:'',unitOfMeasure:'',batchNo:''};
    case 'shipper_letter_instruction': return {marks:'',description:'',hsCode:'',quantity:'',unitOfMeasure:'',weight:'',volume:'',value:'',length:'',width:'',height:''};
    case 'commercial_packing_list': return {itemNo:'',description:'',specification:'',numberOfPkgs:'',typeOfPackaging:'',qtyPerPkg:'',totalQty:'',unitOfMeasure:'',netWeightPerPkg:'',grossWeightPerPkg:'',totalNetWeight:'',totalGrossWeight:'',dimensionL:'',dimensionW:'',dimensionH:'',measurementCBM:''};
    default: return {};
  }
}

// ===== Auto-calculation for items =====
function autoCalcItem(dt, item) {
  if (!item) return;
  switch(dt) {
    case 'commercial_invoice':
      if (item.qty && item.unitValue) item.totalValue = (parseFloat(item.qty) * parseFloat(item.unitValue) || 0).toFixed(2);
      break;
    case 'cost_estimation':
      if (item.qty) {
        item.totalCost = ((parseFloat(item.ourCost)||0) * parseFloat(item.qty)).toFixed(2);
        item.totalSell = ((parseFloat(item.sellPrice)||0) * parseFloat(item.qty)).toFixed(2);
      } else {
        item.totalCost = (parseFloat(item.ourCost)||0).toFixed(2);
        item.totalSell = (parseFloat(item.sellPrice)||0).toFixed(2);
      }
      break;
    case 'commercial_quotation':
      item.lineTotal = ((parseFloat(item.quantity)||0) * (parseFloat(item.unitPrice)||0) - (parseFloat(item.discount)||0)).toFixed(2);
      item.taxAmount = ((parseFloat(item.lineTotal)||0) * (parseFloat(item.taxRate)||0) / 100).toFixed(2);
      break;
    case 'proforma_invoice':
    case 'trade_contract':
    case 'customs_declaration':
      if (item.qty && item.unitPrice) item.totalAmount = (parseFloat(item.qty) * parseFloat(item.unitPrice) || 0).toFixed(2);
      if (item.quantity && item.unitPrice) item.totalAmount = (parseFloat(item.quantity) * parseFloat(item.unitPrice) || 0).toFixed(2);
      break;
    case 'commercial_packing_list':
      item.totalQty = ((parseFloat(item.qtyPerPkg)||0) * (parseFloat(item.numberOfPkgs)||0)).toFixed(0);
      item.totalNetWeight = ((parseFloat(item.netWeightPerPkg)||0) * (parseFloat(item.numberOfPkgs)||0)).toFixed(2);
      item.totalGrossWeight = ((parseFloat(item.grossWeightPerPkg)||0) * (parseFloat(item.numberOfPkgs)||0)).toFixed(2);
      if (item.dimensionL && item.dimensionW && item.dimensionH) {
        item.measurementCBM = ((parseFloat(item.dimensionL)||0) * (parseFloat(item.dimensionW)||0) * (parseFloat(item.dimensionH)||0) / 1000000 * (parseFloat(item.numberOfPkgs)||0)).toFixed(2);
      }
      break;
  }
}


// ===== Read-only Totals Summary =====
// 所有单证的合计都由明细自动汇总，页面上不再提供"手动填写合计"的输入框。
// rows: [{ label: '总件数', value: 80 }, ...]；value 为空时显示 —
function totalsSummaryHtml(rows, title) {
  var isZh = (typeof lang !== 'undefined' && lang === 'zh');
  var h = '<div class="totals-summary">';
  h += '<div style="font-size:13px;font-weight:700;color:#4a0e4e;margin-bottom:10px;">'
    + (title || (isZh ? '合计 / Totals' : 'Totals')) + '</div>';
  h += '<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(150px, 1fr));gap:12px;">';
  (rows || []).forEach(function (r) {
    if (!r) return;
    var v = (r.value === '' || r.value == null) ? '—' : r.value;
    h += '<div><span style="font-size:12px;color:#6b7280;">' + esc(String(r.label)) + '</span>'
      + '<br><span style="font-size:18px;font-weight:700;color:#4a0e4e;">' + esc(String(v)) + '</span></div>';
  });
  h += '</div></div>';
  return h;
}

// ===== Export Pre-flight Check =====
// 导出前自检钩子：页面用 registerExportValidator(dt, fn) 注册，fn(data) 返回问题描述数组。
// 有未解决问题时先让用户确认，避免把不一致的单证静默导出去。
var EXPORT_VALIDATORS = {};

function registerExportValidator(dt, fn) {
  if (typeof fn === 'function') EXPORT_VALIDATORS[dt] = fn;
}

// ---- 通用体检规则（2026-11 B2）：只写"几乎一定是错"的检查，避免假警报 ----
function _hasVal(v) { return v !== null && v !== undefined && String(v).trim() !== ''; }
function _numOf(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
function _rowFilled(it) {
  if (!it) return false;
  for (var k in it) {
    if (!Object.prototype.hasOwnProperty.call(it, k)) continue;
    if (k === 'itemNo' || k === '_auto') continue;
    if (_hasVal(it[k])) return true;
  }
  return false;
}
function _checkItemsValue(items, field, label, add) {
  items = items || [];
  if (!items.some(_rowFilled)) { add('商品明细还是空的'); return; }
  var total = 0;
  items.forEach(function (it) { total += _numOf(it[field]); });
  if (total <= 0) add(label + '为 0，请检查数量与单价');
}
function _checkItemsQty(items, msg, add) {
  if (!(items || []).some(_rowFilled)) add(msg);
}
function _checkNetGross(items, netField, grossField, add) {
  var nw = 0, gw = 0;
  (items || []).forEach(function (it) {
    nw += _numOf(it[netField]);
    gw += _numOf(it[grossField]);
  });
  if (nw > 0 && gw > 0 && gw + 0.001 < nw) {
    add('总毛重（' + gw.toFixed(2) + '）小于总净重（' + nw.toFixed(2) + '）');
  }
}

var EXPORT_CHECKS = {
  commercial_invoice: function (d, add) {
    if (!_hasVal(d.invoiceNo)) add('发票号码为空');
    _checkItemsValue(d.items, 'totalValue', '总货值', add);
  },
  commercial_quotation: function (d, add) {
    if (!_hasVal(d.quotationNo)) add('报价单号为空');
    _checkItemsValue(d.items, 'lineTotal', '小计', add);
  },
  packing_list: function (d, add) {
    if (!_hasVal(d.invoiceNo)) add('发票号为空');
    _checkItemsQty(d.items, '货品明细还要填（件数/品名等）', add);
    _checkNetGross(d.items, 'netWeight', 'grossWeight', add);
  },
  commercial_packing_list: function (d, add) {
    if (!_hasVal(d.invoiceNo)) add('发票号为空');
    _checkItemsQty(d.items, '装箱明细还要填（件数/品名等）', add);
    _checkNetGross(d.items, 'totalNetWeight', 'totalGrossWeight', add);
  },
  proforma_invoice: function (d, add) {
    if (!_hasVal(d.proformaInvoiceNo)) add('形式发票号码为空');
    _checkItemsValue(d.items, 'totalAmount', '总金额', add);
  },
  trade_contract: function (d, add) {
    if (!_hasVal(d.contractNo)) add('合同号为空');
    _checkItemsValue(d.items, 'totalAmount', '总金额', add);
    if (_hasVal(d.shipmentDate) && _hasVal(d.dateOfSigning) && d.shipmentDate < d.dateOfSigning) {
      add('装运日期（' + d.shipmentDate + '）早于签约日期（' + d.dateOfSigning + '）');
    }
  },
  bill_of_lading: function (d, add) {
    if (!_hasVal(d.blNo)) add('提单号为空');
    _checkItemsQty(d.items, '货品明细还要填（件数/品名等）', add);
  },
  customs_declaration: function (d, add) {
    if (!_hasVal(d.invoiceNo)) add('报关单未填发票号');
    _checkItemsValue(d.items, 'totalAmount', '总价值', add);
  },
  certificate_of_origin: function (d, add) {
    if (!_hasVal(d.invoiceNo)) add('原产地证未填发票号');
  },
  insurance_policy: function (d, add) {
    if (!_hasVal(d.policyNo)) add('保单号为空');
    if (!(_numOf(d.totalInsuredAmount) > 0)) add('保险总金额为空');
  },
  cost_estimation: function (d, add) {
    if (!_hasVal(d.projectRef)) add('项目编号为空');
  },
  shipper_letter_instruction: function (d, add) {
    var sea = (d.sea && d.sea.items) || [];
    var air = (d.air && d.air.items) || [];
    if (!sea.some(_rowFilled) && !air.some(_rowFilled)) add('海运/空运的货物明细都还是空的');
    if (!_hasVal(d.clientName)) add('委托人为空');
  }
};

function collectExportIssues(dt, data) {
  var issues = [];
  var add = function (msg) { if (msg && issues.indexOf(msg) < 0) issues.push(msg); };

  // 1) 通用体检
  var rule = EXPORT_CHECKS[dt];
  if (rule) {
    try { rule(data || {}, add); } catch (e) {
      console.warn('[TRADE_doc] export check failed for', dt, e && e.message);
    }
  }
  // 2) 页面自己注册的校验器
  var fn = EXPORT_VALIDATORS[dt];
  if (fn) {
    try {
      (fn(data) || []).forEach(add);
    } catch (e) {
      console.warn('[TRADE_doc] export validator failed for', dt, e && e.message);
    }
  }
  return issues;
}

function confirmExportIssues(dt, data) {
  var issues = collectExportIssues(dt, data);
  if (!issues.length) return true;
  var isZh = typeof getLang === 'function' ? getLang() === 'zh' : true;
  var head = isZh ? '导出前检查发现 ' + issues.length + ' 个问题：' : 'Issues found before export (' + issues.length + '):';
  var tail = isZh ? '仍要继续导出吗？' : 'Continue anyway?';
  var msg = head + '\n\n' + issues.map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n') + '\n\n' + tail;
  return window.confirm(msg);
}

// ===== PDF Export =====
// 两条路径（2026-11 起以矢量为主）：
//   vector（默认）：新窗口 + 浏览器打印 → 矢量 PDF：文字可选中/可搜索、A4 正常分页、表头每页重复
//   raster：html2pdf 整页截图 → 排版与预览 100% 一致，但文字不可选（旧路径，保留可回退）
// 主按钮 doExportPdf() 是 dispatcher；图片版由预览页注入的「图片版 PDF」按钮直接调 doExportPdfRaster()。
function doExportPdfRaster(dt, data, previewElId) {
  if (typeof html2pdf === 'undefined') {
    alert('PDF library not loaded. Please check your internet connection.');
    return;
  }

  // 必须先切到预览（会重新渲染），再取元素：
  // 先取 el 会拿到被 switchTab 替换掉的游离节点，导出的可能是旧内容或空白。
  if (typeof switchTab === 'function') switchTab('preview');
  else if (typeof renderPreview === 'function') renderPreview();

  const el = document.getElementById(previewElId);
  if (!el) return;

  if (!confirmExportIssues(dt, data)) return;

  const prefix = PDF_PREFIX[dt] || 'document';
  const ref = getDocRef(dt, data);
  const filename = prefix + (ref ? '_' + ref : '') + '.pdf';

  const lang = getLang();
  const genText = lang === 'zh' ? '生成中...' : 'Generating...';

  // Show loading state on every export-PDF button（编辑页和预览页各一个）
  const pdfBtns = document.querySelectorAll('[data-pdf-btn]');
  const restoreBtns = function () {
    const tr = I18N[lang];
    pdfBtns.forEach(function (b) { b.disabled = false; b.textContent = tr.exportPdf; });
  };
  pdfBtns.forEach(function (b) { b.disabled = true; b.textContent = genText; });

  // Temporarily reset preview padding so content captures edge-to-edge
  var origPad = el.style.padding;
  el.style.padding = '0';

  const opt = {
    margin: 6,
    filename: filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, letterRendering: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: 'avoid-all' },
  };

  html2pdf().set(opt).from(el).save().then(function() {
    el.style.padding = origPad || '';
    addSnapshot(dt, ref, data);
    restoreBtns();
  }).catch(function() {
    el.style.padding = origPad || '';
    restoreBtns();
  });
}

// ---------- 矢量 PDF（打印管线） ----------
function _pdfPad2(n) { return (n < 10 ? '0' : '') + n; }

function _pdfStamp() {
  var d = new Date();
  return d.getFullYear() + '-' + _pdfPad2(d.getMonth() + 1) + '-' + _pdfPad2(d.getDate())
    + ' ' + _pdfPad2(d.getHours()) + ':' + _pdfPad2(d.getMinutes());
}

function getPdfMode() {
  try { return localStorage.getItem('pdf_mode') === 'raster' ? 'raster' : 'vector'; } catch (e) { return 'vector'; }
}
function setPdfMode(mode) {
  try { localStorage.setItem('pdf_mode', mode === 'raster' ? 'raster' : 'vector'); } catch (e) {}
}

// 生成打印用 HTML（A4 边距、表头跨页重复、行不断页、页脚、用 <title> 决定 PDF 默认文件名）
// 打印文档的样式：单张导出与整套打印共用同一份，避免两套 CSS 漂移
function printDocStyles() {
  return 'html,body{background:#fff;color:#111;}'
    + 'body{margin:0;font-family:"Microsoft YaHei","PingFang SC","Helvetica Neue",Arial,sans-serif;font-size:10.5pt;line-height:1.45;'
    + '-webkit-print-color-adjust:exact;print-color-adjust:exact;}'
    + '.print-hint{position:sticky;top:0;z-index:99;background:#4a0e4e;color:#fff;font-size:12.5px;line-height:1.55;padding:10px 16px;}'
    + '.print-hint b{display:block;font-weight:700;}'
    + '.print-hint span{opacity:.85;}'
    // 页边距分两半来保证：
    //   左右 → 放在 .print-doc 的 padding 里。Microsoft Print to PDF 这类系统虚拟打印机
    //          会忽略 CSS @page 的 margin（实测内容顶到纸张边缘、左右 0mm），但 padding 是布局，
    //          任何驱动都照做，而且横向 padding 对每一页都生效。
    //   上下 → 靠 @page（Chrome 支持；元素 padding 只作用于第一页和最后一页，撑不出每页留白）。
    + '@page{size:A4 portrait;margin:12mm 0 12mm 0;}'
    + '.print-doc{padding:0 13mm 2mm;}'
    // 屏幕上页脚走正常流（固定定位会压住最后一行）；打印时才固定到每页底部
    + '.doc-print-footer{margin:8mm 13mm 12mm;padding-top:2mm;border-top:1px solid #bbb;'
    + 'font-size:8.5pt;color:#555;display:flex;justify-content:space-between;gap:12px;}'
    + 'thead{display:table-header-group;}tfoot{display:table-footer-group;}'
    + 'tr,img,.address-block,.totals-summary,.signature-block{break-inside:avoid;page-break-inside:avoid;}'
    + 'table{width:100%;border-collapse:collapse;font-size:9pt;}'
    + 'td,th{word-break:normal;overflow-wrap:break-word;vertical-align:top;line-height:1.35;}'
    + 'th{line-height:1.3;}'
    // 预览表用 word-break:break-word + 10px padding 是按屏幕宽度调的，打印时会挤成 "Carto/n"，这里覆盖掉
    + '.print-doc table.items th,.print-doc table.items td{padding:3px 4px;word-break:normal;overflow-wrap:break-word;letter-spacing:0;}'
    + '.print-doc table.items th{font-size:9pt;line-height:1.25;}'
    // 单据里的信息网格（提单/声明这类 bordered 表）屏幕上是 10px/12px padding，打印时收紧一档
    + '.print-doc table th,.print-doc table td{padding:4px 6px;}'
    + 'h1,h2,h3{break-after:avoid;page-break-after:avoid;}'
    + '.global-nav,.top-bar,.tab-bar,.action-bar,.sidebar,.tmpl-panel,.bottom-cta,.page-footer,.faq-section{display:none!important;}'
    + '.doc-page-content{max-width:none;padding:0;margin:0;}'
    + '#panel-edit,#panel-history{display:none!important;}#panel-preview{display:block!important;}'
    + '.preview-content,.invoice-preview,#preview-content{padding:0!important;margin:0!important;box-shadow:none!important;border:0!important;background:none!important;max-width:none!important;}'
    // 整套打印：每张单据单独起一页（最后一张不要多出空白页）
    + '.bundle-doc{page-break-after:always;break-after:page;}'
    + '.bundle-doc:last-child{page-break-after:auto;break-after:auto;}'
    + '@media print{.print-hint{display:none!important;}body{font-size:9.5pt;}'
    // 打印时页脚固定到每页底部：Chrome 打印会逐页重复 fixed 元素，且不参与分页（不会产生"只有页脚的孤页"）
    + '.doc-print-footer{position:fixed;left:0;right:0;bottom:0;margin:0;padding:2mm 13mm 6mm;background:#fff;}}';
}

// 打印文档外壳：<head> / 提示条 / 页脚 / 自动打印脚本，单张与整套共用
function printDocShell(opts) {
  var isZh = !!opts.isZh;
  var autoPrint = opts.autoPrint !== false;
  var tailScript = autoPrint
    ? '<script>window.addEventListener("load",function(){setTimeout(function(){try{window.focus();window.print();}catch(e){}},350);});'
      + 'window.onafterprint=function(){try{window.close();}catch(e){}};<\/script>'
    : '';
  return '<!DOCTYPE html><html lang="' + (isZh ? 'zh-CN' : 'en') + '"><head><meta charset="UTF-8">'
    + '<title>' + esc(opts.title) + '</title>'
    + '<link rel="stylesheet" href="' + opts.baseHref + 'common.css">'
    + '<style>' + printDocStyles() + '</style></head><body>'
    + '<div class="print-hint"><b>' + esc(opts.hint) + '</b><span>' + esc(opts.hintNote) + '</span></div>'
    + opts.body
    + '<div class="doc-print-footer"><span>' + opts.footerLeft + '</span><span>' + esc(opts.footerRight) + '</span></div>'
    + tailScript
    + '</body></html>';
}

function buildPrintDocument(dt, data, contentHtml) {
  var lang = (typeof previewLang !== 'undefined' && previewLang) ? previewLang : getLang();
  var isZh = lang === 'zh';
  var meta = (typeof DOC_META !== 'undefined' && DOC_META[dt]) ? DOC_META[dt] : null;
  var prefix = (typeof PDF_PREFIX !== 'undefined' && PDF_PREFIX[dt]) || 'document';
  var ref = '';
  try { ref = getDocRef(dt, data) || ''; } catch (e) {}
  var filename = prefix + (ref ? '_' + ref : '');
  var baseHref = window.location.href.substring(0, window.location.href.lastIndexOf('/') + 1);

  var hint = isZh
    ? '目标打印机请选「另存为 PDF」再保存，得到的就是矢量 PDF（文字可选中、可搜索）。'
    : 'Pick "Save as PDF" as the destination, then save — you get a vector PDF with selectable, searchable text.';
  var hintNote = isZh
    ? '别用「Microsoft Print to PDF」这类系统虚拟打印机：它会把整页压成图形，文字不可搜索、页边距也可能丢失。页码需在打印对话框勾选「页眉和页脚」。'
    : 'Avoid system virtual printers such as "Microsoft Print to PDF": they flatten the page into shapes (no selectable text) and may drop page margins. Enable "Headers and footers" for page numbers.';

  // 自动打印开关：setPdfAutoprint(false) 后弹出的是可检查的预览窗口，用户自己 Ctrl+P
  var autoPrint = true;
  try { autoPrint = localStorage.getItem('pdf_autoprint') !== '0'; } catch (e) {}
  if (!autoPrint) {
    hintNote = isZh
      ? '当前为「先预览后打印」模式：确认无误后按 Ctrl/Cmd + P 打印。'
      : 'Preview mode: press Ctrl/Cmd + P to print when ready.';
  }

  return printDocShell({
    title: filename,
    isZh: isZh,
    autoPrint: autoPrint,
    baseHref: baseHref,
    hint: hint,
    hintNote: hintNote,
    body: '<div class="print-doc">' + contentHtml + '</div>',
    footerLeft: 'TRADE_doc · ' + (isZh ? '生成于 ' : 'generated ') + esc(_pdfStamp()),
    footerRight: filename
  });
}

// 整套打印：entries = [{ dt, data, html }]，每张单据单独起一页，共用同一个打印窗口
function buildBundlePrintDocument(entries, meta) {
  var isZh = getLang() === 'zh';
  var title = 'TRADE_doc_bundle' + (meta && meta.orderNo ? '_' + meta.orderNo : '');
  var baseHref = window.location.href.substring(0, window.location.href.lastIndexOf('/') + 1);
  var autoPrint = true;
  try { autoPrint = localStorage.getItem('pdf_autoprint') !== '0'; } catch (e) {}

  var hint = isZh
    ? '目标打印机请选「另存为 PDF」再保存，得到的就是矢量 PDF（文字可选中、可搜索）。'
    : 'Pick "Save as PDF" as the destination, then save — you get a vector PDF with selectable, searchable text.';
  var hintNote = isZh
    ? '整套共 ' + (entries || []).length + ' 张单据，按顺序分页；别用「Microsoft Print to PDF」这类系统虚拟打印机。'
    : (entries || []).length + ' documents, one after another; avoid system virtual printers such as "Microsoft Print to PDF".';
  if (!autoPrint) {
    hintNote = isZh
      ? '当前为「先预览后打印」模式：确认无误后按 Ctrl/Cmd + P 打印。'
      : 'Preview mode: press Ctrl/Cmd + P to print when ready.';
  }

  var body = '<div class="print-doc">' + (entries || []).map(function (e) {
    return '<section class="bundle-doc">' + e.html + '</section>';
  }).join('') + '</div>';

  return printDocShell({
    title: title,
    isZh: isZh,
    autoPrint: autoPrint,
    baseHref: baseHref,
    hint: hint,
    hintNote: hintNote,
    body: body,
    footerLeft: 'TRADE_doc · ' + (isZh ? '单据包 · 生成于 ' : 'bundle · generated ') + esc(_pdfStamp()),
    footerRight: title
  });
}


// 想让「导出PDF」走「先预览再打印」而不是自动弹对话框时调用
function setPdfAutoprint(on) {
  try { localStorage.setItem('pdf_autoprint', on ? '1' : '0'); } catch (e) {}
}

// 打开打印窗口：矢量 PDF 主路径
function exportPdfVector(dt, data, previewElId) {
  if (typeof switchTab === 'function') switchTab('preview');
  else if (typeof renderPreview === 'function') renderPreview();

  var el = document.getElementById(previewElId || 'preview-container');
  if (!el || !el.innerHTML) return;
  if (!confirmExportIssues(dt, data)) return;

  var printWin = window.open('', '_blank', 'width=900,height=1000');
  if (!printWin) { window.print(); return; }   // 弹窗被拦：退回主页面直接打印
  printWin.document.open();
  // 注意用 outerHTML：传进来的常常是 #preview-content（.invoice-preview 本身），
  // 取 innerHTML 会把外层类名丢掉，打印窗口就整页无样式。
  printWin.document.write(buildPrintDocument(dt, data, el.outerHTML));
  printWin.document.close();
  addSnapshot(dt, getDocRef(dt, data), data);
}

// 主入口：默认矢量，可在控制台 setPdfMode('raster') 切回位图
function doExportPdf(dt, data, previewElId) {
  if (getPdfMode() === 'raster') return doExportPdfRaster(dt, data, previewElId);
  return exportPdfVector(dt, data, previewElId);
}

// 图片版（旧路径）的显式入口：预览页的「图片版 PDF」按钮调它
window._exportPdfRaster = function () {
  if (typeof DT === 'undefined' || !data) return;
  return doExportPdfRaster(DT, data, 'preview-content');
};

// 在预览页操作栏注入「图片版 PDF」按钮：不改 19 个页面的 HTML，统一由 common.js 注入
function injectPdfExtras() {
  var right = document.querySelector('#panel-preview .action-bar-right');
  if (!right || right.querySelector('[data-pdf-raster]')) return;
  var isZh = getLang() === 'zh';
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-secondary btn-sm';
  btn.setAttribute('data-pdf-raster', '1');
  btn.textContent = isZh ? '图片版 PDF' : 'Image PDF';
  btn.title = isZh
    ? '整页截图式 PDF：排版与预览完全一致，但文字不可选中（旧版导出方式）'
    : 'Rasterized PDF: pixel-identical to the preview, but text is not selectable (legacy)';
  btn.onclick = function () {
    if (typeof DT === 'undefined' || !data) return;
    doExportPdfRaster(DT, data, 'preview-content');
  };
  right.appendChild(btn);
}

// Global nav print handler (called by onclick="window._exportPdf()" in renderTopBar)
// Opens a clean new window with only the preview content for instant printing.
// Avoids slow browser print-preview layout on the complex main page.
window._exportPdf = function() {
  if (typeof DT === 'undefined' || !data) return;

  // Ensure preview content is rendered
  if (typeof switchTab === 'function') switchTab('preview');
  if (typeof renderPreview === 'function') renderPreview();

  var previewEl = document.getElementById('preview-container');
  if (!previewEl || !previewEl.innerHTML) return;

  // 与「导出PDF」共用同一套打印文档（A4 边距、重复表头、页脚、<title> 决定文件名）
  var printHtml = buildPrintDocument(DT, data, previewEl.outerHTML);

  var printWin = window.open('', '_blank', 'width=900,height=1000');
  if (!printWin) {
    // Popup blocked — fall back to window.print on main page
    window.print();
    return;
  }
  // 打印由生成文档自己触发（load 后 350ms），这里不要再调用 print，否则会连开两个打印对话框
  printWin.document.write(printHtml);
  printWin.document.close();
};

function getDocRef(dt, data) {
  // 注意：本文件里曾经有两份 getDocRef，后定义的会覆盖先定义的，
  // 结果 PI / CQ / 成本估算 的 PDF/Excel 文件名拿不到单号。合并成这一份。
  if (!data) return '';
  switch(dt) {
    case 'commercial_invoice': return data.invoiceNo || '';
    case 'cost_estimation': return data.projectRef || data.projectName || '';
    case 'commercial_quotation': return data.quotationNo || '';
    case 'packing_list': return data.invoiceNo || '';
    case 'proforma_invoice': return data.proformaInvoiceNo || data.invoiceNo || '';
    case 'trade_contract': return data.contractNo || '';
    case 'certificate_of_origin': return data.invoiceNo || '';
    case 'bill_of_lading': return data.blNo || '';
    case 'insurance_policy': return data.policyNo || data.invoiceNo || '';
    case 'customs_declaration': return data.invoiceNo || data.contractNo || '';
    case 'inspection_certificate': return data.certificateNo || '';
    case 'fumigation_certificate': return data.certificateNo || '';
    case 'beneficiary_certificate': return data.lcNo || '';
    case 'shipper_letter_instruction': return data.clientName || '';
    case 'commercial_packing_list': return data.invoiceNo || '';
    default: return data.referenceNo || data.invoiceNo || '';
  }
}

// ===== Load/Save document data =====
function loadDocData(dt) {
  try {
    const raw = localStorage.getItem(userKey('doc_data_' + dt));
    return raw ? JSON.parse(raw) : null;
  } catch(e) { return null; }
}
// ===== 保存反馈 =====
// 只在"用户刚编辑过"时弹胶囊提示：初始化 / 模板迁移 / 加载示例也会走 saveDocData，
// 那时候弹「已保存」是噪声。用捕获阶段的 change/input 记录最后一次交互时间。
(function bindEditTracking() {
  if (typeof document === 'undefined' || !document.addEventListener) return;
  var mark = function () { window.__dshLastEditAt = Date.now(); };
  document.addEventListener('change', mark, true);
  document.addEventListener('input', mark, true);

  // 页面要关/切走时，如果焦点还停在某个输入框里，它的 change 还没触发 → 最后一次输入会丢。
  // 这里主动 blur 一下，让页面自己的 onchange 跑起来触发保存（不碰任何页面代码）。
  var flush = function () {
    var el = document.activeElement;
    if (el && el !== document.body && typeof el.blur === 'function') {
      try { el.blur(); } catch (e) {}
    }
  };
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') flush();
  });
  window.addEventListener('pagehide', flush);
})();

var _saveChipTimer = null;
var _saveChipState = 'idle';

function ensureSaveChip() {
  var el = document.getElementById('save-chip');
  if (el) return el;
  if (!document.body) return null;
  el = document.createElement('div');
  el.id = 'save-chip';
  el.className = 'save-chip';   // 样式全在 common.css，方便做移动端适配
  el.setAttribute('aria-live', 'polite');
  el.setAttribute('role', 'status');
  document.body.appendChild(el);
  return el;
}

function showSaveChip(text, tone, ms) {
  var el = ensureSaveChip();
  if (!el) return;
  el.textContent = text;
  el.classList.toggle('save-chip-warn', tone === 'warn');
  el.classList.add('show');
  _saveChipState = 'shown';
  clearTimeout(_saveChipTimer);
  _saveChipTimer = setTimeout(function () {
    el.classList.remove('show');
    _saveChipState = 'idle';
  }, ms || 1400);
}

// 通用小提示（不是"已保存"，用于离线回退之类的告知）
function showToast(text, tone) {
  showSaveChip(text, tone || 'info', 3200);
}

function _hhmm(ts) {
  var d = new Date(ts);
  return (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes();
}

function notifySaved(dt) {
  // 4 秒内没有用户交互 → 认为不是用户触发的保存，不打扰
  if (Date.now() - (window.__dshLastEditAt || 0) > 4000) return;
  var isZh = typeof getLang === 'function' ? getLang() === 'zh' : true;
  var meta = getDocMeta(dt);
  showSaveChip((isZh ? '已保存 ' : 'Saved ') + _hhmm(meta && meta.savedAt ? meta.savedAt : Date.now()));
}

// ===== 保存元数据（dataVersion 指纹） ====
// 每次保存记一条：版本号 / 时间 / 字节数 / 内容指纹，历史页顶部展示，也方便排查"数据是不是存进去了"
function docMetaKey(dt) { return userKey('doc_meta_' + dt); }

function getDocMeta(dt) {
  try {
    var raw = localStorage.getItem(docMetaKey(dt));
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function _hashStr(str) {
  var h = 5381, i = str.length;
  while (i) h = (h * 33) ^ str.charCodeAt(--i);
  return (h >>> 0).toString(36);
}

function writeDocMeta(dt, json) {
  try {
    var prev = getDocMeta(dt) || {};
    localStorage.setItem(docMetaKey(dt), JSON.stringify({
      version: (prev.version || 0) + 1,
      savedAt: Date.now(),
      bytes: json ? json.length : 0,
      hash: _hashStr(json || '')
    }));
  } catch (e) { /* 配额满时忽略：主数据已经存进去了 */ }
}

function saveDocData(dt, data) {
  data._updatedAt = Date.now();
  var json = '';
  try {
    json = JSON.stringify(data);
    localStorage.setItem(userKey('doc_data_' + dt), json);
  } catch (e) {
    console.warn('[TRADE_doc] Failed to save data for', dt, e.message);
    if (isQuotaError(e)) {
      window.__storageFull = true;
      try {
        showToast(getLang() === 'zh'
          ? '存储空间已满，这张单据没保存成功；请到「数据管理」清理旧单据或历史'
          : 'Storage full — this document was not saved. Clean up in Data Manager.', 'warn');
      } catch (_) {}
    }
    return;
  }
  writeDocMeta(dt, json);
  notifySaved(dt);
}
function clearDocData(dt) {
  try { localStorage.removeItem(userKey('doc_data_' + dt)); } catch(e) {
    console.warn('[TRADE_doc] Failed to clear data for', dt, e.message);
  }
}

// ===== Utility helpers =====
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString();
}
function formatDateTime(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  return d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
}
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function generateInvoiceNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth()+1).padStart(2,'0');
  const d = String(now.getDate()).padStart(2,'0');
  const seq = String(Math.floor(Math.random()*9000)+1000);
  return 'INV' + '-' + y + m + d + '-' + seq;
}

// ===== localStorage Quota Check =====
function checkStorageQuota() {
  try {
    var testKey = userKey('__quota_test__');
    var testData = new Array(1024).join('x');
    localStorage.setItem(testKey, testData);
    localStorage.removeItem(testKey);
  } catch(e) {
    if (e.name === 'QuotaExceededError' || e.code === 22) {
      console.warn('[TRADE_doc] localStorage is nearly full! Data may not be saved correctly.');
    }
  }
}
// Run once on page load
checkStorageQuota();

// ===== Shared Rendering Functions =====
// These are duplicated across all HTML files; defined here to be shared.
// HTML files should REMOVE their own copy once this is in common.js.

function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// 预览标题行：有 logo 时把 logo 放到标题同一行左侧（贴内容左边缘，标题仍在页面正中）。
// 无 logo 时必须输出与历史逐字符相同的 <div class="cls">text</div>——
// CI/PI/CQ 的预览金标准依赖这一点，不要在这里顺手加 class 或空白。
function docTitleMarkup(cls, text, logo) {
  var t = text || '';
  var l = (logo === null || logo === undefined) ? '' : String(logo);
  if (!l) return '<div class="' + cls + '">' + t + '</div>';
  return '<div class="' + cls + ' has-logo">'
    + '<img class="doc-title-logo" src="' + esc(l) + '" alt="logo">'
    + '<span class="doc-title-text">' + t + '</span>'
    + '</div>';
}

function renderTopBar() {
  var isHome = window.location.pathname.indexOf('index.html') !== -1
               || window.location.pathname === '/' || window.location.pathname.endsWith('/');
  var tr = I18N[lang];
  document.documentElement.lang = lang;
  var h = '<nav class="global-nav">';
  h += '<div class="nav-left">';
  h += '<a href="index.html" class="logo">TRADE_OS v2.1</a>';
  if (!isHome && typeof DT !== 'undefined' && DOC_META[DT]) {
    // 面包屑只显示当前语言的名字：以前中英都写，英文模式下就是残留的中文
    var crumb = lang === 'zh' ? DOC_META[DT].titleZh : DOC_META[DT].title;
    h += '<div class="breadcrumb">/ <span>' + esc(crumb) + '</span></div>';
  }
  h += '</div><div class="nav-right">';
  if (isHome) {
    h += '<a href="#" class="nav-item">Documents</a>';
    h += '<a href="#" class="nav-item">Tools</a>';
    h += '<span class="nav-status">SYS OK</span>';
  } else {
    h += '<button class="nav-btn" id="lang-btn" onclick="toggleLang()">' + tr.toggleLang + '</button>';
    h += '<button class="nav-btn" id="theme-btn" onclick="toggleTheme()">' + (dark ? 'Light' : 'Dark') + '</button>';
    h += '<button class="nav-btn primary" onclick="doExportPdf(DT,data,\'preview-content\')">' + tr.exportPdf + '</button>';
  }
  h += '</div></nav>';
  // 幂等替换：旧逻辑只找 .top-bar，可第一次渲染后页面里叫 .global-nav，
  // 于是每调一次 renderTopBar 就再插一条顶栏（点「加载示例」/切语言/切主题都会触发），
  // 视觉上多条顶栏堆叠、按钮点击还会触发多次。这里两种类名都认，并清掉多余节点。
  var existing = document.querySelector('.top-bar') || document.querySelector('.global-nav');
  var all = document.querySelectorAll('.top-bar, .global-nav');
  for (var i = 1; i < all.length; i++) {
    if (all[i].parentNode) all[i].parentNode.removeChild(all[i]);
  }
  if (existing) {
    existing.outerHTML = h;
  } else {
    document.body.insertAdjacentHTML('afterbegin', h);
  }
}

function renderHeader() {
  document.getElementById('page-title').textContent = DT_META.title;
  // 副标题是中文名。英文模式下标题已经是英文，再来一行中文就是残留 → 直接不显示。
  var sub = document.getElementById('page-subtitle');
  if (!sub) return;
  if (lang === 'zh') {
    sub.textContent = DT_META.titleZh;
    sub.style.display = '';
  } else {
    sub.textContent = '';
    sub.style.display = 'none';
  }
}

function renderTabs() {
  var tr = I18N[lang];
  document.getElementById('tab-edit').textContent = tr.formEditor;
  document.getElementById('tab-preview').textContent = tr.previewTab;
  document.getElementById('tab-history').textContent = tr.historyTab;
  var ps = ['edit', 'preview', 'history'];
  ps.forEach(function(p) {
    // 统一走 switchTab：标签点击也要触发重渲染。
    // 之前这里自己复制了一份"只切 class"的逻辑，导致点标签页看到的是旧预览，
    // 而 #btn-switch-preview 走的却是会重渲染的 switchTab，两个入口行为不一致。
    document.getElementById('tab-' + p).onclick = function() { switchTab(p); };
  });
}

function switchTab(tab) {
  // 快照只读预览：任何「回到编辑」的入口都拦下，避免改到快照数据后又触发保存
  if (window.__SNAPSHOT_PREVIEW && tab !== 'preview') {
    if (typeof showToast === 'function') {
      showToast(getLang() === 'zh' ? '只读预览：请先「恢复为当前单据」再编辑'
        : 'Read-only preview — restore the snapshot before editing', 'warn');
    }
    tab = 'preview';
  }
  ['edit','preview','history'].forEach(function(p) {
    document.getElementById('tab-' + p).classList.toggle('active', p === tab);
    document.getElementById('panel-' + p).classList.toggle('active', p === tab);
  });
  // 进入预览/历史前强制重渲染。
  // 不重渲染时，改了字段再点标签页看到的是上一次渲染的旧数据；
  // 而「导出PDF」直接抓 #preview-content 的 DOM，就会把旧数据导出去。
  if (tab === 'preview' && typeof renderPreview === 'function') {
    try { renderPreview(); } catch (e) { console.warn('[TRADE_doc] renderPreview on tab switch failed:', e && e.message); }
  }
  if (tab === 'history' && typeof renderHistory === 'function') {
    try { renderHistory(); } catch (e) { console.warn('[TRADE_doc] renderHistory on tab switch failed:', e && e.message); }
    // 历史页顶部的「最后保存」要跟着最新一次保存走
    if (typeof injectHistoryMeta === 'function') injectHistoryMeta();
  }
}

function injectBackButton() {
  var bar = document.querySelector('#panel-edit .action-bar-left');
  if (bar && !document.getElementById('btn-back-home')) {
    bar.insertAdjacentHTML('afterbegin',
      '<a href="index.html" class="btn btn-secondary btn-sm" id="btn-back-home">← '
      + (lang === 'zh' ? '返回主页' : 'Back to Home') + '</a>');
  }
}

function renderClearModal() {
  var tr = I18N[lang];
  var modal = document.getElementById('clear-modal');
  if (showClearConfirm) {
    modal.classList.remove('hidden');
    document.getElementById('clear-title').textContent = tr.clearTitle;
    document.getElementById('clear-msg').textContent = tr.clearMsg;
    document.getElementById('btn-cancel-clear').textContent = tr.cancel;
    document.getElementById('btn-confirm-clear').textContent = tr.clear;
  } else {
    modal.classList.add('hidden');
  }
}

// 历史页顶部显示「最后保存」：让用户对"数据到底存没存"有确定感
// 取一个元素"该念给读屏听"的字段名
function _a11yLabelFor(el) {
  // 1) 普通字段：.form-label 与 input 是兄弟节点（field-grid 平铺布局）
  var node = el;
  for (var level = 0; level < 3 && node; level++) {
    var sib = node.previousElementSibling;
    for (var k = 0; k < 2 && sib; k++) {
      if (sib.classList && sib.classList.contains('form-label')) {
        return (sib.textContent || '').replace(/\s*\*+\s*$/, '').trim();
      }
      sib = sib.previousElementSibling;
    }
    node = node.parentElement;
    if (!node || node.id === 'form-container') break;
  }
  // 2) 明细表：用同列表头，去掉英文模式下重复的中文 span
  var td = el.closest('td');
  var table = el.closest('table');
  if (td && table) {
    var th = table.querySelectorAll('thead th')[td.cellIndex];
    if (th) {
      var clone = th.cloneNode(true);
      var cnSpan = clone.querySelector('.col-label-cn');
      var cnText = cnSpan ? (cnSpan.textContent || '').trim() : '';
      if (cnSpan && cnSpan.parentNode) cnSpan.parentNode.removeChild(cnSpan);
      var main = (clone.textContent || '').trim();
      if (main) return main;
      if (cnText) return cnText;
    }
  }
  // 3) 兜底 placeholder
  return el.placeholder || '';
}

// ===== 无障碍增强（2026-11）=====
// 全站表单用的是 <div class="form-label"> + <input>，两者没有 for/id 关联，
// 读屏软件念不出字段名（实测 205 个输入里 204 个没关联）。这里统一在渲染后补
// aria-label，19 个页面都不用改结构。
function enhanceA11y() {
  var root = document.getElementById('form-container');
  if (root) {
    var fields = root.querySelectorAll('input, select, textarea');
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')) continue;
      if (el.type === 'hidden' || el.type === 'file') continue;
      var text = _a11yLabelFor(el);
      if (text) el.setAttribute('aria-label', text);
    }
  }

  // 纯图标按钮（↻ × ⚙ 这类）用 title 兜底，否则读屏只念「button」
  var btns = document.querySelectorAll('button');
  for (var b = 0; b < btns.length; b++) {
    var btn = btns[b];
    if (btn.getAttribute('aria-label')) continue;
    var t = (btn.textContent || '').trim();
    if (!t || t.length > 2) continue;
    var tip = btn.getAttribute('title');
    btn.setAttribute('aria-label', tip || t);
  }
}

function injectHistoryMeta() {
  var panel = document.getElementById('panel-history');
  if (!panel) return;
  var old = document.getElementById('history-meta');
  if (old && old.parentNode) old.parentNode.removeChild(old);
  if (typeof DT === 'undefined') return;
  var meta = getDocMeta(DT);
  if (!meta || !meta.savedAt) return;
  var isZh = getLang() === 'zh';
  var el = document.createElement('div');
  el.id = 'history-meta';
  el.style.cssText = 'font-size:12.5px;color:var(--text-muted);margin-bottom:10px;';
  el.textContent = (isZh ? '最后保存 ' : 'Last saved ') + _hhmm(meta.savedAt)
    + ' · ' + Math.max(1, Math.round(meta.bytes / 1024)) + ' KB'
    + (isZh ? ' · 第 ' + meta.version + ' 次保存' : ' · v' + meta.version);
  panel.insertBefore(el, panel.firstChild);
}

function renderAll() {
  renderTopBar();
  renderHeader();
  renderTabs();
  injectBackButton();
  if (typeof renderTmplBar === 'function') renderTmplBar();
  renderForm();
  renderPreview();
  renderHistory();
  renderClearModal();
  // 预览页操作栏补「图片版 PDF」入口（幂等，重复调用不会叠按钮）
  injectPdfExtras();
  injectHistoryMeta();
  // 订单来源条（幂等；不是从订单生成的就移除）
  injectOrderBar();
  // 表单渲染完再补无障碍标签（明细表的表头此刻才拿得到）
  enhanceA11y();
}

// ===== Template Management =====
// Each doc type stores: { currentTemplateId, previewLang, templates: [{ id, name, builtIn, previewLang, fields }] }

function getTmplKey(dt) { return userKey(dt + '_templates_v1'); }

function loadTmplData(dt) {
  try { var raw = localStorage.getItem(getTmplKey(dt)); return raw ? JSON.parse(raw) : null; }
  catch(e) { return null; }
}

function saveTmplData(dt, data) {
  try { localStorage.setItem(getTmplKey(dt), JSON.stringify(data)); } catch(e) {
    console.warn('[TRADE_doc] Failed to save template for', dt, e.message);
  }
}

function buildDefaultTmpl(dt, defaultFields) {
  var fields = {};
  for (var key in defaultFields) {
    fields[key] = defaultFields[key];
  }
  return {
    id: 'tmpl_default',
    name: '完整版 (默认)',
    builtIn: true,
    previewLang: 'zh',
    fields: fields
  };
}

function ensureTmplData(dt, defaultFields) {
  var data = loadTmplData(dt);
  if (!data || !data.templates || data.templates.length === 0) {
    data = {
      currentTemplateId: 'tmpl_default',
      previewLang: 'zh',
      templates: [buildDefaultTmpl(dt, defaultFields)]
    };
    saveTmplData(dt, data);
  }
  return data;
}

function getCurrentTmpl(dt, defaultFields) {
  var data = ensureTmplData(dt, defaultFields);
  var cur = data.templates.find(function(t) { return t.id === data.currentTemplateId; });
  return cur || data.templates[0];
}

function setCurrentTmpl(dt, id, defaultFields) {
  var data = ensureTmplData(dt, defaultFields);
  data.currentTemplateId = id;
  saveTmplData(dt, data);
}

function getTmplPreviewLang(dt, defaultFields) {
  var t = getCurrentTmpl(dt, defaultFields);
  return t ? t.previewLang : 'zh';
}

function isFieldRequired(dt, fieldKey, defaultFields) {
  return defaultFields[fieldKey] === 'required';
}

function isFieldVisible(dt, fieldKey, defaultFields) {
  var t = getCurrentTmpl(dt, defaultFields);
  if (!t) return true;
  var val = t.fields[fieldKey];
  return val === 'required' || val === true;
}

function isFieldChecked(dt, fieldKey, defaultFields) {
  var t = getCurrentTmpl(dt, defaultFields);
  if (!t) return true;
  var val = t.fields[fieldKey];
  return val === 'required' || val === true || val === 'required';
}

function saveNewTmpl(dt, name, fields, previewLang, defaultFields) {
  var data = ensureTmplData(dt, defaultFields);
  var newTmpl = {
    id: 'tmpl_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: name,
    builtIn: false,
    previewLang: previewLang || 'zh',
    fields: JSON.parse(JSON.stringify(fields))
  };
  data.templates.push(newTmpl);
  data.currentTemplateId = newTmpl.id;
  saveTmplData(dt, data);
  return newTmpl;
}

function updateTmpl(dt, id, updates, defaultFields) {
  var data = ensureTmplData(dt, defaultFields);
  var tmpl = data.templates.find(function(t) { return t.id === id; });
  if (!tmpl || tmpl.builtIn) return false;
  for (var k in updates) { tmpl[k] = updates[k]; }
  saveTmplData(dt, data);
  return true;
}

function deleteTmpl(dt, id, defaultFields) {
  var data = ensureTmplData(dt, defaultFields);
  var idx = data.templates.findIndex(function(t) { return t.id === id; });
  if (idx === -1 || data.templates[idx].builtIn) return false;
  data.templates.splice(idx, 1);
  if (data.currentTemplateId === id) {
    data.currentTemplateId = data.templates[0] ? data.templates[0].id : 'tmpl_default';
  }
  saveTmplData(dt, data);
  return true;
}

// ===== Template Name Dialog =====
// 替代 window.prompt()：原生 prompt 无法校验、无法样式化，部分内嵌/移动浏览器还会拦截。
// 返回 Promise<string|null>，取消为 null。
var _tmplNameResolver = null;

function tmplCloseName(value) {
  var m = document.getElementById('tmpl-name-modal');
  if (m) m.classList.add('hidden');
  var resolve = _tmplNameResolver;
  _tmplNameResolver = null;
  if (resolve) resolve(value);
}

function tmplEnsureNameModal() {
  var m = document.getElementById('tmpl-name-modal');
  if (m) return m;
  m = document.createElement('div');
  m.className = 'clear-modal hidden';
  m.id = 'tmpl-name-modal';
  // 字段配置弹窗的 z-index 是 1000，命名弹窗可能从它内部弹出，必须更高
  m.style.zIndex = '1200';
  m.innerHTML = '<div class="clear-modal-content">'
    + '<div class="clear-modal-title" id="tmpl-name-title"></div>'
    + '<div class="clear-modal-msg" id="tmpl-name-msg" style="margin-bottom:8px;"></div>'
    + '<input class="input-field" id="tmpl-name-input" type="text" maxlength="40" style="margin-bottom:16px;">'
    + '<div class="clear-modal-actions">'
    + '<button class="btn btn-secondary btn-sm" id="tmpl-name-cancel"></button>'
    + '<button class="btn btn-primary btn-sm" id="tmpl-name-ok"></button>'
    + '</div></div>';
  document.body.appendChild(m);

  m.querySelector('#tmpl-name-cancel').onclick = function() { tmplCloseName(null); };
  m.querySelector('#tmpl-name-ok').onclick = function() {
    var input = document.getElementById('tmpl-name-input');
    var v = (input.value || '').trim();
    if (!v) { input.focus(); return; }
    tmplCloseName(v);
  };
  m.querySelector('#tmpl-name-input').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') { e.preventDefault(); document.getElementById('tmpl-name-ok').click(); }
    else if (e.key === 'Escape') { e.preventDefault(); tmplCloseName(null); }
  });
  m.addEventListener('click', function(e) { if (e.target === m) tmplCloseName(null); });
  return m;
}

function tmplAskName(defaultValue, opts) {
  opts = opts || {};
  var isZh = lang === 'zh';
  var m = tmplEnsureNameModal();
  var titleEl = document.getElementById('tmpl-name-title');
  var msgEl = document.getElementById('tmpl-name-msg');
  var input = document.getElementById('tmpl-name-input');
  titleEl.textContent = opts.title || (isZh ? '模板名称' : 'Template Name');
  msgEl.textContent = opts.message || '';
  msgEl.style.display = opts.message ? '' : 'none';
  input.value = defaultValue || '';
  document.getElementById('tmpl-name-cancel').textContent = (I18N[lang] && I18N[lang].cancel) || (isZh ? '取消' : 'Cancel');
  document.getElementById('tmpl-name-ok').textContent = isZh ? '确定' : 'OK';
  m.classList.remove('hidden');
  setTimeout(function() { input.focus(); input.select(); }, 30);
  return new Promise(function(resolve) { _tmplNameResolver = resolve; });
}

// 把「当前模板字段 + 配置弹窗里此刻的勾选状态」合并成一份字段表。
// 仅在内置模板另存为新模板时使用；调用前必须确保配置弹窗是打开的，否则会读到上一次的残留勾选。
function tmplCollectFields(tmpl, defaultFields) {
  var out = {};
  var k;
  for (k in defaultFields) {
    out[k] = (tmpl && tmpl.fields && (k in tmpl.fields)) ? tmpl.fields[k] : defaultFields[k];
  }
  var checks = document.querySelectorAll('#tmpl-modal-body input[type="checkbox"]');
  var modal = document.getElementById('tmpl-modal');
  var modalOpen = !!modal && !modal.classList.contains('hidden');
  // 只有配置弹窗真的打开着，弹窗里的勾选状态才是当前意图；
  // 弹窗关闭时读到的是上一次打开留下的残影，必须忽略。
  for (var i = 0; modalOpen && i < checks.length; i++) {
    var fk = checks[i].getAttribute('data-fk');
    if (fk && defaultFields[fk] !== 'required') out[fk] = checks[i].checked;
  }
  for (k in defaultFields) { if (defaultFields[k] === 'required') out[k] = 'required'; }
  return out;
}

// 内置模板只读：保存时引导「另存为新模板」，而不是静默忽略保存。
function tmplSaveAsNewFromModal(dt, tmpl, defaultFields, previewLangValue) {
  var isZh = lang === 'zh';
  var fields = tmplCollectFields(tmpl, defaultFields);
  tmplAskName(tmpl.name.replace(/\s*\(默认\)\s*/g, ' ').trim() + (isZh ? ' 副本' : ' copy'), {
    title: isZh ? '另存为新模板' : 'Save as New Template',
    message: isZh
      ? '内置模板为只读，不能直接修改。请为新模板命名，当前勾选配置会被复制过去。'
      : 'Built-in templates are read-only. Name a new template to copy the current settings.',
  }).then(function(name) {
    if (!name) return;
    var t = saveNewTmpl(dt, name, fields, previewLangValue || tmpl.previewLang || 'zh', defaultFields);
    previewLang = t.previewLang || 'zh';
    document.getElementById('tmpl-modal').classList.add('hidden');
    renderTmplBar();
    renderForm();
    renderPreview();
  });
}

// ===== Template Migration =====
// 只为缺失的字段补默认值，绝不覆盖已有值。
// 旧实现会强制把 builtIn 模板的字段重置回默认值，导致「字段配置保存成功 → 刷新就回滚」。
function migrateTmplData(dt, defaultFields, customizer) {
  var data = loadTmplData(dt);
  if (!data || !data.templates) return;
  var changed = false;
  data.templates.forEach(function(t) {
    if (!t.fields) { t.fields = {}; changed = true; }
    for (var k in defaultFields) {
      if (!(k in t.fields)) {
        t.fields[k] = defaultFields[k];
        changed = true;
      }
    }
    if (typeof customizer === 'function') customizer(t);
  });
  if (changed) saveTmplData(dt, data);
}

// ===== Common Template UI Functions =====
// Parameterized versions shared across doc types.
// Per-file wrappers (renderTmplBar, renderTmplModal, doSaveTmplFromModal, setupTmplEvents)
// call these with doc-type-specific constants.

function tmplDisplayName(t, isZh) {
  // 内置模板名在存档里是中文('完整版 (默认)')，英文界面直接显示就成了残留
  if (!t) return '';
  if (t.builtIn) return isZh ? '完整版（默认）' : 'Full Version (Default)';
  return t.name;
}

function tmplRenderBar(dt, defaultFields) {
  var isZh = lang === 'zh';
  var data = ensureTmplData(dt, defaultFields);
  var current = getCurrentTmpl(dt, defaultFields);

  document.getElementById('tmpl-config-text').textContent = isZh ? '字段配置' : 'Field Config';
  document.getElementById('tmpl-label-text').textContent = isZh ? '模板' : 'Template';
  document.getElementById('tmpl-save-text').textContent = isZh ? '保存' : 'Save';
  document.getElementById('tmpl-new-text').textContent = isZh ? '新建' : 'New';
  document.getElementById('tmpl-delete-text').textContent = isZh ? '删除' : 'Delete';

  var sel = document.getElementById('tmpl-selector');
  // 必须用数据里的当前模板 id：用 sel.value 会拿到上一次渲染的旧选中项，
  // 导致刚新建/切换的模板在下拉里显示不对。
  var curId = data.currentTemplateId;
  sel.innerHTML = '';
  data.templates.forEach(function(t) {
    var opt = document.createElement('option');
    opt.value = t.id;
    opt.textContent = tmplDisplayName(t, isZh);
    if (t.id === curId || (!curId && t.id === data.currentTemplateId)) opt.selected = true;
    sel.appendChild(opt);
  });
  if (!sel.value && sel.options.length > 0) { sel.value = sel.options[0].value; }

  var isBuiltIn = current ? current.builtIn : true;
  document.getElementById('btn-tmpl-delete').classList.toggle('hidden', isBuiltIn);
  previewLang = getTmplPreviewLang(dt, defaultFields);
  // 模板工具（复制/重命名/导入/导出）由 common.js 注入，4 个标准页面不用改 HTML
  tmplInjectTools(dt, defaultFields);
}

// ===== 模板 v2：配置弹窗的搜索 / 折叠，工具栏的复制 / 重命名 / 导入 / 导出 =====

function tmplToggleSection(btn) {
  var sec = btn && btn.parentElement;
  if (sec) sec.classList.toggle('collapsed');
}

function tmplFilterFields(q) {
  q = (q || '').trim().toLowerCase();
  var body = document.getElementById('tmpl-modal-body');
  if (!body) return;
  var shown = 0;
  body.querySelectorAll('.tmpl-modal-section').forEach(function(sec) {
    var visibleInSec = 0;
    sec.querySelectorAll('.tmpl-field-item').forEach(function(item) {
      var text = item.getAttribute('data-label') || item.textContent || '';
      var hit = !q || text.toLowerCase().indexOf(q) !== -1;
      item.classList.toggle('hidden', !hit);
      if (hit) visibleInSec++;
    });
    // 有搜索词时自动展开，否则折叠的段会把结果藏起来
    if (q) sec.classList.remove('collapsed');
    sec.classList.toggle('hidden', visibleInSec === 0);
    var cnt = sec.querySelector('.tmpl-sec-count');
    if (cnt) cnt.textContent = q ? (visibleInSec + '/' + sec.querySelectorAll('.tmpl-field-item').length) : sec.querySelectorAll('.tmpl-field-item').length;
    shown += visibleInSec;
  });
  var pill = document.getElementById('tmpl-search-count');
  if (pill) {
    var isZh = lang === 'zh';
    pill.textContent = q ? (shown + (isZh ? ' 个匹配' : ' match(es)')) : '';
  }
}

// 每段标题右侧显示「已选/总数」，勾选时实时更新
function tmplUpdateSelCount() {
  var body = document.getElementById('tmpl-modal-body');
  if (!body) return;
  body.querySelectorAll('.tmpl-modal-section').forEach(function(sec) {
    var items = sec.querySelectorAll('.tmpl-field-item input[type="checkbox"]');
    var on = 0;
    items.forEach(function(c) { if (c.checked) on++; });
    var cnt = sec.querySelector('.tmpl-sec-count');
    if (cnt) cnt.textContent = on + '/' + items.length;
  });
}

// 工具按钮在渲染后才注入，这里存一份上下文给按钮用
var _tmplToolCtx = { dt: null, defaultFields: null };
function _tmplCtx(dt, defaultFields) {
  if (dt) _tmplToolCtx = { dt: dt, defaultFields: defaultFields };
  return _tmplToolCtx;
}

function tmplInjectTools(dt, defaultFields) {
  _tmplCtx(dt, defaultFields);
  var bar = document.querySelector('.tmpl-bar');
  if (!bar) return;
  var isZh = lang === 'zh';

  var tools = document.getElementById('tmpl-tools');
  if (!tools) {
    tools = document.createElement('span');
    tools.id = 'tmpl-tools';
    tools.className = 'tmpl-tools';
    // 事件委托：按钮是每次重绘的，监听器只挂一次
    tools.addEventListener('click', function(e) {
      var b = e.target.closest('[data-tmpl-tool]');
      if (!b) return;
      var act = b.getAttribute('data-tmpl-tool');
      if (act === 'clone') tmplCloneCurrent();
      else if (act === 'rename') tmplRenameCurrent();
      else if (act === 'export') tmplExportJson();
      else if (act === 'import') document.getElementById('tmpl-import-file').click();
    });
    bar.appendChild(tools);
  }

  var input = document.getElementById('tmpl-import-file');
  if (!input) {
    input = document.createElement('input');
    input.type = 'file';
    input.id = 'tmpl-import-file';
    input.accept = '.json,application/json';
    input.className = 'hidden';
    input.addEventListener('change', function() { tmplImportPicked(input); });
    document.body.appendChild(input);
  }

  var cur = getCurrentTmpl(dt, defaultFields);
  var isBuiltIn = !cur || cur.builtIn;
  tools.innerHTML =
    '<button type="button" class="btn btn-secondary btn-sm" data-tmpl-tool="clone" title="' + (isZh ? '复制当前模板' : 'Duplicate current template') + '">⧉ ' + (isZh ? '复制' : 'Duplicate') + '</button>' +
    '<button type="button" class="btn btn-secondary btn-sm' + (isBuiltIn ? ' hidden' : '') + '" data-tmpl-tool="rename" title="' + (isZh ? '重命名当前模板' : 'Rename current template') + '">✎ ' + (isZh ? '重命名' : 'Rename') + '</button>' +
    '<button type="button" class="btn btn-secondary btn-sm" data-tmpl-tool="export" title="' + (isZh ? '把本页所有模板导出成 JSON' : 'Export all templates of this page') + '">↓ ' + (isZh ? '导出' : 'Export') + '</button>' +
    '<button type="button" class="btn btn-secondary btn-sm" data-tmpl-tool="import" title="' + (isZh ? '从 JSON 导入模板' : 'Import templates from JSON') + '">↑ ' + (isZh ? '导入' : 'Import') + '</button>';
}

function tmplCloneCurrent() {
  var ctx = _tmplCtx();
  if (!ctx.dt) return;
  var isZh = lang === 'zh';
  var cur = getCurrentTmpl(ctx.dt, ctx.defaultFields);
  if (!cur) return;
  var baseName = cur.builtIn ? tmplDisplayName(cur, isZh) : cur.name;
  tmplAskName(baseName + (isZh ? ' 副本' : ' copy'), {
    title: isZh ? '复制模板' : 'Duplicate Template',
    message: isZh ? '复制出一个可编辑的模板，字段配置与预览语言都会带过去。' : 'Creates an editable copy with the same fields and preview language.'
  }).then(function(name) {
    if (!name) return;
    var t = saveNewTmpl(ctx.dt, name, cur.fields, cur.previewLang, ctx.defaultFields);
    previewLang = t.previewLang || 'zh';
    renderTmplBar();
    renderForm();
    renderPreview();
    if (typeof showToast === 'function') showToast(isZh ? '已复制为「' + name + '」' : 'Duplicated as "' + name + '"');
  });
}

function tmplRenameCurrent() {
  var ctx = _tmplCtx();
  if (!ctx.dt) return;
  var isZh = lang === 'zh';
  var cur = getCurrentTmpl(ctx.dt, ctx.defaultFields);
  if (!cur || cur.builtIn) return;
  tmplAskName(cur.name, { title: isZh ? '重命名模板' : 'Rename Template' }).then(function(name) {
    if (!name || name === cur.name) return;
    updateTmpl(ctx.dt, cur.id, { name: name }, ctx.defaultFields);
    renderTmplBar();
    renderForm();
  });
}

function tmplExportJson() {
  var ctx = _tmplCtx();
  if (!ctx.dt) return;
  var isZh = lang === 'zh';
  var data = ensureTmplData(ctx.dt, ctx.defaultFields);
  // 只导出自定义模板：内置模板由代码生成，每个页面都自带一份，
  // 导出去再导回来只会得到一堆同名、可编辑的"内置模板"副本，反而更乱。
  var custom = data.templates.filter(function(t) { return !t.builtIn; });
  if (!custom.length) {
    showToast(isZh ? '还没有自定义模板可导出（内置模板每个页面都自带）' : 'No custom templates to export', 'warn');
    return;
  }
  var payload = {
    app: 'TRADE_doc',
    kind: 'templates',
    version: 1,
    dt: ctx.dt,
    exportedAt: new Date().toISOString(),
    templates: custom.map(function(t) {
      return { name: t.name, builtIn: false, previewLang: t.previewLang || 'zh', fields: t.fields };
    })
  };
  var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'TRADE_doc_templates_' + ctx.dt + '_' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
  if (typeof showToast === 'function') showToast(isZh ? '已导出 ' + payload.templates.length + ' 个模板' : 'Exported ' + payload.templates.length + ' template(s)');
}

// 名字是否已被占用（自定义模板的名字 + 内置模板的中英文显示名都算）
function _tmplNameTaken(data, name) {
  return data.templates.some(function(t) {
    if (t.name === name) return true;
    if (t.builtIn) return tmplDisplayName(t, true) === name || tmplDisplayName(t, false) === name;
    return false;
  });
}

function tmplImportPicked(input) {
  var file = input && input.files && input.files[0];
  if (input) input.value = '';   // 允许重复选同一个文件
  if (!file) return;
  var ctx = _tmplCtx();
  var isZh = lang === 'zh';
  if (!ctx.dt) return;

  var reader = new FileReader();
  reader.onload = function() {
    var payload;
    try { payload = JSON.parse(reader.result); } catch (e) {
      showToast(isZh ? '文件不是有效的 JSON' : 'Not valid JSON', 'warn');
      return;
    }
    if (!payload || payload.kind !== 'templates' || !Array.isArray(payload.templates)) {
      showToast(isZh ? '这不是 TRADE_doc 模板文件' : 'Not a TRADE_doc template file', 'warn');
      return;
    }
    if (payload.dt && payload.dt !== ctx.dt) {
      showToast((isZh ? '模板类型不匹配，该文件是 ' : 'Template type mismatch: ') + payload.dt, 'warn');
      return;
    }

    var data = ensureTmplData(ctx.dt, ctx.defaultFields);
    var added = 0;
    payload.templates.forEach(function(src) {
      if (!src || typeof src.name !== 'string') return;
      // 只认本单据类型自己的字段，外来/已废弃的键直接丢掉
      var fields = {};
      for (var k in ctx.defaultFields) {
        if (ctx.defaultFields[k] === 'required') fields[k] = 'required';
        else fields[k] = (src.fields && (k in src.fields)) ? src.fields[k] : ctx.defaultFields[k];
      }
      var name = src.name.trim() || (isZh ? '导入模板' : 'Imported');
      var base = name, n = 2;
      while (_tmplNameTaken(data, name)) { name = base + ' (' + (n++) + ')'; }
      data.templates.push({
        id: 'tmpl_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + added,
        name: name,
        builtIn: false,           // 导入进来的一律可编辑，内置模板的只读性不跨文件传递
        previewLang: src.previewLang === 'en' ? 'en' : 'zh',
        fields: fields
      });
      added++;
    });

    if (!added) {
      showToast(isZh ? '文件里没有可导入的模板' : 'No templates found in the file', 'warn');
      return;
    }
    saveTmplData(ctx.dt, data);
    renderTmplBar();
    renderForm();
    renderPreview();
    showToast(isZh ? '已导入 ' + added + ' 个模板' : 'Imported ' + added + ' template(s)');
  };
  reader.onerror = function() { showToast(isZh ? '读取文件失败' : 'Failed to read the file', 'warn'); };
  reader.readAsText(file);
}

function tmplRenderModal(dt, fieldMeta, sections, sectionLabels, defaultFields, sectionFilter) {
  var isZh = lang === 'zh';
  var t = getCurrentTmpl(dt, defaultFields);
  if (!t) return;

  document.getElementById('tmpl-modal-title').textContent = (isZh ? '字段配置 - ' : 'Field Config - ') + t.name;

  var secList = sections;
  if (typeof sectionFilter === 'function') {
    secList = sections.filter(function(sk) { return sectionFilter(sk); });
  }

  var h = '';
  // 搜索框：字段一多（CI 有 40+ 个）就只能靠肉眼找，还容易看漏
  h += '<div class="tmpl-modal-tools">';
  h += '<input class="input-field tmpl-search" id="tmpl-field-search" type="search" autocomplete="off" placeholder="' + (isZh ? '搜索字段…' : 'Search fields…') + '">';
  h += '<span class="tmpl-search-count" id="tmpl-search-count"></span>';
  h += '</div>';

  secList.forEach(function(sk) {
    var sl = sectionLabels[sk];
    var title = sl ? (isZh ? sl.zh : sl.en) : sk;
    var secFields = Object.keys(fieldMeta).filter(function(k) { return fieldMeta[k].section === sk; });
    if (secFields.length === 0) return;

    h += '<div class="tmpl-modal-section" data-sec="' + esc(sk) + '">';
    h += '<button type="button" class="tmpl-modal-section-title" onclick="tmplToggleSection(this)">' + esc(title);
    h += '<span class="tmpl-sec-count">' + secFields.length + '</span></button>';
    h += '<div class="tmpl-field-row">';
    secFields.forEach(function(fk) {
      var meta = fieldMeta[fk];
      if (!meta) return;
      var val = t.fields[fk];
      var isReq = val === 'required';
      var checked = isReq || val === true;
      h += '<label class="tmpl-field-item' + (isReq ? ' required' : '') + '" data-label="' + esc(((isZh ? meta.labelCn : meta.label) || '').toLowerCase()) + '">';
      h += '<input type="checkbox" data-fk="' + fk + '" ' + (checked ? 'checked' : '') + ' ' + (isReq ? 'disabled' : '') + '>';
      h += esc(isZh ? meta.labelCn : meta.label);
      if (isReq) h += '<span class="tmpl-lock" title="' + (isZh ? '必填字段，不可取消' : 'Required — cannot be turned off') + '">🔒</span>';
      h += '</label>';
    });
    h += '</div></div>';
  });

  // Preview language selection
  h += '<div class="tmpl-preview-lang">';
  h += '<span style="font-size:13px;font-weight:600;">' + (isZh ? '预览语言' : 'Preview Language') + ':</span>';
  h += '<label><input type="radio" name="tmpl-preview-lang" value="zh" ' + (t.previewLang === 'zh' ? 'checked' : '') + '> 中文</label>';
  h += '<label><input type="radio" name="tmpl-preview-lang" value="en" ' + (t.previewLang === 'en' ? 'checked' : '') + '> English</label>';
  h += '</div>';

  document.getElementById('tmpl-modal-body').innerHTML = h;

  // 搜索与折叠都作用于已渲染的 DOM，不重绘（重绘会丢勾选状态）
  var searchEl = document.getElementById('tmpl-field-search');
  if (searchEl) {
    searchEl.value = '';
    searchEl.oninput = function() { tmplFilterFields(this.value); };
  }
  var bodyEl = document.getElementById('tmpl-modal-body');
  if (bodyEl) bodyEl.onchange = tmplUpdateSelCount;
  tmplUpdateSelCount();

  var tr = I18N[lang];
  document.getElementById('btn-tmpl-modal-cancel').textContent = tr.cancel;
  document.getElementById('btn-tmpl-modal-save').textContent = tr.saveTemplate;
  document.getElementById('tmpl-modal').classList.remove('hidden');
}

function tmplSaveFromModal(dt, defaultFields) {
  var data = ensureTmplData(dt, defaultFields);
  var tmpl = data.templates.find(function(t) { return t.id === data.currentTemplateId; });
  if (!tmpl) return;

  var langRadio = document.querySelector('input[name="tmpl-preview-lang"]:checked');
  var previewLangValue = langRadio ? langRadio.value : tmpl.previewLang;

  // 内置模板只读：旧实现静默跳过保存，用户以为存上了，实际什么都没发生。
  if (tmpl.builtIn) {
    tmplSaveAsNewFromModal(dt, tmpl, defaultFields, previewLangValue);
    return;
  }

  tmpl.previewLang = previewLangValue;
  var checks = document.querySelectorAll('#tmpl-modal-body input[type="checkbox"]');
  for (var i = 0; i < checks.length; i++) {
    var fk = checks[i].getAttribute('data-fk');
    if (fk && defaultFields[fk] !== 'required') {
      tmpl.fields[fk] = checks[i].checked;
    }
  }

  saveTmplData(dt, data);
  previewLang = tmpl.previewLang;
  document.getElementById('tmpl-modal').classList.add('hidden');
  renderTmplBar();
  renderForm();
  renderPreview();
}

function tmplSetupEvents(dt, defaultFields, tmplConfig) {
  tmplConfig = tmplConfig || {};

  document.getElementById('btn-tmpl-config').onclick = function() {
    tmplRenderModal(dt, tmplConfig.fieldMeta, tmplConfig.sections, tmplConfig.sectionLabels, defaultFields, tmplConfig.sectionFilter);
  };

  document.getElementById('btn-tmpl-modal-cancel').onclick = function() {
    document.getElementById('tmpl-modal').classList.add('hidden');
  };

  document.getElementById('btn-tmpl-modal-save').onclick = function() {
    tmplSaveFromModal(dt, defaultFields);
  };

  document.getElementById('btn-tmpl-save').onclick = function() {
    var modal = document.getElementById('tmpl-modal');
    // 弹窗关着就无从"保存"（旧行为是静默写入一次无变化的数据，用户看不到任何反馈）。
    // 这里改为先把配置弹窗打开，让用户看到即将保存的内容。
    if (modal && modal.classList.contains('hidden')) {
      tmplRenderModal(dt, tmplConfig.fieldMeta, tmplConfig.sections, tmplConfig.sectionLabels, defaultFields, tmplConfig.sectionFilter);
      return;
    }
    tmplSaveFromModal(dt, defaultFields);
  };

  document.getElementById('tmpl-selector').onchange = function() {
    setCurrentTmpl(dt, this.value, defaultFields);
    previewLang = getTmplPreviewLang(dt, defaultFields);
    renderTmplBar();
    renderForm();
    renderPreview();
  };

  document.getElementById('btn-tmpl-new').onclick = function() {
    var isZh = lang === 'zh';
    var tmplData = ensureTmplData(dt, defaultFields);
    var cur = getCurrentTmpl(dt, defaultFields);
    // 新模板必须继承当前模板的字段配置。
    // 旧实现把所有非必填字段设为 false，新建后表单只剩必填项，用户会以为数据丢了。
    var baseFields = {};
    for (var k in defaultFields) {
      if (defaultFields[k] === 'required') baseFields[k] = 'required';
      else baseFields[k] = (cur && cur.fields && (k in cur.fields)) ? cur.fields[k] : defaultFields[k];
    }
    tmplAskName((isZh ? '我的模板 ' : 'My Template ') + tmplData.templates.length, {
      title: isZh ? '新建模板' : 'New Template',
      message: isZh
        ? '将复制当前模板「' + (cur ? cur.name : '') + '」的字段配置，保存后可以继续调整。'
        : 'Copies the field settings of the current template.',
    }).then(function(name) {
      if (!name) return;
      var t = saveNewTmpl(dt, name, baseFields, (typeof previewLang !== 'undefined' && previewLang) || (isZh ? 'zh' : 'en'), defaultFields);
      previewLang = t.previewLang || 'zh';
      renderTmplBar();
      renderForm();
      renderPreview();
      tmplRenderModal(dt, tmplConfig.fieldMeta, tmplConfig.sections, tmplConfig.sectionLabels, defaultFields, tmplConfig.sectionFilter);
    });
  };

  document.getElementById('btn-tmpl-delete').onclick = function() {
    var current = getCurrentTmpl(dt, defaultFields);
    if (current.builtIn) return;
    if (!confirm(lang === 'zh' ? '确定删除模板 "' + current.name + '" 吗？' : 'Delete template "' + current.name + '"?')) return;
    deleteTmpl(dt, current.id, defaultFields);
    previewLang = getTmplPreviewLang(dt, defaultFields);
    renderTmplBar();
    renderForm();
    renderPreview();
  };
}

// ===== Common Form Helpers =====
// Short section header (used by most doc types; CI has its own expanded fieldBlock).
function fB(t,s){return t+(s?' <span style="font-size:12px;color:var(--text-muted);font-weight:400;">'+s+'</span>':'');}

// ===== Global Data Backup & Restore =====
function backupTRADE_docData() {
  try {
    var data = {};
    for (var i = 0; i < localStorage.length; i++) {
      var key = localStorage.key(i);
      data[key] = localStorage.getItem(key);
    }
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    var dateStr = new Date().toISOString().slice(0, 10);
    a.download = 'TRADE_doc_backup_' + dateStr + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch(e) {
    alert('Export failed: ' + e.message);
  }
}

function restoreTRADE_docData(file) {
  if (!file) return;
  var lang = getLang();
  var tr = I18N[lang];
  var reader = new FileReader();
  reader.onload = function(e) {
    try {
      var data = JSON.parse(e.target.result);
      if (typeof data !== 'object' || data === null) {
        alert(tr.invalidBackupFile || 'Invalid backup file format!');
        return;
      }
      var confirmMsg = tr.restoreConfirm || 'Importing backup will completely overwrite all existing data. Proceed?';
      if (confirm(confirmMsg)) {
        localStorage.clear();
        for (var key in data) {
          if (data.hasOwnProperty(key)) {
            localStorage.setItem(key, data[key]);
          }
        }
        alert(tr.restoreSuccess || 'Data restored successfully! Reloading...');
        window.location.reload();
      }
    } catch(err) {
      alert('Error parsing file: ' + err.message);
    }
  };
  reader.readAsText(file);
}


// ===== Trade OS Dashboard =====
function getDashboardStats() {
  var uid = getUserId();
  var now = new Date();
  var monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  var docCount = 0, monthDocCount = 0, templateCount = 0, monthExportCount = 0;
  for (var i = 0; i < localStorage.length; i++) {
    var key = localStorage.key(i);
    if (key.indexOf(uid + '_doc_data_') === 0) {
      docCount++;
      try { var d = JSON.parse(localStorage.getItem(key)); if (d._updatedAt && d._updatedAt >= monthStart) monthDocCount++; } catch(e) {}
    }
    if (key.indexOf(uid + '_doc_snapshots_') === 0) {
      try {
        var snaps = JSON.parse(localStorage.getItem(key));
        if (Array.isArray(snaps)) snaps.forEach(function(s) {
          // exportedAt 是 ISO 字符串；_createdAt 是毫秒。两个都认，旧的快照也能算进来
          var t = s._createdAt || Date.parse(s.exportedAt) || 0;
          if (t >= monthStart) monthExportCount++;
        });
      } catch(e) {}
    }
    if (key.indexOf('_templates_v1') !== -1) {
      // 只数用户自定义的模板：以前是数 key 的个数，于是 6 个页面各一条内置模板
      // 就被算成「已保存模板 6」，用户一个模板都没建过。
      try {
        var td = JSON.parse(localStorage.getItem(key));
        ((td && td.templates) || []).forEach(function (t) { if (t && !t.builtIn) templateCount++; });
      } catch (e) {}
    }
  }
  return { docCount: docCount, monthDocCount: monthDocCount, templateCount: templateCount, monthExportCount: monthExportCount };
}


function getDocSummary(dt, data) {
  switch(dt) {
    case 'commercial_invoice': return (data.consigneeCompany || '') + ' / ' + (data.currency || 'USD') + ' ' + (data.totalInvoiceValue || '');
    case 'packing_list': return (data.containerNo || '') + ' / ' + (data.totalPkgs || '') + ' PKGS';
    case 'bill_of_lading': return 'Vessel: ' + (data.vessel || '') + ' / POL: ' + (data.portOfLoading || '');
    default: return '';
  }
}

function getRecentDocuments(limit) {
  var uid = getUserId();
  // 标题按界面语言取：以前固定写死 titleZh，切到英文后首页最近文档仍是中文名
  var isZh = typeof getLang === 'function' ? getLang() === 'zh' : true;
  var docs = [];
  for (var i = 0; i < localStorage.length; i++) {
    var key = localStorage.key(i);
    if (key.indexOf(uid + '_doc_data_') === 0) {
      try {
        var d = JSON.parse(localStorage.getItem(key));
        var dt = key.replace(uid + '_doc_data_', '');
        var meta = DOC_META[dt];
        if (meta) docs.push({ dt: dt, page: meta.page, title: isZh ? meta.titleZh : meta.title, titleZh: meta.titleZh, titleEn: meta.title, updatedAt: d._updatedAt || 0, ref: getDocRef(dt, d), summary: getDocSummary(dt, d) });
      } catch(e) {}
    }
  }
  docs.sort(function(a, b) { return b.updatedAt - a.updatedAt; });
  return docs.slice(0, limit || 6);
}

function getTimeAgo(ts) {
  if (!ts) return '';
  var isZh = typeof getLang === 'function' ? getLang() === 'zh' : true;
  var diff = Date.now() - ts;
  var mins = Math.floor(diff / 60000);
  var hours = Math.floor(diff / 3600000);
  var days = Math.floor(diff / 86400000);
  if (isZh) {
    if (mins < 1) return '刚刚';
    if (mins < 60) return mins + ' 分钟前';
    if (hours < 24) return hours + ' 小时前';
    return days + ' 天前';
  }
  if (mins < 1) return 'just now';
  if (mins < 60) return mins + ' min ago';
  if (hours < 24) return hours + 'h ago';
  return days + 'd ago';
}

// ===== Trade OS Print =====
function printDoc(dt) {
  if (typeof renderPreview === 'function') renderPreview();
  var tabPreview = document.getElementById('tab-preview');
  if (tabPreview) tabPreview.click();
  setTimeout(function() {
    var oldTitle = document.title;
    document.title = (DOC_META[dt] && DOC_META[dt].titleZh) || 'Document';
    window.print();
    document.title = oldTitle;
  }, 200);
}

// ===== Trade OS Sidebar & Template =====
function renderSidebar(sections, sectionLabels) {
  var h = '<aside class="sidebar">';
  if (sections && sections.length) {
    h += '<div class="sb-section"><div class="sb-title">// SECTIONS</div>';
    sections.forEach(function(s) {
      var label = (sectionLabels && sectionLabels[s] && sectionLabels[s].zh) ? sectionLabels[s].zh : s;
      h += '<div class="sb-item" onclick="scrollToSection(' + "'" + s + "'" + ')"><span class="sb-dot"></span>' + (label || s) + '</div>';
    });
    h += '</div>';
  }
  h += '<div class="sb-section"><div class="sb-title">// TOOLS</div>';
  h += '<a href="commercial-invoice.html" class="sb-item"><span class="sb-dot"></span>Invoice</a>';
  h += '<a href="packing-list.html" class="sb-item"><span class="sb-dot"></span>Packing List</a>';
  h += '<a href="bill-of-lading.html" class="sb-item"><span class="sb-dot"></span>B/L</a>';
  h += '</div></aside>';
  return h;
}

function renderTmplPanel() {
  return '<aside class="tmpl-panel"><div class="tp-card"><div class="tp-title">// TEMPLATE</div>'
    + '<select><option>Complete (default)</option></select>'
    + '<button class="tp-btn primary" onclick="renderTmplModal()">+ New</button>'
    + '<button class="tp-btn" onclick="renderTmplModal()">Config</button>'
    + '</div><div class="tp-card"><div class="tp-title">// PREVIEW LANG</div>'
    + '<select><option>Chinese Preview</option><option>English Preview</option></select>'
    + '</div></aside>';
}

function scrollToSection(sectionId) {
  var el = document.getElementById('section-' + sectionId);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function injectThreeColumnLayout(dt, sections, sectionLabels) {
  var docContent = document.querySelector('.doc-page-content');
  if (!docContent) return;
  if (docContent.querySelector('.sidebar')) return;
  var mainContent = document.createElement('div');
  mainContent.className = 'main-content';
  while (docContent.firstChild) mainContent.appendChild(docContent.firstChild);
  var sidebar = document.createElement('div');
  sidebar.innerHTML = renderSidebar(sections, sectionLabels);
  docContent.appendChild(sidebar.firstElementChild);
  docContent.appendChild(mainContent);
  var panel = document.createElement('div');
  panel.innerHTML = renderTmplPanel();
  docContent.appendChild(panel.firstElementChild);
}

// ===== Trade OS AI =====
var AI_ROUTES = {
  'invoice': 'commercial-invoice.html', 'packing list': 'packing-list.html',
  'bill of lading': 'bill-of-lading.html', 'contract': 'trade-contract.html',
  'quotation': 'commercial-quotation.html', 'origin': 'certificate-of-origin.html',
  'insurance': 'insurance-policy.html', 'customs': 'customs-declaration.html',
  'fumigation': 'fumigation-certificate.html', 'beneficiary': 'beneficiary-certificate.html',
  'proforma': 'proforma-invoice.html', 'shipping mark': 'shipping-mark.html',
  'currency': 'currency-converter.html', 'cost estimation': 'cost-estimation.html',
  'inspection': 'inspection-certificate.html', 'letter of instruction': 'shipper-letter-instruction.html',
  '\u53d1\u7968': 'commercial-invoice.html', '\u5546\u4e1a\u53d1\u7968': 'commercial-invoice.html', 
  '\u88c5\u7bb1\u5355': 'packing-list.html', '\u63d0\u5355': 'bill-of-lading.html',
  '\u5408\u540c': 'trade-contract.html', '\u62a5\u4ef7': 'commercial-quotation.html',
  '\u539f\u4ea7\u5730': 'certificate-of-origin.html', '\u4fdd\u9669': 'insurance-policy.html',
  '\u62a5\u5173': 'customs-declaration.html', '\u718f\u84b8': 'fumigation-certificate.html',
  '\u6210\u672c': 'cost-estimation.html', '\u68c0\u9a8c': 'inspection-certificate.html',
  '\u53d7\u76ca\u4eba': 'beneficiary-certificate.html', '\u5f62\u5f0f\u53d1\u7968': 'proforma-invoice.html',
  '\u4ed8\u6b3e': 'payment-calculator.html', '\u6c47\u7387': 'currency-converter.html',
  '\u5542\u5934': 'shipping-mark.html', '\u7f16\u53f7': 'invoice-number.html'
};

function matchKeywordRoute(input) {
  if (!input) return null;
  var q = input.toLowerCase().trim();
  for (var key in AI_ROUTES) {
    if (q.indexOf(key.toLowerCase()) !== -1) return AI_ROUTES[key];
  }
  return null;
}

// ===== AI 指令生成（本地规则版 · 2026-11 修雷）=====
// 背景：handleAiCommand() 在配置了 ai_config.apiKey 时会调 handleAiGenerate()，
// 但这个函数在 main 分支从来没有被定义过 —— 用户只要配了 key 再按回车就抛
// TypeError，首页直接崩。
//
// 真正的模型调用需要后端代管 key：纯静态站把 key 放进 localStorage 等于明文，
// 所以这里**不发任何网络请求**，用本地规则把中英文指令解析成字段，写进各页
// 已有的 ai_prefill_<dt> 机制。断网可用，也不违反「纯本地、不上传」的承诺；
// 代价是只认结构化的描述，认不出的部分会明说没认出来，绝不编造。
function aiRouteToDt(route) {
  for (var dt in DOC_META) {
    if (DOC_META[dt] && DOC_META[dt].page === route) return dt;
  }
  return null;
}

var AI_CURRENCY_ALIAS = {
  '美元': 'USD', 'usd': 'USD', '$': 'USD',
  '人民币': 'CNY', 'rmb': 'CNY', 'cny': 'CNY', '元': 'CNY', '¥': 'CNY',
  '欧元': 'EUR', 'eur': 'EUR', '英镑': 'GBP', 'gbp': 'GBP',
  '日元': 'JPY', 'jpy': 'JPY', '港币': 'HKD', 'hkd': 'HKD'
};

// 从一句自然语言里抠出订单字段。返回 { draft, picked }，picked 用来告诉用户"我认出了什么"。
function aiParseOrderDraft(text) {
  var t = String(text || '');
  var draft = { no: '', buyerCompany: '', currency: '', portOfLoading: '', portOfDischarge: '', date: '', items: [] };
  var picked = [];
  function grab(re) { var m = t.match(re); return m && m[1] ? String(m[1]).trim() : ''; }
  function num(s) { return s ? s.replace(/,/g, '') : ''; }

  // 单号：PO-2026-001 / P.O. No. 8899 / 订单号: ABC123
  // 注意 PO-2026-001 的 "-" 紧跟在 PO 后面，不能当作分隔符吃掉，否则单号会丢前缀
  var noM = t.match(/(?:订单号|单号)\s*[:：#]?\s*([A-Za-z0-9\-_\/]{1,24})|(P\.?\s?O\.?\s*(?:No\.?)?\s*[:：#]?\s*[-–—]?\s*[A-Za-z0-9][A-Za-z0-9\-_\/]{0,20})/i);
  var no = noM ? String(noM[1] || noM[2] || '').replace(/\s+/g, '').replace(/[:：#]/g, '') : '';
  if (no) { draft.no = no; picked.push({ zh: '单号', en: 'No.', v: no }); }

  // 买方：买方/客户/买家/收货人/buyer/consignee 后面的那一段。
  // 难点是自然语言里后面常常还跟着“1000件 单价3.5”，所以先按关键词截断、再按数字截断。
  var buyer = grab(/(?:买方|客户|买家|收货人|buyer|consignee)\s*[:：]?\s*([^,，。;；\n]{2,40})/i);
  if (buyer) {
    buyer = buyer
      .replace(/\s*(?:单价|数量|金额|币种|合同号|开|做|生成|一份|一张|商业发票|形式发票|装箱单|提单|合同|报价单).*$/, '')
      .replace(/\s+\d[\d,.]*.*$/, '')
      .replace(/\d+\s*(?:件|个|套|箱|台|pcs|units?|cartons?).*$/i, '')
      .trim();
    if (buyer) { draft.buyerCompany = buyer; picked.push({ zh: '买方', en: 'Buyer', v: buyer }); }
  }

  // 品名：品名/商品/货物/product/goods/item 后面一段
  var desc = grab(/(?:品名|商品|货物|product|goods|item)\s*[:：]?\s*([^,，。;；\n]{2,40})/i);
  if (desc) desc = desc.replace(/\s*(?:开|做|生成|一份|一张).*$/, '').trim();

  // 数量：1000件 / 200 箱 / 500 pcs / 数量: 1200
  var qty = num(grab(/(?:数量\s*[:：]?\s*)?(\d[\d,]*(?:\.\d+)?)\s*(?:件|个|套|箱|台|pcs|units?|cartons?)/i));
  if (!qty) qty = num(grab(/数量\s*[:：]\s*(\d[\d,]*(?:\.\d+)?)/));

  // 单价：单价 3.5 / @3.5 / price: 3.5 / 3.5 美元每件
  var price = num(grab(/(?:单价|unit\s*price|price|@)\s*[:：]?\s*(?:USD|CNY|RMB|EUR|\$|¥|￥)?\s*(\d[\d,]*(?:\.\d+)?)/i));
  if (!price) price = num(grab(/(\d[\d,]*(?:\.\d+)?)\s*(?:美元|元|USD|CNY|EUR)\s*(?:\/|每)?\s*(?:件|个|pcs|pc)/i));

  // 币种
  var curRaw = grab(/(USD|CNY|RMB|EUR|GBP|JPY|HKD|美元|人民币|欧元|英镑|日元|港币)/i);
  if (curRaw) {
    var cur = AI_CURRENCY_ALIAS[curRaw.toLowerCase()] || AI_CURRENCY_ALIAS[curRaw] || '';
    if (cur) { draft.currency = cur; picked.push({ zh: '币种', en: 'Currency', v: cur }); }
  }

  // 日期：2026-11-30 / 2026/11/30
  var date = grab(/(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);
  var dm = t.match(/(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);
  if (dm) {
    var pad = function (x) { return String(x).length < 2 ? '0' + x : String(x); };
    draft.date = dm[1] + '-' + pad(dm[2]) + '-' + pad(dm[3]);
    picked.push({ zh: '日期', en: 'Date', v: draft.date });
  }

  // 港口（只认中文关键词，英文 from/to 太容易误伤）
  var pol = grab(/(?:起运港|装运港)\s*[:：]?\s*([A-Za-z\u4e00-\u9fa5]{2,15})/);
  if (pol) { draft.portOfLoading = pol; picked.push({ zh: '装运港', en: 'POL', v: pol }); }
  var pod = grab(/(?:目的港|卸货港)\s*[:：]?\s*([A-Za-z\u4e00-\u9fa5]{2,15})/);
  if (pod) { draft.portOfDischarge = pod; picked.push({ zh: '目的港', en: 'POD', v: pod }); }

  // 明细：任意一项有值就建一行
  if (desc || qty || price) {
    var item = { description: desc || '', qty: qty || '', unitPrice: price || '' };
    draft.items.push(item);
    if (desc) picked.push({ zh: '品名', en: 'Item', v: desc });
    if (qty) picked.push({ zh: '数量', en: 'Qty', v: qty });
    if (price) picked.push({ zh: '单价', en: 'Unit price', v: price });
  }
  // hasCore：除币种外有没有实质内容。只写了“商业发票 美元”不该触发生成流程。
  var hasCore = !!(draft.no || draft.buyerCompany || draft.date ||
    draft.portOfLoading || draft.portOfDischarge || draft.items.length);
  return { draft: draft, picked: picked, hasCore: hasCore };
}

function handleAiGenerate(input) {
  try {
    var text = String(input || '').trim();
    var isZh = getLang() === 'zh';
    if (!text) { showAiHint(isZh ? '说说要开什么单据' : 'Tell me which document to create'); return; }

    var route = matchKeywordRoute(text);
    var parsed = aiParseOrderDraft(text);

    if (!route) {
      showAiHint(isZh
        ? '没看出要开哪种单据，试试「商业发票 PO-1 1000件 3.5美元」'
        : 'Could not tell which document — try "invoice PO-1 1000 pcs 3.5 USD"');
      return;
    }
    var dt = aiRouteToDt(route);
    if (!dt) { window.location.href = route; return; }

    // 复用订单那套字段映射，避免在这里再维护一份"各单据字段叫什么"
    var fields = {};
    if (typeof buildOrderPrefill === 'function' && typeof ORDER_FIELD_MAP !== 'undefined' && ORDER_FIELD_MAP[dt]) {
      var p = buildOrderPrefill(parsed.draft, dt);
      if (p) {
        fields = p.fields || {};
        if (p.items && p.items.length) {
          // 预填的明细行没经过页面的 _xxItem()，合计得在这里算一次，
          // 否则 CI 的 totalValue 是空的，预览和导出的合计会是 0
          p.items.forEach(function (it) {
            if (typeof autoCalcItem === 'function') autoCalcItem(dt, it);
          });
          fields.items = p.items;
        }
      }
    } else {
      if (parsed.draft.no) fields.poNo = parsed.draft.no;
      if (parsed.draft.currency) fields.currency = parsed.draft.currency;
    }

    if (!parsed.picked.length) {
      // 什么都没认出来：照样把人送到页面，但明确说不联网、没生成字段
      showAiHint(isZh ? '已打开页面；这一版不联网，没从指令里解析出字段' : 'Opened the page — no fields parsed (offline parser)');
      window.location.href = route;
      return;
    }

    var list = parsed.picked.map(function (x) {
      return '<b>' + esc(isZh ? x.zh : x.en) + '</b> ' + esc(x.v);
    }).join(' · ');
    var suggestion = (isZh ? '本地解析结果（未联网）：' : 'Parsed locally (no network): ') + list
      + '<br>' + (isZh ? '请核对后保存；认错的地方直接改，改完以表单为准。' : 'Please review before saving.');

    try {
      localStorage.setItem(userKey('ai_prefill_' + dt), JSON.stringify({
        fields: fields,
        suggestion: suggestion,
        orderId: '',
        createdAt: Date.now()
      }));
    } catch (e) {
      console.warn('[TRADE_doc] AI 预填写入失败:', e && e.message);
    }
    window.location.href = route;
  } catch (e) {
    // 任何意外都不该让首页崩：退回到"只导航"，并说明原因
    console.warn('[TRADE_doc] handleAiGenerate 失败:', e && e.message);
    var r = matchKeywordRoute(input);
    if (r) window.location.href = r;
    else showAiHint(getLang() === 'zh' ? '解析失败，请手动选择单据' : 'Parse failed — pick a document manually');
  }
}

function handleAiCommand(input) {
  if (!input || !String(input).trim()) return;
  var text = String(input).trim();
  var route = matchKeywordRoute(text);
  var parsed = aiParseOrderDraft(text);

  // 先看是不是"带数据的描述"：是就一律走本地解析（配了 key 也不联网）。
  // 只命中单据名（单独一个 invoice）就只导航，不白跑一次解析。
  if (route && parsed.hasCore) { handleAiGenerate(text); return; }
  if (getAiConfig().apiKey) { handleAiGenerate(text); return; }
  if (route) { window.location.href = route; return; }
  showAiHint('Try: invoice / packing list / bill of lading / contract');
}

function showAiHint(msg) {
  var hint = document.getElementById('ai-hint');
  if (hint) { hint.textContent = msg; hint.style.color = '#dc2626'; setTimeout(function() { hint.textContent = 'Go'; hint.style.color = ''; }, 3000); }
}

function getAiConfig() {
  try { return JSON.parse(localStorage.getItem('ai_config') || '{}'); } catch(e) { return {}; }
}

function loadAiPrefill(dt) {
  try { var raw = localStorage.getItem(getUserId() + '_ai_prefill_' + dt); return raw ? JSON.parse(raw) : null; } catch(e) { return null; }
}

function mergeAiFields(defaults, fields) {
  if (!fields) return defaults;
  var result = JSON.parse(JSON.stringify(defaults));
  for (var key in fields) {
    if (fields[key] !== '' && fields[key] !== null && fields[key] !== undefined) {
      if (key === 'items' && Array.isArray(fields[key]) && fields[key].length > 0) {
        result.items = JSON.parse(JSON.stringify(fields[key]));
      } else { result[key] = fields[key]; }
    }
  }
  return result;
}

function showAiSuggestion(msg) {
  if (!msg) return;
  // 页面 init() 里调这个函数时 renderAll() 还没跑，立刻插入会被 renderForm()
  // 的 innerHTML 直接冲掉（19 页都是这个顺序，所以以前这条提示从来没显示过）。
  // 推迟到下一轮事件循环，插在渲染之后，19 个页面一行都不用改。
  setTimeout(function () {
    var container = document.getElementById('form-container') || document.body;
    var div = document.createElement('div');
    div.className = 'ai-suggestion';
    div.setAttribute('role', 'status');
    div.style.cssText = 'background:#fffbeb;border:1px solid #fef3c7;border-radius:6px;padding:10px 14px;margin-bottom:12px;font-size:0.82rem;color:#92400e;display:flex;align-items:center;gap:8px';
    div.innerHTML = msg;
    container.insertBefore(div, container.firstChild);
    setTimeout(function() {
      div.style.opacity = '0';
      div.style.transition = 'opacity 0.5s';
      setTimeout(function() { if (div.parentNode) div.parentNode.removeChild(div); }, 500);
    }, 8000);
  }, 0);
}

function toggleTheme() {
  var current = localStorage.getItem('app_theme');
  localStorage.setItem('app_theme', current === 'dark' ? 'light' : 'dark');
  location.reload();
}

function toggleLang() {
  var l = localStorage.getItem('app_lang');
  localStorage.setItem('app_lang', l === 'en' ? 'zh' : 'en');
  location.reload();
}
