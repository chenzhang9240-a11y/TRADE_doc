// 受益人证明字段描述（阶段 C3 · 第 10 页）
// 无模板系统、无明细表、无合计；声明区 = 一段文本 + 两个签名字段。
(function () {
  if (!window.DOC_ENGINE) { console.warn('[TRADE_doc] doc-engine.js 未加载，schema 被忽略'); return; }

  DOC_ENGINE.register('beneficiary_certificate', {
    logo: false,
    sections: [
      {
        key: 'beneficiary', titleZh: '受益人', titleEn: 'Beneficiary',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))', marginTop: false, alwaysShow: true,
        fields: [
          { key: 'beneficiary.beneficiaryName', field: 'beneficiaryName', zh: '名称', en: 'Name' },
          { key: 'beneficiary.beneficiaryAddress', field: 'beneficiaryAddress', zh: '地址', en: 'Address' }
        ]
      },
      {
        key: 'consignee', titleZh: '收货人', titleEn: 'Consignee',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))', marginTop: false, alwaysShow: true,
        fields: [
          { key: 'consignee.consigneeName', field: 'consigneeName', zh: '名称', en: 'Name' },
          { key: 'consignee.consigneeAddress', field: 'consigneeAddress', zh: '地址', en: 'Address' }
        ]
      },
      {
        key: 'lc', titleZh: '信用证信息', titleEn: 'L/C Details',
        grid: 'repeat(auto-fit, minmax(180px, 1fr))', marginTop: false, alwaysShow: true,
        fields: [
          { key: 'lc.lcNo', field: 'lcNo', zh: '信用证号', en: 'L/C No.' },
          { key: 'lc.invoiceNo', field: 'invoiceNo', zh: '发票号', en: 'Invoice No.' },
          { key: 'lc.contractNo', field: 'contractNo', zh: '合同号', en: 'Contract No.' },
          { key: 'lc.dateOfIssue', field: 'dateOfIssue', zh: '签发日期', en: 'Date of Issue', type: 'date' },
          { key: 'lc.issuingBank', field: 'issuingBank', zh: '开证行', en: 'Issuing Bank' },
          { key: 'lc.certificateType', field: 'certificateType', zh: '证书类型', en: 'Certificate Type' }
        ]
      },
      {
        key: 'transport', titleZh: '运输与商品', titleEn: 'Transport & Goods',
        grid: 'repeat(auto-fit, minmax(180px, 1fr))', marginTop: false, alwaysShow: true,
        fields: [
          { key: 'transport.vessel', field: 'vessel', zh: '船名', en: 'Vessel' },
          { key: 'transport.portOfLoading', field: 'portOfLoading', zh: '装货港', en: 'Port of Loading' },
          { key: 'transport.portOfDischarge', field: 'portOfDischarge', zh: '卸货港', en: 'Port of Discharge' },
          { key: 'transport.countryOfOrigin', field: 'countryOfOrigin', zh: '原产国', en: 'Country of Origin' },
          { key: 'transport.destinationCountry', field: 'destinationCountry', zh: '目的地国家', en: 'Destination Country' },
          { key: 'transport.shipmentDate', field: 'shipmentDate', zh: '装运日期', en: 'Shipment Date', type: 'date' },
          { key: 'transport.goodsDescription', field: 'goodsDescription', zh: '货物描述', en: 'Goods Description' }
        ]
      }
    ],
    declaration: {
      titleZh: '声明与签署', titleEn: 'Declaration & Signature',
      marginTop: false, alwaysShow: true,
      textareas: [{ key: 'declaration.text', field: 'declaration', zh: '声明内容', en: 'Declaration', rows: 2 }],
      grid: 'repeat(auto-fit, minmax(200px, 1fr))',
      fields: [
        { key: 'declaration.beneficiarySignature', field: 'beneficiarySignature', zh: '受益人签名', en: 'Beneficiary Signature' },
        { key: 'declaration.signatureDate', field: 'signatureDate', zh: '签名日期', en: 'Signature Date', type: 'date' }
      ]
    }
  });
})();
