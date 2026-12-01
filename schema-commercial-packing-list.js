// 详细装箱单字段描述（阶段 C3 试点第四页）
//
// 和前三页的差异（最"难"的一页，也是通用性的最后一块拼图）：
//   - 发货人与收货人**合成一个分区**，地址是横跨两列的整宽文本域
//   - 运输详情是**两列布局**（左 6 项、右 5 项），不是 auto-fit 网格
//   - 明细 15 列，且要横向滚动（scrollX）
//   - 合计 + 装箱备注 + 签署**合成一块**"汇总与签署"，用 summary 表达
//   - 明细里 totalQty / totalNetWeight / totalGrossWeight 由 autoCalc 算好，只读展示
(function () {
  if (!window.DOC_ENGINE) { console.warn('[TRADE_doc] doc-engine.js 未加载，schema 被忽略'); return; }

  DOC_ENGINE.register('commercial_packing_list', {
    logo: false,

    sections: [
      {
        key: 'parties',
        titleZh: '发货人与收货人', titleEn: 'Shipper & Consignee',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))',
        marginTop: false,
        fields: [
          { key: 'shipper.shipperName', field: 'shipperName', zh: '发货人名称', en: 'Shipper Name' },
          { key: 'shipper.shipperCompany', field: 'shipperCompany', zh: '发货公司', en: 'Shipper Company' },
          { key: 'consignee.consigneeName', field: 'consigneeName', zh: '收货人名称', en: 'Consignee Name' },
          { key: 'consignee.consigneeCompany', field: 'consigneeCompany', zh: '收货公司', en: 'Consignee Company' },
          // 整宽（grid-column:1/-1）+ 文本域
          { key: 'shipper.shipperAddress', field: 'shipperAddress', zh: '发货地址', en: 'Shipper Address', type: 'textarea', full: true },
          { key: 'consignee.consigneeAddress', field: 'consigneeAddress', zh: '收货地址', en: 'Consignee Address', type: 'textarea', full: true }
        ]
      },
      {
        key: 'shipping',
        titleZh: '运输详情', titleEn: 'Shipping Details',
        twoCol: true,
        marginTop: false,
        grid: 'repeat(auto-fit, minmax(180px, 1fr))',
        groups: [
          [
            { key: 'shipping.invoiceNo', field: 'invoiceNo', zh: '发票号', en: 'Invoice No.' },
            { key: 'shipping.poNo', field: 'poNo', zh: '采购单号', en: 'PO No.' },
            { key: 'shipping.contractNo', field: 'contractNo', zh: '合同号', en: 'Contract No.' },
            { key: 'shipping.dateOfPacking', field: 'dateOfPacking', zh: '装箱日期', en: 'Date of Packing', type: 'date' },
            { key: 'shipping.dateOfExport', field: 'dateOfExport', zh: '出口日期', en: 'Date of Export', type: 'date' },
            { key: 'shipping.shippingMark', field: 'shippingMark', zh: '唛头', en: 'Shipping Mark' }
          ],
          [
            { key: 'shipping.vessel', field: 'vessel', zh: '船名', en: 'Vessel' },
            { key: 'shipping.portOfLoading', field: 'portOfLoading', zh: '装货港', en: 'Port of Loading' },
            { key: 'shipping.portOfDischarge', field: 'portOfDischarge', zh: '卸货港', en: 'Port of Discharge' },
            { key: 'shipping.containerNo', field: 'containerNo', zh: '集装箱号', en: 'Container No.' },
            { key: 'shipping.sealNo', field: 'sealNo', zh: '封号', en: 'Seal No.' }
          ]
        ],
        fields: []   // 用 groups 渲染
      }
    ],

    items: {
      titleZh: '装箱明细', titleEn: 'Packing Details',
      hintZh: '逐项添加装箱货品。', hintEn: 'Add packed items.',
      marginTop: false,
      subLabel: false,
      textareaRows: 2,
      scrollX: true,       // 15 列，窄屏必须横向滚动
      totalsInside: false, // 合计在下面的"汇总与签署"里
      cols: [
        { key: 'items.description', field: 'description', label: 'DESCRIPTION', labelCn: '描述', type: 'textarea' },
        { key: 'items.specification', field: 'specification', label: 'SPEC', labelCn: '规格', type: 'text', align: 'center' },
        { key: 'items.numberOfPkgs', field: 'numberOfPkgs', label: 'PKGS', labelCn: '件数', type: 'text', align: 'center' },
        { key: 'items.typeOfPackaging', field: 'typeOfPackaging', label: 'TYPE', labelCn: '包装类型', type: 'text', align: 'center' },
        { key: 'items.qtyPerPkg', field: 'qtyPerPkg', label: 'QTY/PKG', labelCn: '每箱数量', type: 'number', align: 'center', step: '0.01' },
        { key: 'items.totalQty', field: 'totalQty', label: 'TOTAL QTY', labelCn: '总数量', type: 'number', align: 'center', step: '0.01' },
        { key: 'items.unitOfMeasure', field: 'unitOfMeasure', label: 'UOM', labelCn: '单位', type: 'text', align: 'center' },
        { key: 'items.netWeightPerPkg', field: 'netWeightPerPkg', label: 'N.W/PKG', labelCn: '单件净重', type: 'number', align: 'center', step: '0.01' },
        { key: 'items.grossWeightPerPkg', field: 'grossWeightPerPkg', label: 'G.W/PKG', labelCn: '单件毛重', type: 'number', align: 'center', step: '0.01' },
        { key: 'items.totalNetWeight', field: 'totalNetWeight', label: 'TOTAL N.W', labelCn: '总净重', type: 'number', align: 'center', step: '0.01' },
        { key: 'items.totalGrossWeight', field: 'totalGrossWeight', label: 'TOTAL G.W', labelCn: '总毛重', type: 'number', align: 'center', step: '0.01' },
        { key: 'items.dimensionL', field: 'dimensionL', label: 'L (mm)', labelCn: '长(mm)', type: 'number', align: 'center', step: '0.01' },
        { key: 'items.dimensionW', field: 'dimensionW', label: 'W (mm)', labelCn: '宽(mm)', type: 'number', align: 'center', step: '0.01' },
        { key: 'items.dimensionH', field: 'dimensionH', label: 'H (mm)', labelCn: '高(mm)', type: 'number', align: 'center', step: '0.01' },
        { key: 'items.measurementCBM', field: 'measurementCBM', label: 'CBM', labelCn: '体积', type: 'number', align: 'center', step: '0.01' }
      ]
    },

    // 合计 + 装箱备注 + 签署合成一块
    summary: {
      titleZh: '汇总与签署', titleEn: 'Totals & Signature',
      textareas: [
        { key: 'remarks.text', field: 'packingRemarks', zh: '装箱备注', en: 'Packing Remarks', rows: 2, wide: true }
      ],
      grid: 'repeat(auto-fit, minmax(180px, 1fr))',
      fields: [
        { key: 'signature.name', field: 'preparerName', zh: '制单人', en: 'Prepared By' },
        { key: 'signature.title', field: 'preparerTitle', zh: '职务', en: 'Title' },
        { key: 'signature.date', field: 'signatureDate', zh: '签名日期', en: 'Signature Date', type: 'date' }
      ]
    }
  });
})();
