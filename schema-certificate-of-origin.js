// 原产地证字段描述（阶段 C3 · 第 8 页）
//
// 同保险单：没有模板系统，字段无条件渲染 → 整页 alwaysShow。
// 明细 6 列，毛重是文本输入、右对齐。
(function () {
  if (!window.DOC_ENGINE) { console.warn('[TRADE_doc] doc-engine.js 未加载，schema 被忽略'); return; }

  DOC_ENGINE.register('certificate_of_origin', {
    logo: false,

    sections: [
      {
        key: 'exporter',
        titleZh: '出口商信息', titleEn: 'Exporter Info',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        marginTop: false, alwaysShow: true,
        fields: [
          { key: 'exporter.exporterName', field: 'exporterName', zh: '名称', en: 'Name' },
          { key: 'exporter.exporterAddress', field: 'exporterAddress', zh: '地址', en: 'Address' },
          { key: 'exporter.exporterCountry', field: 'exporterCountry', zh: '国家', en: 'Country' }
        ]
      },
      {
        key: 'consignee',
        titleZh: '收货人信息', titleEn: 'Consignee Info',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        marginTop: false, alwaysShow: true,
        fields: [
          { key: 'consignee.consigneeName', field: 'consigneeName', zh: '名称', en: 'Name' },
          { key: 'consignee.consigneeAddress', field: 'consigneeAddress', zh: '地址', en: 'Address' },
          { key: 'consignee.consigneeCountry', field: 'consigneeCountry', zh: '国家', en: 'Country' }
        ]
      },
      {
        key: 'transport',
        titleZh: '运输信息', titleEn: 'Transport Info',
        grid: 'repeat(auto-fit, minmax(180px, 1fr))',
        marginTop: false, alwaysShow: true,
        fields: [
          { key: 'transport.meansOfTransport', field: 'meansOfTransport', zh: '运输方式', en: 'Means of Transport' },
          { key: 'transport.portOfLoading', field: 'portOfLoading', zh: '装货港', en: 'Port of Loading' },
          { key: 'transport.portOfDischarge', field: 'portOfDischarge', zh: '卸货港', en: 'Port of Discharge' },
          { key: 'transport.vessel', field: 'vessel', zh: '船名', en: 'Vessel' },
          { key: 'transport.countryOfOrigin', field: 'countryOfOrigin', zh: '原产国', en: 'Country of Origin' },
          { key: 'transport.destinationCountry', field: 'destinationCountry', zh: '目的国', en: 'Destination Country' }
        ]
      },
      {
        key: 'invoice',
        titleZh: '发票与日期', titleEn: 'Invoice & Date',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        marginTop: false, alwaysShow: true,
        fields: [
          { key: 'invoice.invoiceNo', field: 'invoiceNo', zh: '发票号', en: 'Invoice No.' },
          { key: 'invoice.dateOfExport', field: 'dateOfExport', zh: '出口日期', en: 'Date of Export', type: 'date' }
        ]
      }
    ],

    items: {
      titleZh: '货品明细', titleEn: 'Goods Details',
      hintZh: '逐项添加货品。', hintEn: 'Add items.',
      marginTop: false,
      subLabel: false,
      textareaRows: 2,
      ignoreVisibility: true,
      cols: [
        { key: 'items.marks', field: 'marks', label: 'MARKS', labelCn: '唛头' },
        { key: 'items.numberOfPkgs', field: 'numberOfPkgs', label: 'NO.PKGS', labelCn: '件数', align: 'center' },
        { key: 'items.description', field: 'description', label: 'DESCRIPTION', labelCn: '描述', type: 'textarea' },
        { key: 'items.hsCode', field: 'hsCode', label: 'HS Code', labelCn: 'HS编码' },
        { key: 'items.grossWeight', field: 'grossWeight', label: 'G.W.', labelCn: '毛重', align: 'right' },
        { key: 'items.quantity', field: 'quantity', label: 'QTY', labelCn: '数量', align: 'center' }
      ]
    },

    declaration: {
      titleZh: '声明与认证', titleEn: 'Declaration & Certification',
      marginTop: false,
      alwaysShow: true,
      textareas: [
        { key: 'declaration.text', field: 'declaration', zh: '声明内容', en: 'Declaration', rows: 3 }
      ],
      grid: 'repeat(auto-fit, minmax(200px, 1fr))',
      fields: [
        { key: 'declaration.certifyingAuthority', field: 'certifyingAuthority', zh: '认证机构', en: 'Certifying Authority' },
        { key: 'declaration.certifyingLocation', field: 'certifyingLocation', zh: '认证地点', en: 'Certifying Location' },
        { key: 'declaration.certifyingDate', field: 'certifyingDate', zh: '认证日期', en: 'Certifying Date', type: 'date' }
      ]
    }
  });
})();
