// 报关单字段描述（阶段 C3 · 第 9 页）
//
// 同样没有模板系统。差异点：
//   - 明细 10 列，数量/单价是真 number 输入（单价带 step 0.01），总价是文本
//   - 合计（总数量 / 总价值）在明细卡片**内**
(function () {
  if (!window.DOC_ENGINE) { console.warn('[TRADE_doc] doc-engine.js 未加载，schema 被忽略'); return; }

  DOC_ENGINE.register('customs_declaration', {
    logo: false,

    sections: [
      {
        key: 'declarant',
        titleZh: '申报人信息', titleEn: 'Declarant Info',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        marginTop: false, alwaysShow: true,
        fields: [
          { key: 'declarant.declarantName', field: 'declarantName', zh: '名称', en: 'Name' },
          { key: 'declarant.declarantCode', field: 'declarantCode', zh: '申报代码', en: 'Declarant Code' },
          { key: 'declarant.declarantPhone', field: 'declarantPhone', zh: '电话', en: 'Phone' }
        ]
      },
      {
        key: 'parties',
        titleZh: '买卖双方', titleEn: 'Shipper & Consignee',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        marginTop: false, alwaysShow: true,
        fields: [
          { key: 'parties.shipperName', field: 'shipperName', zh: '发货人', en: 'Shipper' },
          { key: 'parties.consigneeName', field: 'consigneeName', zh: '收货人', en: 'Consignee' },
          { key: 'parties.tradeMode', field: 'tradeMode', zh: '贸易方式', en: 'Trade Mode' },
          { key: 'parties.customsPort', field: 'customsPort', zh: '海关口岸', en: 'Customs Port' }
        ]
      },
      {
        key: 'transport',
        titleZh: '运输与合同', titleEn: 'Transport & Contract',
        grid: 'repeat(auto-fit, minmax(180px, 1fr))',
        marginTop: false, alwaysShow: true,
        fields: [
          { key: 'transport.contractNo', field: 'contractNo', zh: '合同号', en: 'Contract No.' },
          { key: 'transport.invoiceNo', field: 'invoiceNo', zh: '发票号', en: 'Invoice No.' },
          { key: 'transport.blNo', field: 'blNo', zh: '提单号', en: 'B/L No.' },
          { key: 'transport.dateOfDeclaration', field: 'dateOfDeclaration', zh: '申报日期', en: 'Date of Declaration', type: 'date' },
          { key: 'transport.dateOfExport', field: 'dateOfExport', zh: '出口日期', en: 'Date of Export', type: 'date' },
          { key: 'transport.transportMode', field: 'transportMode', zh: '运输方式', en: 'Transport Mode' },
          { key: 'transport.vessel', field: 'vessel', zh: '船名', en: 'Vessel' },
          { key: 'transport.currency', field: 'currency', zh: '货币', en: 'Currency' },
          { key: 'transport.paymentTerms', field: 'paymentTerms', zh: '付款条款', en: 'Payment Terms' }
        ]
      }
    ],

    items: {
      titleZh: '商品明细', titleEn: 'Goods Details',
      hintZh: '逐项添加商品。', hintEn: 'Add items.',
      marginTop: false,
      subLabel: false,
      textareaRows: 2,
      ignoreVisibility: true,
      totalsInside: true,
      cols: [
        { key: 'items.itemNo', field: 'itemNo', label: 'No.', labelCn: '项号' },
        { key: 'items.hsCode', field: 'hsCode', label: 'HS Code', labelCn: 'HS编码' },
        { key: 'items.description', field: 'description', label: 'DESCRIPTION', labelCn: '描述', type: 'textarea' },
        { key: 'items.specification', field: 'specification', label: 'Specification', labelCn: '规格' },
        { key: 'items.quantity', field: 'quantity', label: 'QTY', labelCn: '数量', type: 'number', align: 'center' },
        { key: 'items.unitOfMeasure', field: 'unitOfMeasure', label: 'UNIT', labelCn: '单位', align: 'center' },
        { key: 'items.unitPrice', field: 'unitPrice', label: 'Unit Price', labelCn: '单价', type: 'number', align: 'right', step: '0.01' },
        { key: 'items.totalAmount', field: 'totalAmount', label: 'Total', labelCn: '总价', align: 'right' },
        { key: 'items.originCountry', field: 'originCountry', label: 'Origin', labelCn: '原产国' },
        { key: 'items.destinationCountry', field: 'destinationCountry', label: 'Dest.', labelCn: '目的国' }
      ]
    },

    declaration: {
      titleZh: '声明与签署', titleEn: 'Declaration & Signature',
      marginTop: false,
      alwaysShow: true,
      textareas: [
        { key: 'declaration.text', field: 'declaration', zh: '声明内容', en: 'Declaration', rows: 2 }
      ],
      grid: 'repeat(auto-fit, minmax(200px, 1fr))',
      fields: [
        { key: 'declaration.declarantSignature', field: 'declarantSignature', zh: '申报人签名', en: 'Declarant Signature' },
        { key: 'declaration.signatureDate', field: 'signatureDate', zh: '日期', en: 'Date', type: 'date' }
      ]
    }
  });
})();
