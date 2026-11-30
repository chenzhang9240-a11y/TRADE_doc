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

// 单据包：一份订单通常要开这些单据。1b 会给每项补「已生成/未生成」状态。
var ORDER_DOC_TYPES = [
  { dt: 'proforma_invoice', page: 'proforma-invoice.html', labelZh: '形式发票', labelEn: 'Proforma Invoice' },
  { dt: 'commercial_invoice', page: 'commercial-invoice.html', labelZh: '商业发票', labelEn: 'Commercial Invoice' },
  { dt: 'commercial_packing_list', page: 'commercial-packing-list.html', labelZh: '详细装箱单', labelEn: 'Packing List (Detail)' },
  { dt: 'packing_list', page: 'packing-list.html', labelZh: '装箱单', labelEn: 'Packing List' },
  { dt: 'bill_of_lading', page: 'bill-of-lading.html', labelZh: '提单', labelEn: 'Bill of Lading' },
  { dt: 'certificate_of_origin', page: 'certificate-of-origin.html', labelZh: '原产地证', labelEn: 'Certificate of Origin' },
  { dt: 'insurance_policy', page: 'insurance-policy.html', labelZh: '保险单', labelEn: 'Insurance Policy' },
  { dt: 'customs_declaration', page: 'customs-declaration.html', labelZh: '报关单', labelEn: 'Customs Declaration' }
];
