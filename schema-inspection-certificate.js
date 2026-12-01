// 检验证明字段描述（阶段 C3 · 第 12 页）
// 唯一有明细表的一个（6 列，数量/单位居中），无合计。
(function () {
  if (!window.DOC_ENGINE) { console.warn('[TRADE_doc] doc-engine.js 未加载，schema 被忽略'); return; }

  DOC_ENGINE.register('inspection_certificate', {
    logo: false,
    sections: [
      {
        key: 'cert', titleZh: '证书信息', titleEn: 'Certificate Info',
        grid: 'repeat(auto-fit, minmax(180px, 1fr))', marginTop: false, alwaysShow: true,
        fields: [
          { key: 'cert.certificateNo', field: 'certificateNo', zh: '证书号', en: 'Certificate No.' },
          { key: 'cert.invoiceNo', field: 'invoiceNo', zh: '发票号', en: 'Invoice No.' },
          { key: 'cert.contractNo', field: 'contractNo', zh: '合同号', en: 'Contract No.' },
          { key: 'cert.dateOfInspection', field: 'dateOfInspection', zh: '检验日期', en: 'Date of Inspection', type: 'date' },
          { key: 'cert.dateOfIssue', field: 'dateOfIssue', zh: '签发日期', en: 'Date of Issue', type: 'date' }
        ]
      },
      {
        key: 'applicant', titleZh: '申请人与制造商', titleEn: 'Applicant & Manufacturer',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))', marginTop: false, alwaysShow: true,
        fields: [
          { key: 'applicant.applicantName', field: 'applicantName', zh: '申请人', en: 'Applicant' },
          { key: 'applicant.applicantAddress', field: 'applicantAddress', zh: '地址', en: 'Address' },
          { key: 'applicant.manufacturerName', field: 'manufacturerName', zh: '制造商', en: 'Manufacturer' },
          { key: 'applicant.manufacturerAddress', field: 'manufacturerAddress', zh: '地址', en: 'Address' }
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
        key: 'inspection', titleZh: '检验信息', titleEn: 'Inspection Info',
        grid: 'repeat(auto-fit, minmax(180px, 1fr))', marginTop: false, alwaysShow: true,
        fields: [
          { key: 'inspection.inspectionStandard', field: 'inspectionStandard', zh: '检验标准', en: 'Inspection Standard' },
          { key: 'inspection.inspectionLocation', field: 'inspectionLocation', zh: '检验地点', en: 'Inspection Location' },
          { key: 'inspection.inspectionResult', field: 'inspectionResult', zh: '检验结果', en: 'Inspection Result' }
        ]
      },
      {
        key: 'transport', titleZh: '运输信息', titleEn: 'Transport Info',
        grid: 'repeat(auto-fit, minmax(180px, 1fr))', marginTop: false, alwaysShow: true,
        fields: [
          { key: 'transport.vessel', field: 'vessel', zh: '船名', en: 'Vessel' },
          { key: 'transport.portOfLoading', field: 'portOfLoading', zh: '装货港', en: 'Port of Loading' },
          { key: 'transport.portOfDischarge', field: 'portOfDischarge', zh: '卸货港', en: 'Port of Discharge' },
          { key: 'transport.countryOfOrigin', field: 'countryOfOrigin', zh: '原产国', en: 'Country of Origin' },
          { key: 'transport.destinationCountry', field: 'destinationCountry', zh: '目的国', en: 'Destination Country' }
        ]
      }
    ],
    items: {
      titleZh: '货品明细', titleEn: 'Goods Details',
      hintZh: '逐项添加货品。', hintEn: 'Add items.',
      marginTop: false, subLabel: false, textareaRows: 2, ignoreVisibility: true,
      cols: [
        { key: 'items.itemNo', field: 'itemNo', label: 'Item No.', labelCn: '项号' },
        { key: 'items.description', field: 'description', label: 'DESCRIPTION', labelCn: '描述', type: 'textarea' },
        { key: 'items.specification', field: 'specification', label: 'Specification', labelCn: '规格' },
        { key: 'items.quantity', field: 'quantity', label: 'QTY', labelCn: '数量', align: 'center' },
        { key: 'items.unitOfMeasure', field: 'unitOfMeasure', label: 'UNIT', labelCn: '单位', align: 'center' },
        { key: 'items.batchNo', field: 'batchNo', label: 'Batch No.', labelCn: '批次号' }
      ]
    },
    declaration: {
      titleZh: '声明与认证', titleEn: 'Declaration & Certification',
      marginTop: false, alwaysShow: true,
      textareas: [{ key: 'declaration.text', field: 'declaration', zh: '声明内容', en: 'Declaration', rows: 3 }],
      grid: 'repeat(auto-fit, minmax(180px, 1fr))',
      fields: [
        { key: 'declaration.inspectorName', field: 'inspectorName', zh: '检验员', en: 'Inspector' },
        { key: 'declaration.certifyingAuthority', field: 'certifyingAuthority', zh: '认证机构', en: 'Certifying Authority' },
        { key: 'declaration.signatureDate', field: 'signatureDate', zh: '日期', en: 'Date', type: 'date' }
      ]
    }
  });
})();
