// 商业发票字段描述（阶段 C3 试点）
// 这里只描述"这一页有哪些字段、放在哪个分区、叫什么、什么类型"，
// 具体画成什么样由 doc-engine.js 负责。
//
// 字段名（field）必须和 data 里的键、以及页面原有的 onchange setter 完全一致，
// 否则 ?engine=1 下保存的会是一份新数据，模板系统也会对不上。
(function () {
  if (!window.DOC_ENGINE) { console.warn('[TRADE_doc] doc-engine.js 未加载，schema 被忽略'); return; }

  DOC_ENGINE.register('commercial_invoice', {
    logo: true,

    sections: [
      {
        key: 'shipper',
        titleZh: 'Shipper / Exporter / 发货人/出口商',
        titleEn: 'Shipper / Exporter',
        grid: 'repeat(auto-fit, minmax(220px, 1fr))',
        marginTop: false,
        requiredStyle: 'raw',
        fields: [
          { key: 'shipper.company', field: 'shipperCompany', zh: '公司', en: 'Company', required: true, phZh: '公司名称', phEn: 'Company name' },
          { key: 'shipper.address', field: 'shipperAddress', zh: '地址', en: 'Address', type: 'textarea', rows: 2, required: true },
          { key: 'shipper.name', field: 'shipperName', zh: '联系人', en: 'Contact Person', phZh: '联系人姓名', phEn: 'Contact name' },
          { key: 'shipper.phone', field: 'shipperPhone', zh: '电话', en: 'Phone', type: 'tel', phZh: '+86', phEn: '+86' },
          { key: 'shipper.taxId', field: 'shipperTaxId', zh: '税号', en: 'Tax ID', phZh: 'VAT / GST / EIN', phEn: 'VAT / GST / EIN' }
        ]
      },
      {
        key: 'consignee',
        titleZh: 'Consignee / 收货人',
        titleEn: 'Consignee',
        grid: 'repeat(auto-fit, minmax(220px, 1fr))',
        requiredStyle: 'raw',
        fields: [
          { key: 'consignee.company', field: 'consigneeCompany', zh: '公司', en: 'Company', required: true, phZh: '公司名称', phEn: 'Company name' },
          { key: 'consignee.address', field: 'consigneeAddress', zh: '地址', en: 'Address', type: 'textarea', rows: 2, required: true },
          { key: 'consignee.name', field: 'consigneeName', zh: '联系人', en: 'Contact Person', phZh: '联系人姓名', phEn: 'Contact name' },
          { key: 'consignee.phone', field: 'consigneePhone', zh: '电话', en: 'Phone', type: 'tel', phZh: '+1', phEn: '+1' },
          { key: 'consignee.taxId', field: 'consigneeTaxId', zh: '税号', en: 'Tax ID', phZh: 'Tax ID', phEn: 'Tax ID' }
        ]
      },
      {
        key: 'invoice',
        titleZh: 'Invoice Details / 发票信息',
        titleEn: 'Invoice Details',
        grid: 'repeat(auto-fit, minmax(180px, 1fr))',
        requiredStyle: 'helper',
        fields: [
          { key: 'invoice.invoiceNo', field: 'invoiceNo', zh: '发票号码 *', en: 'Invoice No. *', phZh: 'INV-2026-001', phEn: 'INV-2026-001' },
          { key: 'invoice.poNo', field: 'poNo', zh: '订单号 *', en: 'PO / Reference No. *', phZh: 'PO-2026-001', phEn: 'PO-2026-001' },
          { key: 'invoice.dateOfExport', field: 'dateOfExport', zh: '出口日期 *', en: 'Date of Export *', type: 'date' },
          { key: 'invoice.lCNo', field: 'lCNo', zh: '信用证号', en: 'L/C No.', phZh: 'L/C number', phEn: 'L/C number' },
          { key: 'invoice.waybillNo', field: 'waybillNo', zh: '运单号', en: 'Waybill No.', phZh: '运单号码', phEn: 'Waybill number' },
          {
            key: 'invoice.reasonForExport', field: 'reasonForExport', zh: '出口原因', en: 'Reason for Export', type: 'select',
            options: function (isZh) {
              return [
                ['commercial', isZh ? '商业' : 'Commercial'],
                ['personal_gift', isZh ? '个人礼品' : 'Personal Gift'],
                ['repair', isZh ? '维修退货' : 'Return for Repair'],
                ['other', isZh ? '其他' : 'Other']
              ];
            }
          }
        ]
      },
      {
        key: 'terms',
        titleZh: 'Terms / 条款',
        titleEn: 'Commercial Terms',
        grid: 'repeat(auto-fit, minmax(180px, 1fr))',
        requiredStyle: 'helper',
        fields: [
          { key: 'invoice.paymentTerms', field: 'paymentTerms', zh: '付款条件 *', en: 'Payment Terms *', phZh: 'T/T, L/C', phEn: 'T/T, L/C' },
          { key: 'currency', field: 'currency', zh: '币种', en: 'Currency', type: 'select', options: 'currency' },
          { key: 'invoice.exportCountry', field: 'exportCountry', zh: '出口国家', en: 'Country of Export', phZh: '如: China', phEn: 'e.g. China' },
          { key: 'invoice.destinationCountry', field: 'destinationCountry', zh: '目的地国家', en: 'Destination Country', phZh: '如: United States', phEn: 'e.g. United States' }
        ]
      }
    ],

    items: {
      titleZh: 'Goods Description / 商品明细',
      titleEn: 'Goods Description',
      hintZh: '逐项添加商品，行总价 = 数量 × 单价。',
      hintEn: 'Add items. Total = qty × unit price.',
      cols: [
        { key: 'items.marks', label: 'MARKS', labelCn: '唛头', subCn: '唛头', subEn: 'Marks', field: 'marks', type: 'text' },
        { key: 'items.pkgs', label: 'NO. PKGS', labelCn: '件数', subCn: '包装件数', subEn: 'No. of Packages', field: 'noOfPkgs', type: 'number' },
        { key: 'items.packaging', label: 'PACKAGING', labelCn: '包装类型', subCn: '包装类型', subEn: 'Packaging Type', field: 'typeOfPackaging', type: 'text' },
        { key: 'items.origin', label: 'ORIGIN', labelCn: '原产国', subCn: '原产国', subEn: 'Country of Origin', field: 'countryOfOrigin', type: 'text' },
        { key: 'items.description', label: 'DESCRIPTION', labelCn: '货品描述', subCn: '货品完整描述', subEn: 'Full Description', field: 'description', type: 'textarea' },
        { key: 'items.hsCode', label: 'HS CODE', labelCn: 'HS编码', subCn: '海关编码', subEn: 'HS Code', field: 'hsCode', type: 'text' },
        { key: 'items.qty', label: 'QTY', labelCn: '数量', subCn: '数量', subEn: 'Quantity', field: 'qty', type: 'number' },
        { key: 'items.unit', label: 'UNIT', labelCn: '单位', subCn: '计量单位', subEn: 'Unit of Measure', field: 'unitOfMeasure', type: 'text' },
        { key: 'items.weight', label: 'WEIGHT', labelCn: '重量', subCn: '重量(KG)', subEn: 'Weight (KG)', field: 'weight', type: 'number' },
        { key: 'items.unitValue', label: 'UNIT VALUE', labelCn: '单价', subCn: '单价', subEn: 'Unit Price', field: 'unitValue', type: 'number' },
        { key: 'items.total', label: 'TOTAL VALUE', labelCn: '总价', subCn: '行总价', subEn: 'Line Total', field: 'totalValue', type: 'number' }
      ]
    },

    declaration: {
      titleZh: 'Declaration & Signature / 声明与签名',
      titleEn: 'Declaration & Signature',
      textareas: [
        { key: 'declaration.text', field: 'declaration', zh: '声明', en: 'Declaration', required: true, rows: 2 },
        { key: 'declaration.footerNote', field: 'footerNote', zh: '备注', en: 'Footer Note', required: true, rows: 2 }
      ],
      fields: [
        { key: 'declaration.signatureName', field: 'signatureName', zh: '签名姓名', en: 'Signature Name', phZh: '全名', phEn: 'Full name' },
        { key: 'declaration.title', field: 'signatureTitle', zh: '职务', en: 'Title', phZh: '职务', phEn: 'Job title' },
        { key: 'declaration.date', field: 'signatureDate', zh: '日期', en: 'Date', type: 'date' }
      ]
    }
  });
})();
