// 装箱单字段描述（阶段 C3 试点第二页）
//
// 和商业发票的差异（这些差异正是"schema 不是为一页定制"的证明）：
//   - 没有 Logo 区
//   - 分区标题走页面的 fB(zh, en) 包装函数
//   - 明细表头**没有**副标题（无 .col-label-cn）
//   - 合计在明细卡片**内**（renderPlTotals 依赖这个位置做增量刷新）
//   - 备注是整宽、无标签的文本域
//   - 签名在备注**之后**、独立成区（用 sectionsAfter，不是普通 sections）
(function () {
  if (!window.DOC_ENGINE) { console.warn('[TRADE_doc] doc-engine.js 未加载，schema 被忽略'); return; }

  DOC_ENGINE.register('packing_list', {
    logo: false,

    sections: [
      {
        key: 'shipper',
        titleZh: '发货人', titleEn: 'Shipper',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        marginTop: false,
        fields: [
          { key: 'shipper.shipperCompany', field: 'shipperCompany', zh: '公司', en: 'Company' },
          { key: 'shipper.shipperAddress', field: 'shipperAddress', zh: '地址', en: 'Address' },
          { key: 'shipper.shipperName', field: 'shipperName', zh: '姓名', en: 'Name' },
          { key: 'shipper.shipperPhone', field: 'shipperPhone', zh: '电话', en: 'Phone' }
        ]
      },
      {
        key: 'consignee',
        titleZh: '收货人', titleEn: 'Consignee',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        marginTop: false,
        fields: [
          { key: 'consignee.consigneeCompany', field: 'consigneeCompany', zh: '公司', en: 'Company' },
          { key: 'consignee.consigneeAddress', field: 'consigneeAddress', zh: '地址', en: 'Address' },
          { key: 'consignee.consigneeName', field: 'consigneeName', zh: '姓名', en: 'Name' },
          { key: 'consignee.consigneePhone', field: 'consigneePhone', zh: '电话', en: 'Phone' }
        ]
      },
      {
        key: 'shipping',
        titleZh: '装运信息', titleEn: 'Shipment Info',
        grid: 'repeat(auto-fit, minmax(180px, 1fr))',
        marginTop: false,
        fields: [
          { key: 'shipping.invoiceNo', field: 'invoiceNo', zh: '发票号', en: 'Invoice No.' },
          { key: 'shipping.poNo', field: 'poNo', zh: '订单号', en: 'PO No.' },
          { key: 'shipping.dateOfExport', field: 'dateOfExport', zh: '出口日期', en: 'Date of Export', type: 'date' },
          { key: 'shipping.waybillNo', field: 'waybillNo', zh: '运单号', en: 'Waybill No.' },
          { key: 'shipping.vessel', field: 'vessel', zh: '船名', en: 'Vessel' },
          { key: 'shipping.portOfLoading', field: 'portOfLoading', zh: '装货港', en: 'Port of Loading' },
          { key: 'shipping.portOfDischarge', field: 'portOfDischarge', zh: '卸货港', en: 'Port of Discharge' }
        ]
      }
    ],

    items: {
      titleZh: '货品明细', titleEn: 'Goods Details',
      hintZh: '逐项添加货品。', hintEn: 'Add items.',
      marginTop: false,     // 装箱单的明细卡片没有 margin-top
      subLabel: false,      // 表头不带副标题
      textareaRows: 2,      // 描述框比发票矮一行
      totalsInside: true,   // 合计在卡片内，renderPlTotals() 靠 .totals-summary 定位
      cols: [
        { key: 'items.marks', field: 'marks', label: 'MARKS', labelCn: '唛头', type: 'text' },
        { key: 'items.noOfPkgs', field: 'noOfPkgs', label: 'NO.PKGS', labelCn: '件数', type: 'text', align: 'center' },
        { key: 'items.typeOfPackaging', field: 'typeOfPackaging', label: 'PACKAGING', labelCn: '包装类型', type: 'text' },
        { key: 'items.description', field: 'description', label: 'DESCRIPTION', labelCn: '描述', type: 'textarea' },
        { key: 'items.qty', field: 'qty', label: 'QTY', labelCn: '数量', type: 'number', align: 'center' },
        { key: 'items.unitOfMeasure', field: 'unitOfMeasure', label: 'UNIT', labelCn: '单位', type: 'text' },
        { key: 'items.netWeight', field: 'netWeight', label: 'N.W.', labelCn: '净重(kg)', type: 'number', align: 'right' },
        { key: 'items.grossWeight', field: 'grossWeight', label: 'G.W.', labelCn: '毛重(kg)', type: 'number', align: 'right' },
        { key: 'items.measurement', field: 'measurement', label: 'MEAS.(CBM)', labelCn: '体积(CBM)', type: 'number', align: 'right' }
      ]
    },

    declaration: {
      titleZh: '备注', titleEn: 'Remarks',
      marginTop: false,
      textareas: [
        { key: 'remarks.text', field: 'remarks', zh: '', en: '', rows: 3, wide: true }
      ],
      fields: []
    },

    // 备注之后的分区（签名独立成一块）
    sectionsAfter: [
      {
        key: 'signature',
        titleZh: '签名', titleEn: 'Signature',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        marginTop: false,
        fields: [
          { key: 'signature.name', field: 'signatureName', zh: '签名', en: 'Signature Name' },
          { key: 'signature.title', field: 'signatureTitle', zh: '职务', en: 'Title' },
          { key: 'signature.date', field: 'signatureDate', zh: '日期', en: 'Date', type: 'date' }
        ]
      }
    ]
  });
})();
