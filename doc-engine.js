// ===== 单据渲染引擎（阶段 C3 · 试点：商业发票 · 2026-11）=====
//
// 目的：把「19 个页面各写一份 renderForm / renderPreview」（实测 19+19 份、
// 约 6000 行内联脚本）换成「每页一份字段描述（schema）+ 一份通用渲染器」。
//
// 试点范围（重要）：
//   ✅ 只接管**表单**（Edit 页）。用 ?engine=1 才生效，默认仍走页面原代码。
//   ❌ 不碰**预览**（Preview 页）。预览 = 打印/PDF 的内容，用户特别制作的版式，
//      这份代码一行都不改 —— 所以导出在物理上不可能变化。
//
// 以后要接管预览时，必须用「金标准 HTML 快照」做门禁：新旧预览的 outerHTML
// 逐字符串相等才算过，见 tests/ci-engine.spec.js。
(function () {
  var SCHEMAS = {};

  function esc(v) {
    if (v === null || v === undefined) return '';
    return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // -------- 表单渲染 --------
  // ctx 由页面提供：data / isZh / isFld / tr / setter / itemSetter / addItem / removeItem
  //   helpers：页面自己的 labelInput / labelInputDate / labelSelect（复用它的 markup，先求一致）
  function renderForm(dt, ctx) {
    var s = SCHEMAS[dt];
    if (!s) return '';
    var d = ctx.data, isZh = ctx.isZh, isFld = ctx.isFld, tr = ctx.tr || {};
    var H = ctx.helpers || {};
    var html = '';

    // 1) Logo 区块（目前只有商业发票用到）
    if (s.logo && isFld('logo')) {
      html += '<div class="section-card">';
      html += '<h3>' + (isZh ? '企业信息 & Logo' : 'Company Info & Logo') + '</h3>';
      html += '<div class="logo-upload">';
      html += '  <div class="logo-upload-label">' + (tr.logoLabel || '') + '</div>';
      html += '  <div style="display:flex;align-items:center;gap:12px;">';
      if (d.logo) {
        html += '  <div class="logo-preview-wrap">';
        html += '    <img src="' + esc(d.logo) + '" alt="logo">';
        html += '    <button class="logo-remove" onclick="' + (ctx.removeLogo || '') + '">X</button>';
        html += '  </div>';
      } else {
        html += '  <label class="logo-upload-btn">';
        html += '    <span>' + (tr.uploadLogo || 'Logo') + '</span>';
        html += '    <input type="file" accept="image/*" onchange="' + (ctx.logoUpload || '') + '">';
        html += '  </label>';
      }
      html += '  <span class="logo-upload-hint">' + (tr.logoHint || '') + '</span>';
      html += '  </div></div></div>';
    }

    // 2) 普通分区块
    (s.sections || []).forEach(function (sec) {
      var visible = sec.fields.some(function (f) { return isFld(f.key); });
      if (!visible) return;
      html += '<div class="section-card"' + (sec.marginTop === false ? '' : ' style="margin-top:16px;"') + '>';
      html += '<h3>' + (isZh ? sec.titleZh : sec.titleEn) + '</h3>';
      html += '<div class="field-grid" style="grid-template-columns:' + sec.grid + ';">';
      sec.fields.forEach(function (f) {
        if (!isFld(f.key)) return;
        html += fieldHtml(f, d, isZh, H, ctx, sec.requiredStyle);
      });
      html += '</div></div>';
    });

    // 3) 明细表
    var cols = (s.items && s.items.cols) ? s.items.cols.filter(function (c) { return isFld(c.key); }) : [];
    if (cols.length > 0) {
      html += '<div class="section-card" style="margin-top:16px;">';
      html += '<h3>' + (isZh ? s.items.titleZh : s.items.titleEn) + '</h3>';
      html += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">';
      html += '<p style="font-size:13px;color:var(--text-muted);">' + (isZh ? s.items.hintZh : s.items.hintEn) + '</p>';
      html += '<button class="btn btn-success btn-sm" onclick="' + (ctx.addItem || '') + '">' + (tr.addItem || '+ Add Item') + '</button>';
      html += '</div><div class="items-table-container"><table class="items-table">';
      html += '<thead><tr><th>#</th>';
      cols.forEach(function (c) {
        html += '<th>' + (isZh ? c.labelCn : c.label) + '<span class="col-label-cn">' + (isZh ? c.subCn : c.subEn) + '</span></th>';
      });
      html += '<th>' + (isZh ? '操作' : 'Action') + '</th></tr></thead><tbody>';
      (d.items || []).forEach(function (item, idx) {
        html += '<tr><td class="row-number">' + (idx + 1) + '</td>';
        cols.forEach(function (c) {
          var val = esc(item[c.field] || '');
          var oc = ctx.itemSetter + '(' + idx + ',\'' + c.field + '\',this.value)';
          if (c.type === 'textarea') {
            html += '<td class="description-cell"><textarea class="input-field input-field-sm" rows="3" onchange="' + oc + '">' + val + '</textarea></td>';
          } else if (c.type === 'number' && (c.key === 'items.qty' || c.key === 'items.pkgs')) {
            html += '<td><input class="input-field input-field-xs text-center" type="number" min="0" value="' + val + '" onchange="' + oc + '"></td>';
          } else if (c.type === 'number') {
            html += '<td><input class="input-field input-field-xs text-right" type="number" min="0" step="0.01" value="' + val + '" onchange="' + oc + '"></td>';
          } else {
            html += '<td><input class="input-field input-field-xs" value="' + val + '" onchange="' + oc + '"></td>';
          }
        });
        var dis = (d.items || []).length <= 1 ? 'disabled' : '';
        html += '<td class="actions"><button class="btn btn-danger" onclick="' + ctx.removeItem + '(' + idx + ')" ' + dis + '>&times;</button></td></tr>';
      });
      html += '</tbody></table></div></div>';
    }

    // 4) 合计（一律由明细现算，页面把算法作为函数传进来）
    if (typeof ctx.totals === 'function') {
      var rows = ctx.totals(d, isZh, isFld);
      if (rows && rows.length) html += (typeof totalsSummaryHtml === 'function')
        ? totalsSummaryHtml(rows)
        : '';
    }

    // 5) 声明与签名
    var dec = s.declaration;
    if (dec) {
      var anyDec = dec.fields.some(function (f) { return isFld(f.key); });
      if (anyDec) {
        html += '<div class="section-card" style="margin-top:16px;">';
        html += '<h3>' + (isZh ? dec.titleZh : dec.titleEn) + '</h3>';
        (dec.textareas || []).forEach(function (t) {
          if (!isFld(t.key)) return;
          html += '<div class="form-label">' + (isZh ? t.zh : t.en) + (t.required ? ' <span style="color:#dc2626;">*</span>' : '') + '</div>';
          html += '<textarea class="input-field" rows="' + (t.rows || 2) + '" onchange="' + ctx.setter + '(\'' + t.field + '\',this.value)">' + esc(d[t.field]) + '</textarea>';
        });
        html += '<div class="field-grid" style="grid-template-columns:repeat(auto-fit, minmax(180px, 1fr));margin-top:12px;">';
        (dec.fields || []).forEach(function (f) {
          if (!isFld(f.key)) return;
          html += fieldHtml(f, d, isZh, H, ctx, 'helper');
        });
        html += '</div></div>';
      }
    }

    return html;
  }

  // 单个字段：requiredStyle = 'raw'（发票里发货人/收货人那种手写 label）| 'helper'（用页面 labelInput）
  function fieldHtml(f, d, isZh, H, ctx, style) {
    var label = isZh ? f.zh : f.en;
    var ph = (isZh ? f.phZh : f.phEn) || '';
    var star = f.required ? ' <span style="color:#dc2626;">*</span>' : '';

    if (f.type === 'select' && f.options && H.labelSelect) {
      var opts = (f.options === 'currency')
        ? (window.CURRENCIES || []).map(function (c) { return [c, typeof currencyLabel === 'function' ? currencyLabel(c, isZh) : c]; })
        : f.options(isZh);
      return H.labelSelect(label, d[f.field], f.field, opts);
    }
    if (style === 'raw') {
      var h = '<div class="form-label">' + label + star + '</div>';
      if (f.type === 'textarea') {
        h += '<textarea class="input-field" rows="' + (f.rows || 2) + '" onchange="' + ctx.setter + '(\'' + f.field + '\',this.value)" placeholder="' + esc(ph) + '">' + esc(d[f.field]) + '</textarea>';
      } else {
        h += '<input class="input-field"' + (f.type === 'tel' ? ' type="tel"' : '') + ' value="' + esc(d[f.field]) + '" onchange="' + ctx.setter + '(\'' + f.field + '\',this.value)" placeholder="' + esc(ph) + '">';
      }
      return h;
    }
    if (f.type === 'date' && H.labelInputDate) return H.labelInputDate(label, d[f.field], f.field);
    if (H.labelInput) return H.labelInput(label, d[f.field], f.field, ph);
    // 页面没提供 helper 时的兜底（保证引擎独立可用）
    return '<div><div class="form-label">' + label + '</div>'
      + '<input class="input-field" value="' + esc(d[f.field]) + '" onchange="' + ctx.setter + '(\'' + f.field + '\',this.value)" placeholder="' + esc(ph) + '"></div>';
  }

  // -------- 对外接口 --------
  window.DOC_ENGINE = {
    register: function (dt, schema) { SCHEMAS[dt] = schema; return this; },
    has: function (dt) { return !!SCHEMAS[dt]; },
    enabled: function () { return /[?&]engine=1\b/.test(location.search); },
    // 返回 null 表示"引擎不管这页"，调用方继续走原代码
    renderForm: function (dt, ctx) {
      if (!SCHEMAS[dt]) return null;
      return renderForm(dt, ctx);
    },
    _schemas: SCHEMAS
  };
})();
