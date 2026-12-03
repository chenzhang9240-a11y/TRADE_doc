// TRADE_doc Service Worker —— 让"纯本地、离线可用"名副其实
// 策略：同源 GET 先读缓存、没命中再走网络并回填；外网请求（汇率/IP 探测）完全不拦。
// 改站点内容时记得把 VERSION 加一，否则用户会一直看到旧缓存。
var VERSION = 'trade_doc_v22';
var CACHE = VERSION;
var ASSETS = [
  './beneficiary-certificate.html',
  './bill-of-lading.html',
  './certificate-of-origin.html',
  './commercial-invoice.html',
  './commercial-packing-list.html',
  './commercial-quotation.html',
  './cost-estimation.html',
  './currency-converter.html',
  './customs-declaration.html',
  './fumigation-certificate.html',
  './index.html',
  './inspection-certificate.html',
  './insurance-policy.html',
  './invoice-number.html',
  './packing-list.html',
  './payment-calculator.html',
  './proforma-invoice.html',
  './shipper-letter-instruction.html',
  './shipping-mark.html',
  './trade-contract.html',
  './orders.html',
  './orders.js',
  './storage.html',
  './storage.js',
  './doc-engine.js',
  './schema-commercial-invoice.js',
  './schema-packing-list.js',
  './schema-proforma-invoice.js',
  './schema-commercial-packing-list.js',
  './schema-commercial-quotation.js',
  './schema-trade-contract.js',
  './schema-insurance-policy.js',
  './schema-certificate-of-origin.js',
  './schema-customs-declaration.js',
  './schema-beneficiary-certificate.js',
  './schema-fumigation-certificate.js',
  './schema-inspection-certificate.js',
  './schema-bill-of-lading.js',
  './schema-shipper-letter-instruction.js',
  './common.css',
  './common.js',
  './excel-export.js',
  './exceljs.bundle.min.js',
  './html2pdf.bundle.min.js',
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      // 单个资源失败不该让整个 SW 装不上
      return Promise.all(ASSETS.map(function (u) {
        return c.add(u).catch(function () { console.warn('[SW] 预缓存失败:', u); });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;   // 汇率 / IP 探测走网络，不进缓存

  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        // 导航请求失败时退回首页，其它资源就让它失败
        if (req.mode === 'navigate') return caches.match('./index.html');
        return Response.error();
      });
    })
  );
});
