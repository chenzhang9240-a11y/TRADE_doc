// 数据管理页（阶段 F2 · 2026-12）
//
// 目标：localStorage 里的单据 / 历史快照 / 订单 / 模板不再是黑盒。
// 边界（写进 CLAUDE.md 硬约束 19）：
//   - 删除当前单据必须成组删 doc_data + doc_meta；历史默认保留，只有显式选择才删；
//   - 订单 / 模板 / 汇率缓存 / 设置永远不随单据删除；
//   - 恢复快照只覆盖当前数据，不删除快照。
var appLang = getLang();
var expandedDt = null;

function t(zh, en) { return appLang === 'zh' ? zh : en; }
function e2(v) { return esc(v === null || v === undefined ? '' : v); }

function fmtTime(ts) {
  if (!ts) return '—';
  try {
    return new Date(ts).toLocaleString(appLang === 'zh' ? 'zh-CN' : 'en-US', {
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
    });
  } catch (err) { return new Date(ts).toLocaleString(); }
}

function pageNav() {
  return '<nav class="global-nav">'
    + '<div class="nav-left"><a href="index.html" class="logo">TRADE_OS v2.1</a>'
    + '<div class="breadcrumb">/ <span>' + t('数据管理', 'Data Manager') + '</span></div></div>'
    + '<div class="nav-right">'
    + '<a href="index.html" class="nav-item">' + t('工作台', 'Workspace') + '</a>'
    + '<a href="orders.html" class="nav-item">' + t('订单', 'Orders') + '</a>'
    + '<button class="nav-btn" onclick="toggleLang();location.reload()">' + (appLang === 'zh' ? 'EN' : '中文') + '</button>'
    + '</div></nav>';
}

function button(act, label, cls, attrs) {
  return '<button class="btn ' + (cls || 'btn-secondary') + ' btn-sm" data-act="' + act + '"'
    + (attrs || '') + '>' + e2(label) + '</button>';
}

function renderStats(r) {
  var items = [
    [t('单据', 'Documents'), r.docCount, t('有数据', 'with data')],
    [t('历史快照', 'Snapshots'), r.snapshotCount, t('可恢复', 'restorable')],
    [t('订单', 'Orders'), r.orderCount, t('主数据', 'master data')],
    [t('模板', 'Templates'), r.templateCount, t('自定义', 'custom')]
  ];
  return '<div class="st-stats">' + items.map(function (it) {
    return '<div class="st-stat"><b>' + it[1] + '</b><span class="st-muted">' + it[0] + ' · ' + it[2] + '</span></div>';
  }).join('') + '</div>';
}

function renderCategories(r) {
  var rows = STORAGE_CATEGORY_ORDER.map(function (key) {
    var c = r.categories[key];
    if (!c || (!c.count && key !== 'documents')) return '';
    var pct = r.totalBytes ? (c.bytes / r.totalBytes * 100) : 0;
    var label = STORAGE_CATEGORY_LABELS[key] ? STORAGE_CATEGORY_LABELS[key][appLang === 'zh' ? 'zh' : 'en'] : key;
    return '<tr><td>' + e2(label) + '</td><td class="num">' + c.count + '</td>'
      + '<td class="num">' + formatBytes(c.bytes) + '</td><td class="num">' + pct.toFixed(1) + '%</td></tr>';
  }).join('');
  return '<table class="st-cats"><thead><tr><th>' + t('分类', 'Category') + '</th><th class="num">'
    + t('条数', 'Keys') + '</th><th class="num">' + t('占用', 'Size') + '</th><th class="num">'
    + t('占比', 'Share') + '</th></tr></thead><tbody>' + rows + '</tbody></table>';
}

function renderOverview(r) {
  var pct = Math.min(100, r.percent || 0);
  var danger = pct >= 80;
  var h = '<div class="section-card st-card">'
    + '<div class="st-overview"><div><div class="form-label">' + t('已用存储（估算）', 'Estimated usage') + '</div>'
    + '<div class="st-total">' + formatBytes(r.totalBytes) + '</div></div>'
    + '<div class="st-muted" style="text-align:right;">' + t('按浏览器常见 5 MB 上限估算', 'Against an assumed 5 MB browser limit')
    + '<br>' + pct.toFixed(1) + '%</div></div>'
    + '<div class="st-bar" role="progressbar" aria-valuenow="' + Math.round(pct) + '" aria-valuemin="0" aria-valuemax="100">'
    + '<div class="st-bar-fill' + (danger ? ' danger' : '') + '" style="width:' + pct.toFixed(1) + '%"></div></div>';
  if (danger) {
    h += '<div class="st-warn">' + t('存储接近上限，建议先清理历史快照或不再需要的旧单据。',
      'Storage is near the limit. Clean up snapshots or documents you no longer need.') + '</div>';
  }
  h += renderStats(r) + renderCategories(r) + '</div>';
  return h;
}

function renderActions(r) {
  return '<div class="section-card st-card"><h3 style="margin-top:0;">' + t('维护', 'Maintenance') + '</h3>'
    + '<div class="st-actions">'
    + button('backup', t('导出完整备份', 'Export full backup'))
    + button('restore', t('恢复备份', 'Restore backup'))
    + button('purge-prefills', t('清理一次性预填', 'Clean prefills') + '（' + r.prefillKeys.length + '）')
    + button('clear-all-history', t('清空全部历史', 'Clear all snapshots') + '（' + r.snapshotCount + '）')
    + button('delete-all-docs', t('删除全部单据', 'Delete all documents'), 'btn-danger')
    + '</div>'
    + '<div class="st-tip">' + t('删除单据不会影响订单、模板、汇率缓存和设置；完整备份可通过「恢复备份」全量还原（会覆盖当前数据）。',
      'Deleting documents never touches orders, templates, FX cache or settings. A full backup can be restored, which overwrites current data.') + '</div>'
    + '</div>';
}

function renderSnapPanel(d) {
  var snaps = loadSnapshots(d.dt);
  var h = '<div class="st-snap-head"><span>' + t('历史快照', 'Snapshots') + ' · ' + snaps.length + '</span>'
    + (snaps.length ? button('clear-doc-history', t('清空该单据历史', 'Clear this document\'s history'), 'btn-secondary', ' data-dt="' + d.dt + '"') : '')
    + '</div>';
  if (!snaps.length) {
    return h + '<div class="st-muted">' + t('还没有历史快照。导出 PDF / Excel 时会自动生成，每类最多保留 50 条。',
      'No snapshots yet. They are created when you export PDF or Excel, up to 50 per document type.') + '</div>';
  }
  h += '<table class="st-snap-table"><thead><tr><th>' + t('时间', 'Time') + '</th><th>' + t('编号', 'Reference')
    + '</th><th>' + t('大小', 'Size') + '</th><th>' + t('操作', 'Actions') + '</th></tr></thead><tbody>';
  snaps.forEach(function (s) {
    var bytes = getStorageBytes('', JSON.stringify(s));
    var when = Date.parse(s.exportedAt) || s._createdAt || 0;
    h += '<tr><td>' + e2(fmtTime(when)) + '</td><td>' + e2(s.ref || s.label || '—') + '</td><td>' + formatBytes(bytes) + '</td>'
      + '<td class="acts">'
      + button('preview-snap', t('预览', 'Preview'), 'btn-primary', ' data-dt="' + d.dt + '" data-id="' + s.id + '"')
      + button('view-snap', t('JSON', 'JSON'), 'btn-secondary', ' data-dt="' + d.dt + '" data-id="' + s.id + '"')
      + button('restore-snap', t('恢复为当前', 'Restore'), 'btn-secondary', ' data-dt="' + d.dt + '" data-id="' + s.id + '"')
      + button('export-snap', t('导出', 'Export'), 'btn-secondary', ' data-dt="' + d.dt + '" data-id="' + s.id + '"')
      + button('delete-snap', t('删除', 'Delete'), 'btn-danger', ' data-dt="' + d.dt + '" data-id="' + s.id + '"')
      + '</td></tr>';
  });
  return h + '</tbody></table>';
}

function renderDocs(r) {
  var hasAny = r.docCount > 0;
  var h = '<div class="section-card st-card"><h3 style="margin-top:0;">' + t('单据', 'Documents')
    + ' <span class="st-muted">（' + r.docs.length + '）</span></h3>';
  if (!hasAny) {
    h += '<div class="st-empty">' + t('还没有保存过单据。先建一张订单或单据，保存后会出现在这里。',
      'No documents saved yet. Create an order or a document and it will show up here.') + '</div>';
  }
  h += '<div class="st-table-wrap"><table class="st-table"><thead><tr>'
    + '<th>' + t('单据', 'Document') + '</th><th>' + t('编号 / 摘要', 'Reference') + '</th>'
    + '<th>' + t('最后保存', 'Last saved') + '</th><th>' + t('数据', 'Size') + '</th>'
    + '<th>' + t('历史', 'History') + '</th><th>' + t('操作', 'Actions') + '</th>'
    + '</tr></thead><tbody>';

  r.docs.forEach(function (d) {
    var has = d.dataBytes > 0;
    var title = appLang === 'zh' ? d.titleZh : d.title;
    var ref = d.ref || d.summary || '—';
    h += '<tr data-dt="' + d.dt + '"' + (has ? '' : ' class="st-row-empty"') + '>'
      + '<td><a href="' + e2(d.page) + '">' + e2(title) + '</a><div class="st-muted">' + e2(d.dt) + '</div></td>'
      + '<td>' + e2(ref) + '</td>'
      + '<td>' + (has ? e2(fmtTime(d.savedAt)) : '—') + '</td>'
      + '<td>' + (has ? formatBytes(d.dataBytes) : '<span class="st-muted">' + t('未保存', 'not saved') + '</span>') + '</td>'
      + '<td>' + (d.snapshotCount
        ? '<button class="st-link" data-act="toggle-history" data-dt="' + d.dt + '">' + d.snapshotCount + ' 条 · ' + formatBytes(d.snapshotBytes) + '</button>'
        : '—') + '</td>'
      + '<td><div class="st-row-actions">'
      + '<a class="btn btn-secondary btn-sm" href="' + e2(d.page) + '">' + t('打开', 'Open') + '</a>'
      + (has ? button('export-doc', t('导出', 'Export'), 'btn-secondary', ' data-dt="' + d.dt + '"') : '')
      + (has ? button('delete-doc', t('删除', 'Delete'), 'btn-danger', ' data-dt="' + d.dt + '"') : '')
      + '</div></td></tr>';
    if (expandedDt === d.dt) {
      h += '<tr class="st-snap-row"><td colspan="6">' + renderSnapPanel(d) + '</td></tr>';
    }
  });

  h += '</tbody></table></div></div>';
  return h;
}

function render() {
  var r = getStorageReport();
  var h = pageNav() + '<div class="st-wrap">'
    + '<div class="st-head"><h1>' + t('数据管理', 'Data Manager') + '</h1>'
    + '<div class="st-muted">' + t('所有数据只存在这台浏览器的 localStorage 里。这里可以查看、导出、恢复或删除。',
      'Everything lives in this browser\'s localStorage. View, export, restore or delete it here.') + '</div></div>'
    + renderOverview(r) + renderActions(r) + renderDocs(r)
    + '<div class="st-muted" style="text-align:center;margin-top:8px;">'
    + t('历史快照在导出 PDF / Excel 时自动生成，每类单据最多保留 50 条。', 'Snapshots are created on PDF/Excel export, up to 50 per document type.')
    + '</div></div>';
  document.getElementById('storage-app').innerHTML = h;
}

// ===== 弹窗 =====
var _escHandler = null;

function closeModal() {
  var m = document.getElementById('st-modal');
  if (m && m.parentNode) m.parentNode.removeChild(m);
  if (_escHandler) { document.removeEventListener('keydown', _escHandler); _escHandler = null; }
}

function openModal(opts) {
  closeModal();
  var mask = document.createElement('div');
  mask.className = 'st-mask';
  mask.id = 'st-modal';
  mask.innerHTML = '<div class="st-modal" role="dialog" aria-modal="true" aria-label="' + e2(opts.title) + '">'
    + '<div class="st-modal-head">' + e2(opts.title) + '</div>'
    + '<div class="st-modal-body">' + opts.body + '</div>'
    + '<div class="st-modal-actions">'
    + '<button class="btn btn-secondary btn-sm" data-modal="cancel">' + e2(opts.cancelText || t('取消', 'Cancel')) + '</button>'
    + (opts.confirmText ? '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + ' btn-sm" data-modal="confirm">'
      + e2(opts.confirmText) + '</button>' : '')
    + '</div></div>';
  document.body.appendChild(mask);

  mask.addEventListener('click', function (ev) {
    if (ev.target === mask) { closeModal(); return; }
    var btn = ev.target.closest('[data-modal]');
    if (!btn) return;
    if (btn.getAttribute('data-modal') === 'cancel') { closeModal(); return; }
    if (opts.onConfirm && opts.onConfirm() === false) return;
    closeModal();
  });
  _escHandler = function (ev) { if (ev.key === 'Escape') closeModal(); };
  document.addEventListener('keydown', _escHandler);
}

function showJsonModal(title, data) {
  var text = JSON.stringify(data, null, 2);
  var truncated = text.length > 40000;
  if (truncated) text = text.slice(0, 40000) + '\n\n…（已截断，导出后可看完整内容 / truncated — export for full content）';
  openModal({
    title: title,
    cancelText: t('关闭', 'Close'),
    body: '<pre class="st-json">' + e2(text) + '</pre>'
  });
}

// ===== 动作 =====
function docOf(r, dt) {
  return r.docs.filter(function (d) { return d.dt === dt; })[0] || null;
}

function doExportDoc(dt) {
  var data = loadDocData(dt);
  if (!data) { showToast(t('这张单据没有数据', 'No data for this document'), 'warn'); return; }
  var meta = getDocMeta(dt);
  exportJsonFile('TRADE_doc_' + dt + '_' + (getDocRef(dt, data) || 'draft') + '.json', {
    version: 1, exportedAt: new Date().toISOString(), docType: dt,
    savedAt: meta && meta.savedAt ? meta.savedAt : 0, data: data
  });
  showToast(t('已导出单据 JSON', 'Document exported'));
}

function doDeleteDoc(dt, r) {
  var d = docOf(r, dt);
  if (!d) return;
  var title = appLang === 'zh' ? d.titleZh : d.title;
  var body = '<p>' + t('删除「', 'Delete "') + e2(title) + t('」的本地存储：', '" from local storage:') + '</p>'
    + '<label class="st-radio"><input type="radio" name="st-del-mode" value="keep" checked>'
    + '<span>' + t('只删当前数据（保留 ' + d.snapshotCount + ' 条历史，之后可恢复）',
      'Current data only (keep ' + d.snapshotCount + ' snapshots, restorable)') + '</span></label>'
    + '<label class="st-radio"><input type="radio" name="st-del-mode" value="all">'
    + '<span>' + t('数据 + 历史一起删（约 ' + formatBytes(d.dataBytes + d.metaBytes + d.snapshotBytes) + '）',
      'Data + history (about ' + formatBytes(d.dataBytes + d.metaBytes + d.snapshotBytes) + ')') + '</span></label>';
  openModal({
    title: t('删除单据', 'Delete document'),
    body: body,
    confirmText: t('删除', 'Delete'),
    danger: true,
    onConfirm: function () {
      var picked = document.querySelector('input[name="st-del-mode"]:checked');
      var includeHistory = picked && picked.value === 'all';
      var freed = deleteDocStorage(dt, { includeHistory: includeHistory });
      expandedDt = null;
      render();
      showToast(t('已删除「' + title + '」，释放 ' + formatBytes(freed), 'Deleted "' + title + '", freed ' + formatBytes(freed)));
    }
  });
}

function doExportSnap(dt, id) {
  var snaps = loadSnapshots(dt);
  var snap = snaps.filter(function (s) { return s.id === id; })[0];
  if (!snap) return;
  exportJsonFile('TRADE_doc_' + dt + '_' + (snap.ref || 'snapshot') + '.json', snap);
  showToast(t('已导出快照 JSON', 'Snapshot exported'));
}

function doRestoreSnap(dt, id) {
  if (!confirm(t('把这条快照恢复为当前单据？当前内容会被覆盖（快照本身保留）。',
    'Restore this snapshot as the current document? Current content will be overwritten; the snapshot is kept.'))) return;
  var res = restoreSnapshotToDoc(dt, id);
  if (!res.ok) { showToast(t('恢复失败', 'Restore failed'), 'warn'); return; }
  render();
  showToast(t('已恢复为当前单据，点「打开」查看', 'Restored — open the document to review'));
}

function doDeleteSnap(dt, id) {
  if (!confirm(t('删除这条历史快照？删除后不可恢复。', 'Delete this snapshot? This cannot be undone.'))) return;
  deleteSnapshot(dt, id);
  render();
  showToast(t('已删除快照', 'Snapshot deleted'));
}

function doClearDocHistory(dt) {
  if (!confirm(t('清空这张单据的全部历史快照？当前数据不受影响。',
    'Clear all snapshots for this document? Current data is not affected.'))) return;
  clearAllSnapshots(dt);
  render();
  showToast(t('已清空该单据历史', 'History cleared'));
}

function doDeleteAll() {
  var r = getStorageReport();
  openModal({
    title: t('删除全部单据', 'Delete all documents'),
    body: '<p>' + t('将删除所有单据的当前数据与元信息（共 ' + r.docCount + ' 张）。订单、模板、汇率缓存、设置不会动。',
      'This removes current data and metadata for all documents (' + r.docCount + '). Orders, templates, FX cache and settings are untouched.') + '</p>'
      + '<label class="st-radio"><input type="checkbox" id="st-del-all-history">'
      + '<span>' + t('同时删除全部历史快照（' + r.snapshotCount + ' 条，约 ' + formatBytes(r.categories.snapshots.bytes) + '）',
        'Also delete all snapshots (' + r.snapshotCount + ', about ' + formatBytes(r.categories.snapshots.bytes) + ')') + '</span></label>',
    confirmText: t('全部删除', 'Delete all'),
    danger: true,
    onConfirm: function () {
      var cb = document.getElementById('st-del-all-history');
      var res = deleteAllDocStorage({ includeHistory: !!(cb && cb.checked) });
      expandedDt = null;
      render();
      showToast(t('已删除 ' + res.count + ' 类单据，释放 ' + formatBytes(res.bytes), 'Deleted ' + res.count + ' document types, freed ' + formatBytes(res.bytes)));
    }
  });
}

function onAction(ev) {
  var el = ev.target.closest('[data-act]');
  if (!el) return;
  var act = el.getAttribute('data-act');
  var dt = el.getAttribute('data-dt');
  var id = el.getAttribute('data-id');
  var r = getStorageReport();

  if (act === 'backup') { backupTRADE_docData(); return; }
  if (act === 'restore') { document.getElementById('storage-restore-file').click(); return; }
  if (act === 'purge-prefills') {
    if (!r.prefillKeys.length) { showToast(t('没有需要清理的一次性预填', 'No prefills to clean'), 'warn'); return; }
    if (!confirm(t('清理 ' + r.prefillKeys.length + ' 个一次性预填（约 ' + formatBytes(r.prefillBytes) + '）？',
      'Remove ' + r.prefillKeys.length + ' one-time prefills (about ' + formatBytes(r.prefillBytes) + ')?'))) return;
    var res = purgePrefillStorage();
    render();
    showToast(t('已清理 ' + res.count + ' 个预填，释放 ' + formatBytes(res.bytes), 'Removed ' + res.count + ' prefills, freed ' + formatBytes(res.bytes)));
    return;
  }
  if (act === 'clear-all-history') {
    if (!r.snapshotCount) { showToast(t('没有历史快照', 'No snapshots'), 'warn'); return; }
    if (!confirm(t('清空全部历史快照（' + r.snapshotCount + ' 条，约 ' + formatBytes(r.categories.snapshots.bytes) + '）？当前单据不受影响。',
      'Clear all snapshots (' + r.snapshotCount + ', about ' + formatBytes(r.categories.snapshots.bytes) + ')? Current documents are not affected.'))) return;
    var cleared = deleteAllSnapshotStorage();
    expandedDt = null;
    render();
    showToast(t('已清空 ' + cleared.count + ' 条历史，释放 ' + formatBytes(cleared.bytes), 'Cleared ' + cleared.count + ' snapshots, freed ' + formatBytes(cleared.bytes)));
    return;
  }
  if (act === 'delete-all-docs') { doDeleteAll(); return; }
  if (act === 'toggle-history') { expandedDt = (expandedDt === dt ? null : dt); render(); return; }
  if (act === 'export-doc') { doExportDoc(dt); return; }
  if (act === 'delete-doc') { doDeleteDoc(dt, r); return; }
  if (act === 'clear-doc-history') { doClearDocHistory(dt); return; }
  if (act === 'preview-snap') {
    var d = docOf(r, dt);
    var url = (d ? d.page : '') + '?snapshot=' + encodeURIComponent(id);
    var win = window.open(url, '_blank');
    if (!win) showToast(t('弹窗被拦截，请允许弹窗后重试', 'Popup blocked — allow popups and retry'), 'warn');
    return;
  }
  if (act === 'view-snap') {
    var snaps = loadSnapshots(dt);
    var snap = snaps.filter(function (s) { return s.id === id; })[0];
    if (snap) showJsonModal(t('快照详情', 'Snapshot') + ' · ' + (snap.ref || snap.id), snap);
    return;
  }
  if (act === 'restore-snap') { doRestoreSnap(dt, id); return; }
  if (act === 'export-snap') { doExportSnap(dt, id); return; }
  if (act === 'delete-snap') { doDeleteSnap(dt, id); return; }
}

document.getElementById('storage-app').addEventListener('click', onAction);

document.getElementById('storage-restore-file').addEventListener('change', function () {
  var f = this.files && this.files[0];
  if (f) restoreTRADE_docData(f);
  this.value = '';
});

render();
