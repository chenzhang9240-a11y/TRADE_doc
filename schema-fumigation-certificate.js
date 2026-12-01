// 熏蒸证明字段描述（阶段 C3 · 第 11 页）
// 无模板系统、无明细表；声明区只有一段文本，**没有签名字段**。
(function () {
  if (!window.DOC_ENGINE) { console.warn('[TRADE_doc] doc-engine.js 未加载，schema 被忽略'); return; }

  DOC_ENGINE.register('fumigation_certificate', {
    logo: false,
    sections: [
      {
        key: 'cert', titleZh: '证书信息', titleEn: 'Certificate Info',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))', marginTop: false, alwaysShow: true,
        fields: [
          { key: 'cert.certificateNo', field: 'certificateNo', zh: '证书号', en: 'Certificate No.' },
          { key: 'cert.invoiceNo', field: 'invoiceNo', zh: '发票号', en: 'Invoice No.' },
          { key: 'cert.dateOfIssue', field: 'dateOfIssue', zh: '签发日期', en: 'Date of Issue', type: 'date' }
        ]
      },
      {
        key: 'parties', titleZh: '发货人与收货人', titleEn: 'Shipper & Consignee',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))', marginTop: false, alwaysShow: true,
        fields: [
          { key: 'parties.shipperName', field: 'shipperName', zh: '发货人', en: 'Shipper' },
          { key: 'parties.shipperAddress', field: 'shipperAddress', zh: '地址', en: 'Address' },
          { key: 'parties.consigneeName', field: 'consigneeName', zh: '收货人', en: 'Consignee' },
          { key: 'parties.consigneeAddress', field: 'consigneeAddress', zh: '地址', en: 'Address' }
        ]
      },
      {
        key: 'commodity', titleZh: '商品信息', titleEn: 'Commodity Info',
        grid: 'repeat(auto-fit, minmax(200px, 1fr))', marginTop: false, alwaysShow: true,
        fields: [
          { key: 'commodity.commodityName', field: 'commodityName', zh: '商品名称', en: 'Commodity Name' },
          { key: 'commodity.commodityDescription', field: 'commodityDescription', zh: '商品描述', en: 'Description' },
          { key: 'commodity.numberOfPkgs', field: 'numberOfPkgs', zh: '件数', en: 'No. of Packages' },
          { key: 'commodity.typeOfPackaging', field: 'typeOfPackaging', zh: '包装类型', en: 'Type of Packaging' },
          { key: 'commodity.grossWeight', field: 'grossWeight', zh: '毛重', en: 'Gross Weight' },
          { key: 'commodity.volume', field: 'volume', zh: '体积', en: 'Volume' }
        ]
      },
      {
        key: 'fumigation', titleZh: '熏蒸信息', titleEn: 'Fumigation Info',
        grid: 'repeat(auto-fit, minmax(180px, 1fr))', marginTop: false, alwaysShow: true,
        fields: [
          { key: 'fumigation.fumigant', field: 'fumigant', zh: '熏蒸剂', en: 'Fumigant' },
          { key: 'fumigation.fumigationMethod', field: 'fumigationMethod', zh: '熏蒸方式', en: 'Fumigation Method' },
          { key: 'fumigation.fumigationTemperature', field: 'fumigationTemperature', zh: '熏蒸温度', en: 'Temperature' },
          { key: 'fumigation.fumigationDuration', field: 'fumigationDuration', zh: '熏蒸时长', en: 'Duration' },
          { key: 'fumigation.fumigationDate', field: 'fumigationDate', zh: '熏蒸日期', en: 'Date', type: 'date' },
          { key: 'fumigation.fumigationLocation', field: 'fumigationLocation', zh: '熏蒸地点', en: 'Location' },
          { key: 'fumigation.fumigatorName', field: 'fumigatorName', zh: '熏蒸员', en: 'Fumigator' },
          { key: 'fumigation.fumigatorLicense', field: 'fumigatorLicense', zh: '执照号', en: 'License No.' }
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
    declaration: {
      titleZh: '声明', titleEn: 'Declaration',
      marginTop: false, alwaysShow: true,
      textareas: [{ key: 'declaration.text', field: 'declaration', zh: '声明内容', en: 'Declaration Text', rows: 3 }],
      fields: []
    }
  });
})();
