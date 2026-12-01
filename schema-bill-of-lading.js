// 提单字段描述（阶段 C3 · 第 13 页）
//
// 这页是唯一有两张"重复表"的单据：
//   1. 货品明细（items）—— 和其他单据一样
//   2. 集装箱信息（containers）—— 独立的集合，自己的增删和 setter
// 用 s.extraTables 表达第二张表；明细的合计在明细卡片内，值来自 _blCalcTotals()。
(function () {
  if (!window.DOC_ENGINE) { console.warn('[TRADE_doc] doc-engine.js 未加载，schema 被忽略'); return; }

  DOC_ENGINE.register('bill_of_lading', {
    logo: false,

    sections: [
      {
        key: 'header', titleZh: '提单信息', titleEn: 'B/L Info',
        grid: 'repeat(auto-fit,minmax(180px,1fr))', marginTop: false,
        fields: [
          { key: 'header.blNo', field: 'blNo', zh: '提单号', en: 'B/L No.' },
          { key: 'header.bookingNo', field: 'bookingNo', zh: '订舱号', en: 'Booking No.' },
          { key: 'header.freightTerms', field: 'freightTerms', zh: '运费条款', en: 'Freight Terms' },
          { key: 'header.issueType', field: 'issueType', zh: '出单方式', en: 'Issue Type' },
          { key: 'header.contractNo', field: 'contractNo', zh: '约号', en: 'Contract No.' }
        ]
      },
      {
        key: 'shipper', titleZh: '发货人', titleEn: 'Shipper',
        grid: 'repeat(auto-fit,minmax(200px,1fr))',
        fields: [
          { key: 'shipper.shipperName', field: 'shipperName', zh: '名称', en: 'Name' },
          { key: 'shipper.shipperAddress', field: 'shipperAddress', zh: '地址', en: 'Address' },
          { key: 'shipper.shipperContact', field: 'shipperContact', zh: '联系人', en: 'Contact' },
          { key: 'shipper.shipperPhone', field: 'shipperPhone', zh: '电话', en: 'Phone' },
          { key: 'shipper.shipperEmail', field: 'shipperEmail', zh: '邮箱', en: 'Email' }
        ]
      },
      {
        key: 'consignee', titleZh: '收货人', titleEn: 'Consignee',
        grid: 'repeat(auto-fit,minmax(200px,1fr))',
        fields: [
          { key: 'consignee.consigneeName', field: 'consigneeName', zh: '名称', en: 'Name' },
          { key: 'consignee.consigneeAddress', field: 'consigneeAddress', zh: '地址', en: 'Address' },
          { key: 'consignee.consigneeContact', field: 'consigneeContact', zh: '联系人', en: 'Contact' },
          { key: 'consignee.consigneePhone', field: 'consigneePhone', zh: '电话', en: 'Phone' },
          { key: 'consignee.consigneeEmail', field: 'consigneeEmail', zh: '邮箱', en: 'Email' }
        ]
      },
      {
        key: 'notifyParty', titleZh: '通知方', titleEn: 'Notify Party',
        grid: 'repeat(auto-fit,minmax(200px,1fr))',
        fields: [
          { key: 'notifyParty.notifyPartyName', field: 'notifyPartyName', zh: '名称', en: 'Name' },
          { key: 'notifyParty.notifyPartyAddress', field: 'notifyPartyAddress', zh: '地址', en: 'Address' },
          { key: 'notifyParty.notifyPartyContact', field: 'notifyPartyContact', zh: '联系人', en: 'Contact' },
          { key: 'notifyParty.notifyPartyPhone', field: 'notifyPartyPhone', zh: '电话', en: 'Phone' },
          { key: 'notifyParty.notifyPartyEmail', field: 'notifyPartyEmail', zh: '邮箱', en: 'Email' }
        ]
      },
      {
        key: 'transport', titleZh: '运输信息', titleEn: 'Transport Info',
        grid: 'repeat(auto-fit,minmax(180px,1fr))',
        fields: [
          { key: 'transport.vessel', field: 'vessel', zh: '船名', en: 'Vessel' },
          { key: 'transport.voyageNo', field: 'voyageNo', zh: '航次', en: 'Voyage No.' },
          { key: 'transport.preCarriageBy', field: 'preCarriageBy', zh: '前程运输', en: 'Pre-carriage' },
          { key: 'transport.portOfLoading', field: 'portOfLoading', zh: '装货港', en: 'Port of Loading' },
          { key: 'transport.portOfDischarge', field: 'portOfDischarge', zh: '卸货港', en: 'Port of Discharge' },
          { key: 'transport.placeOfDelivery', field: 'placeOfDelivery', zh: '交货地', en: 'Place of Delivery' }
        ]
      }
    ],

    items: {
      titleZh: '货品明细', titleEn: 'Goods Details',
      hintZh: '逐项添加货品。', hintEn: 'Add items.',
      marginTop: false, subLabel: false, textareaRows: 2, totalsInside: true,
      cols: [
        { key: 'items.marks', field: 'marks', label: 'MARKS', labelCn: '唛头' },
        { key: 'items.numberOfPkgs', field: 'numberOfPkgs', label: 'PKGS', labelCn: '件数', align: 'center' },
        { key: 'items.description', field: 'description', label: 'DESCRIPTION', labelCn: '描述', type: 'textarea' },
        { key: 'items.packagingType', field: 'packagingType', label: 'PKG', labelCn: '包装类型', align: 'center' },
        { key: 'items.grossWeight', field: 'grossWeight', label: 'G.W.', labelCn: '毛重', align: 'right' },
        { key: 'items.measurement', field: 'measurement', label: 'MEAS.', labelCn: '体积', align: 'right' }
      ]
    },

    // 第二张重复表：集装箱
    extraTables: [
      {
        rowsKey: 'containers',
        titleZh: '集装箱信息', titleEn: 'Container Info',
        hintZh: '添加集装箱信息。', hintEn: 'Add containers.',
        addLabelZh: '添加集装箱', addLabelEn: 'Add Container',
        add: 'window._blAddContainer()',
        remove: 'window._blRemoveContainer',
        setter: 'window._blContainerItem',
        marginTop: false,
        cols: [
          { key: 'containers.containerNo', field: 'containerNo', label: 'CTN NO.', labelCn: '集装箱号' },
          { key: 'containers.containerType', field: 'containerType', label: 'TYPE', labelCn: '箱型' },
          { key: 'containers.sealNo', field: 'sealNo', label: 'SEAL', labelCn: '封条号' },
          { key: 'containers.cPkgs', field: 'cPkgs', label: 'PKGS', labelCn: '件数', align: 'center' },
          { key: 'containers.cGrossWeight', field: 'cGrossWeight', label: 'G.W.', labelCn: '毛重', align: 'right' },
          { key: 'containers.cMeasurement', field: 'cMeasurement', label: 'CBM', labelCn: '体积', align: 'right' }
        ]
      }
    ],

    declaration: {
      titleZh: '汇总与签发', titleEn: 'Summary & Issue',
      marginTop: false,
      textareas: [
        { key: 'totals.totalPkgsWords', field: 'totalPkgsWords', zh: '大写件数', en: 'Total Packages in Words', rows: 2,
          placeholder: 'e.g., SAY SEVENTY (70) PACKAGES ONLY', textStyle: 'italic' },
        { key: 'freight.declaration', field: 'declaration', zh: '声明', en: 'Declaration', rows: 2 },
        { key: 'freight.freightPayableAt', field: 'freightPayableAt', zh: '运费支付地', en: 'Freight Payable At', type: 'input' }
      ],
      grid: 'repeat(auto-fit,minmax(180px,1fr))',
      fields: [
        { key: 'signature.placeOfIssue', field: 'placeOfIssue', zh: '签发地点', en: 'Place of Issue' },
        { key: 'signature.shippedOnBoardDate', field: 'shippedOnBoardDate', zh: '已装船日期', en: 'Shipped on Board', type: 'date' },
        { key: 'signature.noOfOriginals', field: 'noOfOriginals', zh: '正本份数', en: 'No. of Originals' },
        { key: 'signature.carrierName', field: 'carrierName', zh: '承运人名称', en: 'Carrier Name' },
        { key: 'signature.carrierSignatureDate', field: 'carrierSignatureDate', zh: '签发日期', en: 'Date', type: 'date' }
      ]
    }
  });
})();
