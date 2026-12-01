// 形式发票字段描述（阶段 C3 试点第三页）
//
// 和前两页的差异：
//   - Logo 区是页面自己的一套 markup（内联样式、按钮文案取 I18N），交给 ctx.logoBlock()
//   - 卖方/买方/发票信息三块**不受模板可见性控制**（原页面就是无条件渲染的），用 alwaysShow
//   - 明细 8 列且**不按模板过滤**（原页面硬编码），用 items.ignoreVisibility
//   - 金额列是 readonly
//   - 合计在明细卡片内；声明/签名不受模板控制（alwaysShow）
(function () {
  if (!window.DOC_ENGINE) { console.warn('[TRADE_doc] doc-engine.js 未加载，schema 被忽略'); return; }

  DOC_ENGINE.register('proforma_invoice', {
    logo: false,   // Logo 由页面的 logoBlock 出（markup 和前两页完全不同）

    sections: [
      {
        key: 'seller',
        titleZh: '卖方信息', titleEn: 'Seller Info',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        marginTop: false,
        alwaysShow: true,
        fields: [
          { key: 'seller.sellerName', field: 'sellerName', zh: '姓名', en: 'Name' },
          { key: 'seller.sellerAddress', field: 'sellerAddress', zh: '地址', en: 'Address' },
          { key: 'seller.sellerPhone', field: 'sellerPhone', zh: '电话', en: 'Phone' },
          { key: 'seller.sellerTaxId', field: 'sellerTaxId', zh: '税号', en: 'Tax ID' }
        ]
      },
      {
        key: 'buyer',
        titleZh: '买方信息', titleEn: 'Buyer Info',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        marginTop: false,
        alwaysShow: true,
        fields: [
          { key: 'buyer.buyerName', field: 'buyerName', zh: '姓名', en: 'Name' },
          { key: 'buyer.buyerCompany', field: 'buyerCompany', zh: '公司', en: 'Company' },
          { key: 'buyer.buyerAddress', field: 'buyerAddress', zh: '地址', en: 'Address' },
          { key: 'buyer.buyerPhone', field: 'buyerPhone', zh: '电话', en: 'Phone' },
          { key: 'buyer.buyerTaxId', field: 'buyerTaxId', zh: '税号', en: 'Tax ID' }
        ]
      },
      {
        key: 'invoice',
        titleZh: '发票信息', titleEn: 'Invoice Info',
        grid: 'repeat(auto-fit, minmax(180px, 1fr))',
        marginTop: false,
        alwaysShow: true,
        fields: [
          { key: 'invoice.proformaInvoiceNo', field: 'proformaInvoiceNo', zh: '形式发票号', en: 'Proforma Invoice No.' },
          { key: 'invoice.poNo', field: 'poNo', zh: '订单号', en: 'PO No.' },
          { key: 'invoice.dateOfIssue', field: 'dateOfIssue', zh: '开证日期', en: 'Date of Issue', type: 'date' },
          { key: 'invoice.validityPeriod', field: 'validityPeriod', zh: '有效期', en: 'Validity Period' },
          { key: 'invoice.lCNo', field: 'lCNo', zh: '信用证号', en: 'L/C No.' },
          { key: 'invoice.waybillNo', field: 'waybillNo', zh: '运单号', en: 'Waybill No.' },
          { key: 'invoice.currency', field: 'currency', zh: '货币', en: 'Currency' },
          { key: 'invoice.paymentTerms', field: 'paymentTerms', zh: '付款条款', en: 'Payment Terms' },
          { key: 'invoice.countryOfExport', field: 'countryOfExport', zh: '出口国', en: 'Country of Export' },
          { key: 'invoice.destinationCountry', field: 'destinationCountry', zh: '目的国', en: 'Destination Country' }
        ]
      }
    ],

    items: {
      titleZh: '货品明细', titleEn: 'Goods Details',
      hintZh: '逐项添加货品。', hintEn: 'Add items.',
      marginTop: false,
      subLabel: false,
      textareaRows: 2,
      ignoreVisibility: true,   // 原页面明细列是硬编码的，不走模板过滤
      totalsInside: true,
      cols: [
        { key: 'items.itemNo', field: 'itemNo', label: 'Item No.', labelCn: '项号', type: 'text' },
        { key: 'items.marks', field: 'marks', label: 'MARKS', labelCn: '唛头', type: 'text' },
        { key: 'items.description', field: 'description', label: 'DESCRIPTION', labelCn: '描述', type: 'textarea' },
        { key: 'items.hsCode', field: 'hsCode', label: 'HS Code', labelCn: 'HS编码', type: 'text' },
        { key: 'items.qty', field: 'qty', label: 'QTY', labelCn: '数量', type: 'number', align: 'center' },
        { key: 'items.unitOfMeasure', field: 'unitOfMeasure', label: 'UNIT', labelCn: '单位', type: 'text', align: 'center' },
        { key: 'items.unitPrice', field: 'unitPrice', label: 'Unit Price', labelCn: '单价', type: 'number', align: 'right', step: '0.01' },
        { key: 'items.totalAmount', field: 'totalAmount', label: 'Total Amount', labelCn: '金额', type: 'number', align: 'right', step: '0.01', readonly: true, noChange: true }
      ]
    },

    declaration: {
      titleZh: '声明与签名', titleEn: 'Declaration & Signature',
      marginTop: false,
      alwaysShow: true,
      textareas: [
        { key: 'declaration.declaration', field: 'declaration', zh: '声明内容', en: 'Declaration', rows: 3 }
      ],
      grid: 'repeat(auto-fit, minmax(180px, 1fr))',
      fields: [
        { key: 'declaration.signatureName', field: 'signatureName', zh: '签名人', en: 'Signatory' },
        { key: 'declaration.signatureTitle', field: 'signatureTitle', zh: '职务', en: 'Title' },
        { key: 'declaration.signatureDate', field: 'signatureDate', zh: '签名日期', en: 'Date', type: 'date' }
      ]
    }
  });
})();
