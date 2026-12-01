// 商业报价单字段描述（阶段 C3 · 第 5 页）
//
// 与前四页的差异：
//   - Logo 区受 isFld('logo.enabled') 控制，markup 又是自己一套 → ctx.logoBlock
//   - 明细列带固定百分比宽度（width:'22%'），需 items.colWidth + indexWidth/actionWidth
//   - 合计不是 totalsSummaryHtml，而是页面自绘的四宫格（小计/折扣/税/总计）→ ctx.totalsHtml
//   - 条款区：条款 + 备注两个整宽文本域，后面才是签名
(function () {
  if (!window.DOC_ENGINE) { console.warn('[TRADE_doc] doc-engine.js 未加载，schema 被忽略'); return; }

  DOC_ENGINE.register('commercial_quotation', {
    logo: false,   // 由页面的 cqLogoBlock 出（自己判断 logo.enabled）

    sections: [
      {
        key: 'quotation',
        titleZh: '报价信息', titleEn: 'Quotation Info',
        grid: 'repeat(auto-fit, minmax(180px, 1fr))',
        marginTop: false,
        fields: [
          { key: 'quotation.quotationNo', field: 'quotationNo', zh: '报价单号', en: 'Quotation No.' },
          { key: 'quotation.quotationDate', field: 'quotationDate', zh: '报价日期', en: 'Date', type: 'date' },
          { key: 'quotation.validityPeriod', field: 'validityPeriod', zh: '有效期', en: 'Validity Period' },
          { key: 'quotation.currency', field: 'currency', zh: '货币', en: 'Currency' },
          { key: 'quotation.paymentTerms', field: 'paymentTerms', zh: '付款条款', en: 'Payment Terms' },
          { key: 'quotation.deliveryTerms', field: 'deliveryTerms', zh: '交货条款', en: 'Delivery Terms' },
          { key: 'quotation.leadTime', field: 'leadTime', zh: '交货周期', en: 'Lead Time' },
          { key: 'quotation.minOrderQty', field: 'minOrderQty', zh: '最小起订量', en: 'Min Order Qty' }
        ]
      },
      {
        key: 'seller',
        titleZh: '卖方信息', titleEn: 'Seller Info',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        fields: [
          { key: 'seller.sellerCompany', field: 'sellerCompany', zh: '公司', en: 'Company' },
          { key: 'seller.sellerAddress', field: 'sellerAddress', zh: '地址', en: 'Address' },
          { key: 'seller.sellerName', field: 'sellerName', zh: '姓名', en: 'Name' },
          { key: 'seller.sellerPhone', field: 'sellerPhone', zh: '电话', en: 'Phone' },
          { key: 'seller.sellerEmail', field: 'sellerEmail', zh: '邮箱', en: 'Email' },
          { key: 'seller.sellerTaxId', field: 'sellerTaxId', zh: '税号', en: 'Tax ID' }
        ]
      },
      {
        key: 'buyer',
        titleZh: '买方信息', titleEn: 'Buyer Info',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        fields: [
          { key: 'buyer.buyerCompany', field: 'buyerCompany', zh: '公司', en: 'Company' },
          { key: 'buyer.buyerAddress', field: 'buyerAddress', zh: '地址', en: 'Address' },
          { key: 'buyer.buyerName', field: 'buyerName', zh: '姓名', en: 'Name' },
          { key: 'buyer.buyerPhone', field: 'buyerPhone', zh: '电话', en: 'Phone' },
          { key: 'buyer.buyerEmail', field: 'buyerEmail', zh: '邮箱', en: 'Email' },
          { key: 'buyer.buyerTaxId', field: 'buyerTaxId', zh: '税号', en: 'Tax ID' }
        ]
      }
    ],

    items: {
      titleZh: '报价明细', titleEn: 'Quotation Items',
      hintZh: '逐项添加报价项目。', hintEn: 'Add items.',
      marginTop: false,
      subLabel: false,
      textareaRows: 2,
      totalsInside: true,     // 合计四宫格在明细卡片内
      indexWidth: '36px',
      actionWidth: '36px',
      cols: [
        { key: 'items.itemNo', field: 'itemNo', label: 'No.', labelCn: '编号', width: '6%' },
        { key: 'items.description', field: 'description', label: 'DESCRIPTION', labelCn: '描述', type: 'textarea', width: '22%' },
        { key: 'items.specification', field: 'specification', label: 'SPEC', labelCn: '规格', width: '10%' },
        { key: 'items.quantity', field: 'quantity', label: 'QTY', labelCn: '数量', type: 'number', align: 'right', step: '0.01', width: '7%' },
        { key: 'items.unitOfMeasure', field: 'unitOfMeasure', label: 'UNIT', labelCn: '单位', width: '7%' },
        { key: 'items.unitPrice', field: 'unitPrice', label: 'UNIT PRICE', labelCn: '单价', type: 'number', align: 'right', step: '0.01', width: '9%' },
        { key: 'items.discount', field: 'discount', label: 'DISCOUNT', labelCn: '折扣', type: 'number', align: 'right', step: '0.01', width: '7%' },
        { key: 'items.taxRate', field: 'taxRate', label: 'TAX RATE(%)', labelCn: '税率(%)', type: 'number', align: 'right', step: '0.01', width: '7%' },
        { key: 'items.taxAmount', field: 'taxAmount', label: 'TAX AMT', labelCn: '税款', type: 'number', align: 'right', step: '0.01', readonly: true, width: '7%' },
        { key: 'items.lineTotal', field: 'lineTotal', label: 'LINE TOTAL', labelCn: '行合计', type: 'number', align: 'right', step: '0.01', readonly: true, width: '8%' }
      ]
    },

    declaration: {
      titleZh: '条款与签名', titleEn: 'Terms & Signature',
      marginTop: false,
      textareas: [
        { key: 'terms.text', field: 'termsAndConditions', zh: '条款条件', en: 'Terms & Conditions', rows: 3 },
        { key: 'remarks.text', field: 'remarks', zh: '备注', en: 'Remarks', rows: 2 }
      ],
      grid: 'repeat(auto-fit, minmax(180px, 1fr))',
      fields: [
        { key: 'signature.name', field: 'signatureName', zh: '签名人', en: 'Signatory' },
        { key: 'signature.title', field: 'signatureTitle', zh: '职务', en: 'Title' },
        { key: 'signature.date', field: 'signatureDate', zh: '日期', en: 'Date', type: 'date' }
      ]
    }
  });
})();
