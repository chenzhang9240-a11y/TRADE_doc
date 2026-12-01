// 销售合同字段描述（阶段 C3 · 第 6 页）
//
// 与前五页的差异：
//   - 字段用 isFldR(必填) ? … : else if(isFld) … 两个分支写同一段 markup（历史遗留，
//     实际等价于 isFld），这里按 isFld 表达，行为不变
//   - 装运条款：4 个字段 + 1 个整宽文本域（分批与转船条款）
//   - 商业条款：2 个单行输入 + 2 个整宽文本域（不可抗力、仲裁）
//   - 签署是**两列带 h4 小标题**的块（卖方签署 / 买方签署）→ declaration.signatureBlocks
(function () {
  if (!window.DOC_ENGINE) { console.warn('[TRADE_doc] doc-engine.js 未加载，schema 被忽略'); return; }

  DOC_ENGINE.register('trade_contract', {
    logo: false,

    sections: [
      {
        key: 'seller',
        titleZh: '卖方信息', titleEn: 'Seller Info',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        marginTop: false,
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
      },
      {
        key: 'contract',
        titleZh: '合同信息', titleEn: 'Contract Info',
        grid: 'repeat(auto-fit, minmax(180px, 1fr))',
        fields: [
          { key: 'contract.contractNo', field: 'contractNo', zh: '合同号', en: 'Contract No.' },
          { key: 'contract.dateOfSigning', field: 'dateOfSigning', zh: '签署日期', en: 'Date of Signing', type: 'date' },
          { key: 'contract.placeOfSigning', field: 'placeOfSigning', zh: '签署地', en: 'Place of Signing' },
          { key: 'contract.currency', field: 'currency', zh: '货币', en: 'Currency' },
          { key: 'contract.paymentTerms', field: 'paymentTerms', zh: '付款条款', en: 'Payment Terms' },
          { key: 'contract.deliveryTerms', field: 'deliveryTerms', zh: '交货条款', en: 'Delivery Terms' },
          { key: 'contract.shipmentDate', field: 'shipmentDate', zh: '装船日期', en: 'Shipment Date', type: 'date' }
        ]
      },
      {
        key: 'shipping',
        titleZh: '装运条款', titleEn: 'Shipping Terms',
        grid: 'repeat(auto-fit, minmax(180px, 1fr))',
        fields: [
          { key: 'shipping.packagingType', field: 'packagingType', zh: '包装种类', en: 'Packaging Type' },
          { key: 'shipping.shipmentTime', field: 'shipmentTime', zh: '装运时间', en: 'Time of Shipment' },
          { key: 'shipping.portOfLoading', field: 'portOfLoading', zh: '装货港', en: 'Port of Loading' },
          { key: 'shipping.portOfDischarge', field: 'portOfDischarge', zh: '卸货港', en: 'Port of Discharge' },
          // 注意：这一条在页面上是**单行 input**（不是 textarea），整宽显示
          { key: 'shipping.partialTransshipment', field: 'partialTransshipment', zh: '分批与转船条款', en: 'Partial Shipment & Transshipment', full: true }
        ]
      }
    ],

    items: {
      titleZh: '商品明细', titleEn: 'Goods Details',
      hintZh: '逐项添加商品。', hintEn: 'Add items.',
      marginTop: false,
      subLabel: false,
      textareaRows: 2,
      totalsInside: true,
      indexWidth: '36px',
      actionWidth: '36px',
      cols: [
        { key: 'items.itemNo', field: 'itemNo', label: 'Item No.', labelCn: '项号', width: '8%' },
        { key: 'items.description', field: 'description', label: 'DESCRIPTION', labelCn: '描述', type: 'textarea', width: '22%' },
        { key: 'items.specification', field: 'specification', label: 'Specification', labelCn: '规格', width: '10%' },
        { key: 'items.qty', field: 'qty', label: 'QTY', labelCn: '数量', type: 'number', align: 'center', step: '0.01', width: '7%' },
        { key: 'items.unitOfMeasure', field: 'unitOfMeasure', label: 'UNIT', labelCn: '单位', width: '7%' },
        { key: 'items.unitPrice', field: 'unitPrice', label: 'Unit Price', labelCn: '单价', type: 'number', align: 'center', step: '0.01', width: '9%' },
        { key: 'items.totalAmount', field: 'totalAmount', label: 'Total Amount', labelCn: '金额', type: 'number', align: 'right', step: '0.01', readonly: true, noChange: true, width: '9%' }
      ]
    },

    declaration: {
      titleZh: '违约条款与签署', titleEn: 'Penalty & Signatures',
      textareas: [
        { key: 'penalty.clause', field: 'penaltyClause', zh: '违约条款', en: 'Penalty Clause', rows: 2 }
      ],
      fields: [],
      signatureBlocks: [
        {
          titleZh: '卖方签署', titleEn: 'Seller Signature',
          fields: [
            { key: 'sig.sellerName', field: 'sellerSignatureName', zh: '签名人', en: 'Signatory' },
            { key: 'sig.sellerTitle', field: 'sellerSignatureTitle', zh: '职务', en: 'Title' },
            { key: 'sig.sellerDate', field: 'sellerSignatureDate', zh: '日期', en: 'Date', type: 'date' }
          ]
        },
        {
          titleZh: '买方签署', titleEn: 'Buyer Signature',
          fields: [
            { key: 'sig.buyerName', field: 'buyerSignatureName', zh: '签名人', en: 'Signatory' },
            { key: 'sig.buyerTitle', field: 'buyerSignatureTitle', zh: '职务', en: 'Title' },
            { key: 'sig.buyerDate', field: 'buyerSignatureDate', zh: '日期', en: 'Date', type: 'date' }
          ]
        }
      ]
    }
  });

  // 商业条款区（2 输入 + 2 文本域）：排在明细之后、签署之前
  var tc = DOC_ENGINE._schemas['trade_contract'];
  tc.afterItems = [
    {
      key: 'terms',
      titleZh: '商业条款', titleEn: 'Commercial Terms',
      grid: 'repeat(auto-fit, minmax(180px, 1fr))',
      fields: [
        { key: 'terms.insuranceTerms', field: 'insuranceTerms', zh: '保险条款', en: 'Insurance Terms' },
        { key: 'terms.inspectionTerms', field: 'inspectionTerms', zh: '检验条款', en: 'Inspection Terms' }
      ],
      textareas: [
        { key: 'terms.forceMajeure', field: 'forceMajeure', zh: '不可抗力', en: 'Force Majeure', rows: 2 },
        { key: 'terms.arbitrationTerms', field: 'arbitrationTerms', zh: '仲裁条款', en: 'Arbitration Terms', rows: 2 }
      ]
    }
  ];
})();
