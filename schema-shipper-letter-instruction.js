// 发货人委托书（Shipper's Letter of Instruction）字段描述 —— 阶段 E（引擎二期）
//
// 这一页和 13 个已迁移页面不同的地方：
//   1. 海运 / 空运两个模式（Tab），两个模式的字段、明细列、汇总口径完全不同；
//   2. 明细挂在 data.sea.items / data.air.items 下，不是 data.items；
//   3. 每张表的 setter 多一个 mode 参数：_sliItem('sea', idx, field, value)。
//
// 所以 schema 除了常规 sections，还用了三个引擎能力：
//   - `modes`：Tab 栏 + 当前模式的字段/明细/汇总 + 卡片内页脚
//   - 字段级 `onchange`：海运/空运用不同的 setter，布尔下拉要自己转 true/false
//   - `items.rowsPath` / `items.call` / `items.remove`：把表绑到任意数组、任意 setter 签名
(function () {
  if (!window.DOC_ENGINE) { console.warn('[TRADE_doc] doc-engine.js 未加载，schema 被忽略'); return; }

  var DT = 'shipper_letter_instruction';

  // ---- 小工具：把 onchange 拼成整段 JS，避免每个字段重复 ----
  function ocSet(field) { return "window._sliSet('" + field + "',this.value)"; }
  function ocSea(field) { return "window._sliSetSea('" + field + "',this.value)"; }
  function ocAir(field) { return "window._sliSetAir('" + field + "',this.value)"; }

  function input(field, zh, en, onchange) { return { field: field, zh: zh, en: en, onchange: onchange }; }
  function date(field, zh, en, onchange) { return { field: field, zh: zh, en: en, type: 'date', onchange: onchange }; }
  function select(field, zh, en, options, onchange) {
    return { field: field, zh: zh, en: en, type: 'select', options: options, onchange: onchange };
  }
  function boolSelect(field, zh, en, onchange) {
    return {
      field: field, zh: zh, en: en, type: 'select', onchange: onchange,
      options: function (isZh) { return [['true', isZh ? '是' : 'Yes'], ['false', isZh ? '否' : 'No']]; }
    };
  }

  var TRADE_TERMS = [['FOB', 'FOB'], ['CIF', 'CIF'], ['CFR', 'CFR'], ['EXW', 'EXW'], ['DAP', 'DAP']];

  // 通用四个信息区块（两个模式共用）
  function infoSection(titleZh, titleEn, fields) {
    return { titleZh: titleZh, titleEn: titleEn, grid: 'repeat(auto-fit, minmax(200px, 1fr))', marginTop: false, fields: fields };
  }

  DOC_ENGINE.register(DT, {
    sections: [
      infoSection('委托人信息', 'Client Info', [
        input('clientName', '委托人名称', 'Client Name', ocSet('clientName')),
        input('clientContact', '联系人', 'Contact', ocSet('clientContact')),
        input('clientPhone', '电话', 'Phone', ocSet('clientPhone')),
        input('clientEmail', '邮箱', 'Email', ocSet('clientEmail')),
        { field: 'clientAddress', zh: '地址', en: 'Address', type: 'textarea', rows: 2, full: true, onchange: ocSet('clientAddress') }
      ]),
      infoSection('发货人', 'Shipper', [
        input('shipperName', '名称', 'Name', ocSet('shipperName')),
        input('shipperPhone', '电话', 'Phone', ocSet('shipperPhone')),
        input('shipperEmail', '邮箱', 'Email', ocSet('shipperEmail')),
        input('shipperTaxId', '税号', 'Tax ID', ocSet('shipperTaxId')),
        { field: 'shipperAddress', zh: '地址', en: 'Address', type: 'textarea', rows: 2, full: true, onchange: ocSet('shipperAddress') }
      ]),
      infoSection('收货人', 'Consignee', [
        input('consigneeCompany', '公司名称', 'Company Name', ocSet('consigneeCompany')),
        input('consigneeContact', '联系人', 'Contact', ocSet('consigneeContact')),
        input('consigneePhone', '电话', 'Phone', ocSet('consigneePhone')),
        input('consigneeEmail', '邮箱', 'Email', ocSet('consigneeEmail')),
        input('consigneeTaxId', '税号', 'Tax ID', ocSet('consigneeTaxId')),
        { field: 'consigneeAddress', zh: '地址', en: 'Address', type: 'textarea', rows: 2, full: true, onchange: ocSet('consigneeAddress') }
      ]),
      infoSection('通知方', 'Notify Party', [
        input('notifyPartyCompany', '公司名称', 'Company Name', ocSet('notifyPartyCompany')),
        input('notifyPartyContact', '联系人', 'Contact', ocSet('notifyPartyContact')),
        input('notifyPartyPhone', '电话', 'Phone', ocSet('notifyPartyPhone')),
        input('notifyPartyEmail', '邮箱', 'Email', ocSet('notifyPartyEmail')),
        input('notifyPartyTaxId', '税号', 'Tax ID', ocSet('notifyPartyTaxId')),
        { field: 'notifyPartyAddress', zh: '地址', en: 'Address', type: 'textarea', rows: 2, full: true, onchange: ocSet('notifyPartyAddress') }
      ])
    ],

    modes: {
      titleZh: '运输模式与详情',
      titleEn: 'Transport Mode & Details',
      marginTop: false,
      field: 'activeTab',
      defaultKey: 'sea',
      keys: ['sea', 'air'],
      labels: { sea: { zh: '海运', en: 'Sea' }, air: { zh: '空运', en: 'Air' } },
      icons: { sea: '🚢', air: '✈️' },
      switchFn: 'window._sliSwitchTab',
      tabsClass: 'sli-tabs',
      tabClass: 'sli-tab-btn',
      tabsStyle: 'display:flex;border-bottom:1px solid #e4e9f0;background:#f8faff;border-radius:8px 8px 0 0;',
      tabStyle: function (on) {
        return 'padding:10px 20px;font-size:14px;cursor:pointer;border:none;background:' + (on ? '#fff' : 'transparent')
          + ';border-bottom:2px solid ' + (on ? '#0066cc' : 'transparent')
          + ';color:' + (on ? '#002b5e' : '#445566')
          + ';font-weight:' + (on ? '600' : '400')
          + ';margin-bottom:-1px;';
      },

      footer: [
        {
          variant: 'h4',
          titleZh: '签署',
          titleEn: 'Signature',
          grid: 'repeat(auto-fit, minmax(180px, 1fr))',
          fields: [
            input('shipperSignature', '发货人签名', 'Shipper Signature', ocSet('shipperSignature')),
            date('signatureDate', '签名日期', 'Signature Date', ocSet('signatureDate'))
          ]
        }
      ],

      panels: {
        sea: {
          dataPath: 'sea',
          sections: [
            {
              variant: 'h4',
              titleZh: '货代与运输',
              titleEn: 'Forwarder & Shipment',
              grid: 'repeat(auto-fit, minmax(180px, 1fr))',
              fields: [
                input('portOfLoading', '装货港', 'Port of Loading', ocSea('portOfLoading')),
                input('portOfDischarge', '卸货港', 'Port of Discharge', ocSea('portOfDischarge')),
                input('placeOfDelivery', '交货地', 'Place of Delivery', ocSea('placeOfDelivery')),
                date('estSailingDate', '预计开船日', 'Est. Sailing Date', ocSea('estSailingDate')),
                input('vessel', '船名航次', 'Vessel/Voyage', ocSea('vessel')),
                select('tradeTerms', '贸易条款', 'Trade Terms', TRADE_TERMS, ocSea('tradeTerms')),
                select('directVoyage', '是否直航', 'Direct Voyage', [['Y', 'Yes'], ['N', 'No']], ocSea('directVoyage')),
                input('freeDemurrage', '免用箱要求', 'Free Demurrage', ocSea('freeDemurrage')),
                select('shipmentMode', '出货方式', 'Shipment Mode', [['FCL', 'FCL (整柜)'], ['LCL', 'LCL (拼箱)']], ocSea('shipmentMode')),
                input('containerInfo', '柜型柜量', 'Container Info', ocSea('containerInfo')),
                select('blType', '提单类型', 'B/L Type', [['Original', 'Original'], ['Telex Release', 'Telex Release'], ['Sea Waybill', 'Sea Waybill']], ocSea('blType')),
                input('paymentTerms', '付款条款', 'Payment Terms', ocSea('paymentTerms'))
              ]
            },
            {
              variant: 'h4',
              titleZh: '保险与指示',
              titleEn: 'Insurance & Instructions',
              grid: 'repeat(auto-fit, minmax(180px, 1fr))',
              fields: [
                boolSelect('insuranceRequired', '需要保险', 'Insurance Required', "window._sliSetSea('insuranceRequired',this.value==='true')"),
                input('insuranceValue', '保险金额', 'Insurance Value', ocSea('insuranceValue'))
              ],
              textareas: [
                { field: 'specialInstructions', zh: '特殊指示', en: 'Special Instructions', rows: 3, onchange: ocSet('specialInstructions') }
              ]
            }
          ],
          items: {
            bare: true,
            titleZh: '货品描述',
            titleEn: 'Goods Description',
            rowsPath: 'sea.items',
            subLabel: false,
            textareaRows: 2,
            hintZh: '逐项添加货品。',
            hintEn: 'Add items.',
            add: "window._sliAddItem('sea')",
            call: function (idx, field) { return "window._sliItem('sea'," + idx + ",'" + field + "',this.value)"; },
            remove: function (idx) { return "window._sliRemoveItem('sea'," + idx + ")"; },
            cols: [
              { field: 'marks', label: 'MARKS', labelCn: '唛头' },
              { field: 'description', label: 'DESCRIPTION', labelCn: '描述', type: 'textarea' },
              { field: 'hsCode', label: 'HS Code', labelCn: 'HS编码' },
              { field: 'quantity', label: 'QTY', labelCn: '件数', align: 'center' },
              { field: 'unitOfMeasure', label: 'UOM', labelCn: '单位', align: 'center' },
              { field: 'weight', label: 'Weight', labelCn: '重量(KG)', align: 'center' },
              { field: 'volume', label: 'Volume', labelCn: '体积(CBM)', align: 'center' },
              { field: 'value', label: 'Value', labelCn: '货值', align: 'center' }
            ]
          },
          totalsHtml: function (c) {
            var zh = c.isZh, sd = c.data.sea;
            return '<div style="margin-top:14px;"><h4 style="margin:0 0 10px 0;font-size:15px;">' + (zh ? '汇总' : 'Totals') + '</h4>'
              + totalsSummaryHtml([
                { label: zh ? '总货值' : 'Total Value', value: sd.totalValue },
                { label: zh ? '总重量' : 'Total Weight', value: sd.totalWeight },
                { label: zh ? '总体积' : 'Total Volume', value: sd.totalVolume },
                { label: zh ? '总数量' : 'Total Qty', value: sd.totalPkgs }
              ]) + '</div>';
          }
        },

        air: {
          dataPath: 'air',
          sections: [
            {
              variant: 'h4',
              titleZh: '空运货代与运输',
              titleEn: 'Air Forwarder & Shipment',
              grid: 'repeat(auto-fit, minmax(180px, 1fr))',
              fields: [
                input('pol', '起运机场', 'POL (Airport)', ocAir('pol')),
                input('pod', '目的机场', 'POD (Airport)', ocAir('pod')),
                input('placeOfDelivery', '交货地', 'Place of Delivery', ocAir('placeOfDelivery')),
                date('etd', '预计发运日期', 'ETD', ocAir('etd')),
                input('airline', '航空公司', 'Airline', ocAir('airline')),
                input('flightNo', '航班号', 'Flight No.', ocAir('flightNo')),
                input('masterHouse', '主分单', 'Master/House', ocAir('masterHouse')),
                input('randomDocs', '随机文件', 'Accompanying Docs', ocAir('randomDocs')),
                select('tradeTerms', '贸易条款', 'Trade Terms', TRADE_TERMS, ocAir('tradeTerms'))
              ]
            },
            {
              variant: 'h4',
              titleZh: '空运保险与指示',
              titleEn: 'Air Insurance & Instructions',
              grid: 'repeat(auto-fit, minmax(180px, 1fr))',
              fields: [
                boolSelect('insuranceRequired', '需要保险', 'Insurance Required', "window._sliSetAir('insuranceRequired',this.value==='true')"),
                input('insuranceValue', '保险金额', 'Insurance Value', ocAir('insuranceValue')),
                select('currency', '货币', 'Currency', [['USD', 'USD'], ['CNY', 'CNY'], ['EUR', 'EUR'], ['GBP', 'GBP'], ['JPY', 'JPY'], ['HKD', 'HKD']],
                  "window._sliSetAir('currency',this.value);_sliCalcTotals();renderForm()"),
                boolSelect('hasBattery', '是否带电', 'Has Battery', "window._sliSetAir('hasBattery',this.value==='true')"),
                boolSelect('hasMagnet', '是否含磁', 'Has Magnet', "window._sliSetAir('hasMagnet',this.value==='true')"),
                boolSelect('hasLiquidGas', '是否含液体/气体', 'Has Liquid/Gas', "window._sliSetAir('hasLiquidGas',this.value==='true')")
              ],
              textareas: [
                { field: 'specialInstructions', zh: '特殊指示', en: 'Special Instructions', rows: 3, onchange: ocSet('specialInstructions') }
              ]
            }
          ],
          items: {
            bare: true,
            titleZh: '空运货品描述',
            titleEn: 'Cargo Description',
            rowsPath: 'air.items',
            subLabel: false,
            textareaRows: 2,
            hintZh: '逐项添加货品（长宽高自动计算体积）。',
            hintEn: 'Add items (auto-calc volume from L/W/H).',
            add: "window._sliAddItem('air')",
            call: function (idx, field) { return "window._sliItem('air'," + idx + ",'" + field + "',this.value)"; },
            remove: function (idx) { return "window._sliRemoveItem('air'," + idx + ")"; },
            cols: [
              { field: 'marks', label: 'MARKS', labelCn: '唛头' },
              { field: 'description', label: 'DESCRIPTION', labelCn: '描述', type: 'textarea' },
              { field: 'hsCode', label: 'HS Code', labelCn: 'HS编码' },
              { field: 'quantity', label: 'QTY', labelCn: '件数', align: 'center' },
              { field: 'unitOfMeasure', label: 'UOM', labelCn: '单位', align: 'center' },
              { field: 'weight', label: 'Weight', labelCn: '重量(KG)', align: 'center' },
              { field: 'length', label: 'L', labelCn: '长(mm)', align: 'center' },
              { field: 'width', label: 'W', labelCn: '宽(mm)', align: 'center' },
              { field: 'height', label: 'H', labelCn: '高(mm)', align: 'center' },
              { field: 'volume', label: 'Volume', labelCn: '体积(CBM)', type: 'static', align: 'center', style: 'font-weight:500;font-size:12px;' },
              { field: 'value', label: 'Value', labelCn: '货值', align: 'center' }
            ]
          },
          totalsHtml: function (c) {
            var zh = c.isZh, ad = c.data.air;
            return '<div style="margin-top:14px;"><h4 style="margin:0 0 10px 0;font-size:15px;">' + (zh ? '空运汇总' : 'Air Totals') + '</h4>'
              + totalsSummaryHtml([
                { label: zh ? '总数量' : 'Total Qty', value: ad.totalPkgs },
                { label: zh ? '总毛重' : 'Gross Weight', value: ad.totalGrossWeight },
                { label: zh ? '总体积' : 'Total Volume', value: ad.totalVolume },
                { label: zh ? '总货值' : 'Total Value', value: ad.totalValue },
                { label: zh ? '体积重(kg)' : 'Vol Wt', value: ad.volumeWeight },
                { label: zh ? '计费重(kg)' : 'Chg Wt', value: ad.chargeableWeight }
              ]) + '</div>';
          }
        }
      }
    }
  });
})();
