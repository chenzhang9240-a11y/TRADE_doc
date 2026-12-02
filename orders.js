// 订单主数据（阶段 C · 1a）
// 一笔生意只录一次：买方、卖方、品名明细、贸易条款、装运信息。
// 各单据页面按需从这里取字段（1b 做预填），不再让用户在 6 个页面重复填同一批数据。
//
// 存储：userKey('orders_v1')，**独立 key**，不碰各页面的 doc_data_<dt>。
// 回退：删掉这个 key 就回到没有订单的状态，页面行为完全不变。
var ORDERS_VERSION = 1;

function ordersKey() { return userKey('orders_v1'); }

function loadOrders() {
  try {
    var raw = localStorage.getItem(ordersKey());
    if (!raw) return { version: ORDERS_VERSION, orders: [] };
    var d = JSON.parse(raw);
    if (!d || !Array.isArray(d.orders)) return { version: ORDERS_VERSION, orders: [] };
    return { version: d.version || ORDERS_VERSION, orders: d.orders };
  } catch (e) {
    console.warn('[TRADE_doc] 订单数据损坏，按空处理:', e.message);
    return { version: ORDERS_VERSION, orders: [] };
  }
}

function saveOrders(store) {
  try {
    localStorage.setItem(ordersKey(), JSON.stringify({ version: ORDERS_VERSION, orders: store.orders || [] }));
    return true;
  } catch (e) {
    console.warn('[TRADE_doc] 订单保存失败:', e.message);
    return false;
  }
}

function newOrderId() {
  return 'ord_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// 一张空白订单。字段名刻意用扁平 camelCase：1b 做预填时直接按键名映射到各单据的 data。
function newOrder(seed) {
  var base = {
    id: newOrderId(),
    no: '',
    date: new Date().toISOString().slice(0, 10),
    buyerCompany: '', buyerContact: '', buyerAddress: '', buyerPhone: '', buyerEmail: '', buyerTaxId: '', buyerCountry: '',
    sellerCompany: '', sellerContact: '', sellerAddress: '', sellerPhone: '', sellerEmail: '', sellerTaxId: '',
    currency: 'USD',
    incoterm: 'FOB',
    paymentTerms: 'T/T 30% deposit',
    portOfLoading: '', portOfDischarge: '', countryOfOrigin: 'China', destinationCountry: '',
    items: [],
    note: '',
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  if (seed) {
    for (var k in seed) {
      if (k === 'items') base.items = seed.items || [];
      else if (k in base) base[k] = seed[k];
    }
  }
  return base;
}

function newOrderItem(seed) {
  var it = { description: '', hsCode: '', qty: '', unit: 'PCS', unitPrice: '', netWeight: '', grossWeight: '', marks: '', packages: '' };
  if (seed) for (var k in seed) if (k in it) it[k] = seed[k];
  return it;
}

function getOrder(id) {
  return loadOrders().orders.find(function (o) { return o.id === id; }) || null;
}

function upsertOrder(order) {
  var store = loadOrders();
  order.updatedAt = Date.now();
  var i = store.orders.findIndex(function (o) { return o.id === order.id; });
  if (i >= 0) store.orders[i] = order;
  else store.orders.unshift(order);
  saveOrders(store);
  return order;
}

function deleteOrder(id) {
  var store = loadOrders();
  store.orders = store.orders.filter(function (o) { return o.id !== id; });
  saveOrders(store);
}

// 明细合计：数量、金额。金额永远按 qty × unitPrice 现算，不信用户手填的值。
function orderTotals(order) {
  var qty = 0, amount = 0;
  (order && order.items || []).forEach(function (it) {
    var q = parseFloat(it.qty) || 0;
    var p = parseFloat(it.unitPrice) || 0;
    qty += q;
    amount += q * p;
  });
  return { qty: qty, amount: Math.round(amount * 100) / 100 };
}

function orderSummary(order) {
  var t = orderTotals(order);
  return {
    label: order.no || (order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ''),
    buyer: order.buyerCompany || '',
    amount: t.amount,
    qty: t.qty,
    currency: order.currency || 'USD'
  };
}

// 单据包：分两级。一级由订单直接开；二级要先有一级单据（见 DOC_CHAIN）。
var ORDER_DOC_TYPES = [
  { dt: 'proforma_invoice', page: 'proforma-invoice.html', labelZh: '形式发票', labelEn: 'Proforma Invoice', level: 1 },
  { dt: 'commercial_invoice', page: 'commercial-invoice.html', labelZh: '商业发票', labelEn: 'Commercial Invoice', level: 1 },
  { dt: 'packing_list', page: 'packing-list.html', labelZh: '装箱单', labelEn: 'Packing List', level: 1 },
  { dt: 'commercial_packing_list', page: 'commercial-packing-list.html', labelZh: '详细装箱单', labelEn: 'Packing List (Detail)', level: 1 },
  { dt: 'bill_of_lading', page: 'bill-of-lading.html', labelZh: '提单', labelEn: 'Bill of Lading', level: 2 },
  { dt: 'certificate_of_origin', page: 'certificate-of-origin.html', labelZh: '原产地证', labelEn: 'Certificate of Origin', level: 2 },
  { dt: 'insurance_policy', page: 'insurance-policy.html', labelZh: '保险单', labelEn: 'Insurance Policy', level: 2 },
  { dt: 'customs_declaration', page: 'customs-declaration.html', labelZh: '报关单', labelEn: 'Customs Declaration', level: 2 }
];

// ===== 订单 → 各单据的字段映射（阶段 C · 1b）=====
// 键是「单据里的 data 字段名」，值是「订单里的字段名」。
// 各单据的字段名实测来自 tests/_schema-baseline.json，不是猜的：
//   同一件事在不同单据里叫法不同（CI 用 shipperCompany，PI 用 sellerName，
//   CO 用 exporterName；明细里 qty/quantity、unitValue/unitPrice、
//   noOfPkgs/numberOfPkgs 全都不一样），所以必须一张表一页一页对。
var ORDER_FIELD_MAP = {
  proforma_invoice: {
    fields: {
      buyerCompany: 'buyerCompany', buyerName: 'buyerContact', buyerAddress: 'buyerAddress',
      buyerPhone: 'buyerPhone', buyerTaxId: 'buyerTaxId',
      sellerName: 'sellerCompany', sellerAddress: 'sellerAddress', sellerPhone: 'sellerPhone', sellerTaxId: 'sellerTaxId',
      poNo: 'no', currency: 'currency', paymentTerms: 'paymentTerms',
      destinationCountry: 'destinationCountry', countryOfExport: 'countryOfOrigin',
      dateOfIssue: 'date'
    },
    items: { description: 'description', hsCode: 'hsCode', qty: 'qty', unitOfMeasure: 'unit', unitPrice: 'unitPrice', marks: 'marks' }
  },
  commercial_invoice: {
    fields: {
      consigneeCompany: 'buyerCompany', consigneeName: 'buyerContact', consigneeAddress: 'buyerAddress',
      consigneePhone: 'buyerPhone', consigneeTaxId: 'buyerTaxId',
      shipperCompany: 'sellerCompany', shipperName: 'sellerContact', shipperAddress: 'sellerAddress',
      shipperPhone: 'sellerPhone', shipperTaxId: 'sellerTaxId',
      poNo: 'no', currency: 'currency', paymentTerms: 'paymentTerms',
      destinationCountry: 'destinationCountry', exportCountry: 'countryOfOrigin', dateOfExport: 'date'
    },
    items: {
      description: 'description', hsCode: 'hsCode', qty: 'qty', unitValue: 'unitPrice', unitOfMeasure: 'unit',
      noOfPkgs: 'packages', marks: 'marks', weight: 'grossWeight', typeOfPackaging: 'unit', countryOfOrigin: 'origin'
    }
  },
  packing_list: {
    fields: {
      consigneeCompany: 'buyerCompany', consigneeName: 'buyerContact', consigneeAddress: 'buyerAddress',
      consigneePhone: 'buyerPhone',
      shipperCompany: 'sellerCompany', shipperName: 'sellerContact', shipperAddress: 'sellerAddress', shipperPhone: 'sellerPhone',
      poNo: 'no', portOfLoading: 'portOfLoading', portOfDischarge: 'portOfDischarge',
      dateOfExport: 'date', invoiceNo: 'no'
    },
    items: {
      description: 'description', qty: 'qty', noOfPkgs: 'packages', netWeight: 'netWeight', grossWeight: 'grossWeight',
      measurement: 'measurement', marks: 'marks', unitOfMeasure: 'unit', typeOfPackaging: 'unit'
    }
  },
  commercial_packing_list: {
    fields: {
      consigneeCompany: 'buyerCompany', consigneeName: 'buyerContact', consigneeAddress: 'buyerAddress', consigneePhone: 'buyerPhone',
      shipperCompany: 'sellerCompany', shipperName: 'sellerContact', shipperAddress: 'sellerAddress', shipperPhone: 'sellerPhone',
      poNo: 'no', portOfLoading: 'portOfLoading', portOfDischarge: 'portOfDischarge',
      dateOfExport: 'date', invoiceNo: 'no', contractNo: 'no', shippingMark: 'marks'
    },
    items: {
      description: 'description', qtyPerPkg: 'qty', numberOfPkgs: 'packages',
      netWeightPerPkg: 'netWeight', grossWeightPerPkg: 'grossWeight',
      measurementCBM: 'measurement', unitOfMeasure: 'unit', typeOfPackaging: 'unit', specification: 'hsCode'
    }
  },
};

// ===== 两级单据链（阶段 C · 2 · 2026-11-30）=====
// 实务流程不是"订单直接开出所有单据"：
//   订单 ──> 形式发票 / 商业发票 / 装箱单 / 详细装箱单     （一级：订单的信息够用）
//          ──> 提单 / 原产地证 / 保险单 / 报关单            （二级：从发票和装箱单取数）
//
// 为什么必须分两级：二级单据的 invoiceNo、申报要素本来就来自发票。从订单取，
// 这些字段永远是空的，而用户看不出"为什么空"。实测按订单映射，原产地证和
// 报关单只能填 0 个字段（只有 invoiceNo 这类字段能对上发票）。
var DOC_CHAIN = {
  proforma_invoice:        { level: 1 },
  commercial_invoice:      { level: 1 },
  packing_list:            { level: 1 },
  commercial_packing_list: { level: 1 },
  bill_of_lading:          { level: 2, parents: ['commercial_invoice', 'packing_list'] },
  certificate_of_origin:   { level: 2, parents: ['commercial_invoice', 'packing_list'] },
  insurance_policy:        { level: 2, parents: ['commercial_invoice'] },
  customs_declaration:     { level: 2, parents: ['commercial_invoice', 'packing_list'] }
};

var DOC_PAGE = {
  proforma_invoice: 'proforma-invoice.html', commercial_invoice: 'commercial-invoice.html',
  packing_list: 'packing-list.html', commercial_packing_list: 'commercial-packing-list.html',
  bill_of_lading: 'bill-of-lading.html', certificate_of_origin: 'certificate-of-origin.html',
  insurance_policy: 'insurance-policy.html', customs_declaration: 'customs-declaration.html'
};

var DOC_LABEL = {
  commercial_invoice: { zh: '商业发票', en: 'Commercial Invoice' },
  packing_list:       { zh: '装箱单', en: 'Packing List' }
};

// 二级单据 ← 一级单据。写法 `目标字段: 'ci.源字段'` 或 `'pl.源字段'`
// （ci = 当前商业发票，pl = 当前装箱单）。
//
// 只映射**商业性**字段：当事人、品名、数量、唛头、重量、港口、船名。
// blNo / carrierName / voyageNo / bookingNo / noOfOriginals / premiumRate /
// declarantCode 这些运输与行政信息，订单和发票里都没有，任何映射都填不出来，
// 必须人工填 —— 生成时会明确告诉用户"还缺这几类"。
var DOC_TO_DOC = {
  bill_of_lading: {
    // 提单的 shipperName 是公司名、shipperContact 才是联系人，
    // 和商业发票 shipperCompany/shipperName 的分工正好相反，别照抄。
    fields: {
      shipperName: 'ci.shipperCompany', shipperContact: 'ci.shipperName',
      shipperAddress: 'ci.shipperAddress', shipperPhone: 'ci.shipperPhone',
      consigneeName: 'ci.consigneeCompany', consigneeContact: 'ci.consigneeName',
      consigneeAddress: 'ci.consigneeAddress', consigneePhone: 'ci.consigneePhone',
      // 通知方默认同收货人（实务里最常见），不对就手动改
      notifyPartyName: 'ci.consigneeCompany', notifyPartyContact: 'ci.consigneeName',
      notifyPartyAddress: 'ci.consigneeAddress', notifyPartyPhone: 'ci.consigneePhone',
      portOfLoading: 'pl.portOfLoading', portOfDischarge: 'pl.portOfDischarge',
      vessel: 'pl.vessel'
    },
    // 装船日期 shippedOnBoardDate 不映射：发票上的 dateOfExport 是出运/开票日期，
    // 和"实际装船日"在法律上不是同一天。
    items: {
      description: 'ci.description', marks: 'ci.marks',
      numberOfPkgs: 'pl.noOfPkgs', grossWeight: 'pl.grossWeight',
      measurement: 'pl.measurement', packagingType: 'pl.typeOfPackaging'
    }
  },
  certificate_of_origin: {
    fields: {
      consigneeName: 'ci.consigneeCompany', consigneeAddress: 'ci.consigneeAddress',
      consigneeCountry: 'ci.destinationCountry',
      exporterName: 'ci.shipperCompany', exporterAddress: 'ci.shipperAddress',
      exporterCountry: 'ci.exportCountry',
      countryOfOrigin: 'ci.exportCountry', destinationCountry: 'ci.destinationCountry',
      invoiceNo: 'ci.invoiceNo', dateOfExport: 'ci.dateOfExport',
      portOfLoading: 'pl.portOfLoading', portOfDischarge: 'pl.portOfDischarge', vessel: 'pl.vessel'
    },
    items: {
      description: 'ci.description', hsCode: 'ci.hsCode', quantity: 'ci.qty',
      marks: 'ci.marks', numberOfPkgs: 'pl.noOfPkgs', grossWeight: 'pl.grossWeight'
    }
  },
  insurance_policy: {
    // 被保险人是买方、受益人是卖方（CIF 下的常见配置）。
    // 保单金额不代算：CIF 110% 是惯例但各家合同不同，宁可留空让导出的
    // 「保单金额为空」体检提醒，也不替用户编一个数。
    fields: {
      insuredName: 'ci.consigneeCompany', insuredAddress: 'ci.consigneeAddress',
      beneficiaryName: 'ci.shipperCompany', beneficiaryAddress: 'ci.shipperAddress',
      invoiceNo: 'ci.invoiceNo', currency: 'ci.currency',
      voyageFrom: 'pl.portOfLoading', voyageTo: 'pl.portOfDischarge', vessel: 'pl.vessel'
    },
    items: {
      description: 'ci.description', hsCode: 'ci.hsCode',
      quantity: 'ci.qty', marks: 'ci.marks', numberOfPkgs: 'pl.noOfPkgs'
    }
  },
  customs_declaration: {
    fields: {
      shipperName: 'ci.shipperCompany', consigneeName: 'ci.consigneeCompany',
      invoiceNo: 'ci.invoiceNo', currency: 'ci.currency', paymentTerms: 'ci.paymentTerms',
      dateOfExport: 'ci.dateOfExport', declaration: 'ci.declaration', vessel: 'pl.vessel'
    },
    items: {
      description: 'ci.description', hsCode: 'ci.hsCode', quantity: 'ci.qty',
      unitOfMeasure: 'ci.unitOfMeasure', unitPrice: 'ci.unitValue',
      totalAmount: 'ci.totalValue', originCountry: 'ci.countryOfOrigin'
    }
  }
};

// 二级单据能取数的来源（前缀 → 单据类型）
var DOC_SRC_PREFIX = { ci: 'commercial_invoice', pl: 'packing_list' };

// 从底稿（发票 + 装箱单）生成预填包。父单据不存在时 missing 里会列出缺哪些。
function buildDocPrefillFromSources(dt) {
  var chain = DOC_CHAIN[dt];
  var map = DOC_TO_DOC[dt];
  if (!chain || chain.level !== 2 || !map) return null;
  var isBlank = function (v) { return v === '' || v === undefined || v === null; };

  var cache = {};
  function src(prefix) {
    if (!(prefix in cache)) {
      var pdt = DOC_SRC_PREFIX[prefix];
      cache[prefix] = (pdt && typeof loadDocData === 'function') ? loadDocData(pdt) : null;
    }
    return cache[prefix];
  }

  var missing = [], missingLabels = [];
  chain.parents.forEach(function (p) {
    var d = (typeof loadDocData === 'function') ? loadDocData(p) : null;
    if (!d) {
      missing.push(p);
      missingLabels.push(DOC_LABEL[p] ? DOC_LABEL[p].zh : p);
    }
  });

  var fields = {};
  for (var key in map.fields) {
    var parts = String(map.fields[key]).split('.');
    var d = src(parts[0]);
    if (!d) continue;
    var v = d[parts[1]];
    if (isBlank(v)) continue;
    fields[key] = v;
  }

  // 明细以上级明细行为基准（优先发票：它有单价和 HS 编码），逐行按映射取
  var ci = src('ci'), pl = src('pl');
  var rows = (ci && ci.items && ci.items.length) ? ci.items
    : (pl && pl.items && pl.items.length) ? pl.items : [];
  var items = rows.map(function (row, i) {
    var o = {};
    for (var ik in map.items) {
      var p2 = String(map.items[ik]).split('.');
      var d2 = src(p2[0]);
      if (!d2) continue;
      var r = (d2.items || [])[i];
      var iv = r ? r[p2[1]] : '';
      if (!isBlank(iv)) o[ik] = iv;
    }
    return o;
  }).filter(function (o) { return Object.keys(o).length > 0; });

  return {
    fields: fields, items: items,
    missing: missing, missingLabels: missingLabels,
    sources: chain.parents.slice()
  };
}

// 「用底稿开单」：写一次性 key，带 ?src=1 跳到目标页面
function startDocFromSources(dt) {
  var built = buildDocPrefillFromSources(dt);
  if (!built || built.missing.length) return false;
  built.at = Date.now();
  built.refs = {};
  built.sources.forEach(function (p) {
    var d = (typeof loadDocData === 'function') ? loadDocData(p) : null;
    built.refs[p] = (d && typeof getDocRef === 'function') ? getDocRef(p, d) : '';
  });
  try {
    localStorage.setItem(userKey('src_prefill_' + dt), JSON.stringify(built));
  } catch (e) {
    console.warn('[TRADE_doc] 底稿预填写入失败:', e.message);
    return false;
  }
  location.href = DOC_PAGE[dt] + '?src=1';
  return true;
}

// 生成预填包：只带订单里真有值的字段，空字段一律不带（否则会把单据里已有的内容清空）
function buildOrderPrefill(order, dt) {
  var map = ORDER_FIELD_MAP[dt];
  if (!map) return null;
  var isBlank = function (v) { return v === '' || v === undefined || v === null; };
  var fields = {};
  for (var k in map.fields) {
    var v = order[map.fields[k]];
    if (!isBlank(v)) fields[k] = v;
  }
  var items = (order.items || []).map(function (it) {
    var o = {};
    for (var ik in map.items) {
      var iv = it[map.items[ik]];
      if (!isBlank(iv)) o[ik] = iv;
    }
    return o;
  }).filter(function (o) { return Object.keys(o).length > 0; });
  return { fields: fields, items: items };
}

// 「用这个订单开单」：把预填包写进一次性 key，然后带着 order= 跳到目标页面
function startOrderDoc(order, dt, page) {
  var prefill = buildOrderPrefill(order, dt);
  if (!prefill) return false;
  prefill.orderId = order.id;
  prefill.orderNo = order.no || '';
  prefill.createdAt = Date.now();
  try {
    localStorage.setItem(userKey('order_prefill_' + dt), JSON.stringify(prefill));
  } catch (e) {
    console.warn('[TRADE_doc] 订单预填写入失败:', e.message);
    return false;
  }
  location.href = page + '?order=' + encodeURIComponent(order.id);
  return true;
}

// ===== 单据 → 订单回写（阶段 C · 1c）=====
// 语义（产品决定，写在 CLAUDE.md 硬约束里）：
//   生成 = 快照。用订单填出来的单据是一份副本，订单之后怎么改都不影响它；
//   反过来要把单据里的改动带回订单，必须由人点「回写订单」，没有自动同步。
// 两个刻意的保守规则：
//   1) 空值一律不写 —— 回写是补充订单主数据，不是用一张没填完的单据去清空它；
//   2) 明细只在行数一致时按序号回写 —— 行数不同说明结构已经变了，
//      按序号硬套会把货物品名和数量错位，这种宁可不动。
function applyDocToOrder(orderId, dt, docData) {
  // 二级单据没有订单语义：它的数来自发票/装箱单，回写订单只会把两套数据搞乱
  if (DOC_CHAIN[dt] && DOC_CHAIN[dt].level === 2) return { derived: true };
  var order = getOrder(orderId);
  if (!order) return { missing: true };
  var map = ORDER_FIELD_MAP[dt];
  if (!map || !docData) return { noMap: true };

  var updated = [], blanks = 0, unchanged = 0;
  for (var docKey in map.fields) {
    var orderKey = map.fields[docKey];
    var v = docData[docKey];
    if (v === undefined || v === null || String(v).trim() === '') { blanks++; continue; }
    if (String(order[orderKey] === undefined ? '' : order[orderKey]) === String(v)) { unchanged++; continue; }
    order[orderKey] = v;
    updated.push(orderKey);
  }

  var docItems = docData.items || [];
  var orderItems = order.items || [];
  var itemsSynced = false, itemsSkipped = 0;
  if (docItems.length && docItems.length === orderItems.length) {
    docItems.forEach(function (di, i) {
      var oi = orderItems[i];
      for (var docKey2 in map.items) {
        var ok = map.items[docKey2];
        var iv = di[docKey2];
        if (iv === undefined || iv === null || String(iv).trim() === '') continue;
        if (String(oi[ok] === undefined ? '' : oi[ok]) === String(iv)) continue;
        oi[ok] = iv;
        itemsSynced = true;
      }
    });
  } else if (docItems.length) {
    itemsSkipped = docItems.length;   // 行数不一致，整块明细不回写
  }

  if (updated.length || itemsSynced) upsertOrder(order);
  return {
    updated: updated,
    itemsSynced: itemsSynced,
    itemsSkipped: itemsSkipped,
    blanks: blanks,
    unchanged: unchanged,
    order: order
  };
}

// ===== 示例订单（和 19 个单据页的「加载示例」对齐）=====
// 用途：新用户点一下就能看到"一张订单该填成什么样"，
// 也方便试单据包 / 预填 / 回写这些链路，不用手搓数据。
// 数值刻意保持自洽：1000 × 3.50 + 500 × 2.20 = 4600.00；
// 件数 50 + 20 = 70，毛重 820 + 310，净重 760 + 285（毛重都大于净重，
// 否则导出体检会直接报"毛重 < 净重"，用户会以为示例是错的）。
function sampleOrder(isZh) {
  return newOrder({
    no: 'PO-2026-042',
    date: '2026-11-30',
    buyerCompany: 'ABC Trading Co., Ltd.',
    buyerContact: isZh ? '约翰·史密斯' : 'John Smith',
    buyerAddress: isZh ? '美国纽约市第五大道 456 号' : '456 Fifth Avenue, New York, NY 10001, USA',
    buyerPhone: '+1 212 555 0123',
    buyerEmail: 'john.smith@abctrading.com',
    buyerTaxId: 'US-EIN-123456789',
    buyerCountry: 'United States',
    sellerCompany: 'Ningbo Export Co., Ltd.',
    sellerContact: isZh ? '李伟' : 'Li Wei',
    sellerAddress: isZh ? '中国浙江省宁波市北仑区港区路 1 号' : 'No.1 Port Road, Beilun District, Ningbo, Zhejiang, China',
    sellerPhone: '+86 574 8888 1234',
    sellerEmail: 'li.wei@nbexport.cn',
    sellerTaxId: '91330200XXXXXXXXXX',
    currency: 'USD',
    incoterm: 'FOB',
    paymentTerms: 'T/T 30% deposit, balance against B/L copy',
    portOfLoading: 'Ningbo',
    portOfDischarge: 'Los Angeles',
    countryOfOrigin: 'China',
    destinationCountry: 'United States',
    note: isZh ? '示例数据：一个 40HQ 柜，唛头 ABC/NYC，可直接改。' : 'Sample data: one 40HQ container, marks ABC/NYC. Edit freely.',
    items: [
      newOrderItem({
        description: isZh ? '不锈钢水杯 - 500ml' : 'Stainless Steel Mug - 500ml',
        hsCode: '7323.93', qty: '1000', unit: 'PCS', unitPrice: '3.50',
        packages: '50', grossWeight: '820', netWeight: '760', marks: 'ABC/NYC'
      }),
      newOrderItem({
        description: isZh ? '帆布袋 - 加厚' : 'Canvas Tote Bag',
        hsCode: '4202.92', qty: '500', unit: 'PCS', unitPrice: '2.20',
        packages: '20', grossWeight: '310', netWeight: '285', marks: 'ABC/NYC'
      })
    ]
  });
}

// 编辑器里是不是已经有内容（决定加载示例要不要先确认）
function orderHasContent(o) {
  if (!o) return false;
  if (o.no && o.no.trim()) return true;
  if (o.buyerCompany && o.buyerCompany.trim()) return true;
  if (o.sellerCompany && o.sellerCompany.trim()) return true;
  var items = o.items || [];
  return items.some(function (it) {
    for (var k in it) { if (it[k] !== undefined && it[k] !== null && String(it[k]).trim() !== '') return true; }
    return false;
  });
}

// ===== F1：整套单据（阶段 F · 2026-12）=====
// 一次把 8 张单据生成出来：一级从订单取数，二级从**本次生成的**商业发票 + 装箱单取数。
//
// 两条安全规则（写进 CLAUDE.md 硬约束 18）：
//   1) 默认**不覆盖**已有单据 —— 生成 = 快照，覆盖是破坏性操作，必须由人显式选「重新生成（覆盖）」；
//   2) 二级单据必须在 CI/PL 落盘之后再生，否则读到的是上一次的底稿（或根本读不到）。
function bundleDocEntries(order) {
  return ORDER_DOC_TYPES.map(function (d) {
    var data = (typeof loadDocData === 'function') ? loadDocData(d.dt) : null;
    return {
      dt: d.dt, page: d.page, labelZh: d.labelZh, labelEn: d.labelEn,
      level: d.level, exists: !!data, data: data
    };
  });
}

// 把预填包合并进该单据的默认结构：明细按单据自己的列重建行，再交给 autoCalcItem
function mergePrefillIntoDoc(dt, prefill, meta) {
  var doc = getDefaultDoc(dt);
  var fields = (prefill && prefill.fields) || {};
  for (var k in fields) doc[k] = fields[k];

  var items = (prefill && prefill.items) || [];
  if (items.length) {
    var base = (doc.items && doc.items.length) ? doc.items[0] : {};
    doc.items = items.map(function (it) {
      var row = {};
      for (var bk in base) row[bk] = '';
      for (var ik in it) row[ik] = it[ik];
      return row;
    });
    if (typeof autoCalcItem === 'function') doc.items.forEach(function (it) { autoCalcItem(dt, it); });
  }

  for (var mk in (meta || {})) doc[mk] = meta[mk];
  return doc;
}

// 单据编号兜底：订单里没有单独的发票号字段，而 PL/CPL 的 invoiceNo 本来就映射 order.no。
// 批量生成时，一级单据的发票号/形式发票号为空就用订单号补上 —— 否则整套里发票、原产地证、
// 保险单、报关单的号码全空，导出体检会一路报「发票号码为空」，等于没生成。
function applyNumberFallback(doc, order) {
  if (!order || !order.no) return;
  if ('invoiceNo' in doc && !doc.invoiceNo) doc.invoiceNo = order.no;
  if ('proformaInvoiceNo' in doc && !doc.proformaInvoiceNo) doc.proformaInvoiceNo = order.no;
}

function generateOrderBundle(order, opts) {
  opts = opts || {};
  var overwrite = !!opts.overwrite;
  var result = { generated: [], skipped: [], failed: [], docs: {} };
  var entries = bundleDocEntries(order);

  function saveOne(dt, prefill, meta, prepare) {
    try {
      var doc = mergePrefillIntoDoc(dt, prefill, meta);
      if (typeof prepare === 'function') prepare(doc);
      saveDocData(dt, doc);
      var check = loadDocData(dt);          // 写后复核：配额满时 saveDocData 只 warn 不抛
      if (!check) { result.failed.push({ dt: dt, reason: 'save-failed' }); return false; }
      result.generated.push(dt);
      result.docs[dt] = check;
      return true;
    } catch (e) {
      result.failed.push({ dt: dt, reason: (e && e.message) || 'error' });
      return false;
    }
  }

  // 一级：订单直接开
  entries.filter(function (e) { return e.level === 1; }).forEach(function (e) {
    if (e.exists && !overwrite) { result.skipped.push(e.dt); return; }
    var prefill = buildOrderPrefill(order, e.dt);
    if (!prefill) { result.failed.push({ dt: e.dt, reason: 'no-mapping' }); return; }
    saveOne(e.dt, prefill, {
      _orderId: order.id, _orderNo: order.no || '', _orderAt: Date.now()
    }, function (doc) { applyNumberFallback(doc, order); });
  });

  // 二级：从「当前商业发票 + 装箱单」派生（此时读到的是刚写入的那两份）
  entries.filter(function (e) { return e.level === 2; }).forEach(function (e) {
    if (e.exists && !overwrite) { result.skipped.push(e.dt); return; }
    var built = buildDocPrefillFromSources(e.dt);
    if (!built) { result.failed.push({ dt: e.dt, reason: 'no-mapping' }); return; }
    if (built.missing && built.missing.length) {
      result.failed.push({ dt: e.dt, reason: 'missing-parents' });
      return;
    }
    var refs = {};
    (built.sources || []).forEach(function (p) {
      var pd = loadDocData(p);
      refs[p] = (pd && typeof getDocRef === 'function') ? getDocRef(p, pd) : '';
    });
    saveOne(e.dt, built, {
      _srcDocs: built.sources || [], _srcRefs: refs, _srcAt: Date.now()
    });
  });

  return result;
}

