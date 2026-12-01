// ===== 单据渲染引擎（阶段 C3 · 试点：商业发票 + 装箱单 · 2026-11）=====
//
// 目的：把「19 个页面各写一份 renderForm / renderPreview」（实测 19+19 份、
// 约 6000 行内联脚本）换成「每页一份字段描述（schema）+ 一份通用渲染器」。
//
// 试点范围（重要）：
//   ✅ 只接管**表单**（Edit 页）。用 ?engine=1 才生效，默认仍走页面原代码。
//   ❌ 不碰**预览**（Preview 页）。预览 = 打印/PDF 的内容，是逐页手工调过的版式，
//      这份代码一行都不改 —— 所以导出在物理上不可能变化。
//
// 两张页面的差异证明 schema 不是为某一页定制的：
//   - 商业发票：有 Logo 区、明细表头带副标题、合计在明细卡片**外**
//   - 装箱单：  无 Logo、标题走 fB()、明细表头无副标题、合计在明细卡片**内**、
//               备注是整宽无标签文本域、签名独立成区
(function () {
  var SCHEMAS = {};

  function esc(v) {
    if (v === null || v === undefined) return '';
    return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // 分区标题：页面可以用自己的包装函数（如 fB(zh,en)），保证新旧 HTML 一致
  function titleText(ctx, zh, en) {
    var one = ctx.isZh ? zh : en;
    // 页面包装函数（如装箱单的 fB）只吃一个主标题，第二参传空串 —— 原页面就是这么调的
    if (typeof ctx.titleFn === 'function') return ctx.titleFn(one, '');
    return one;
  }

  // 合计：优先用页面自己的合计函数（装箱单的 plTotalsHtml 会返回整块 HTML）
  function totalsHtml(ctx, d, isZh, isFld) {
    if (typeof ctx.totalsHtml === 'function') {
      var h = ctx.totalsHtml();
      return h || '';
    }
    if (typeof ctx.totals === 'function') {
      var rows = ctx.totals(d, isZh, isFld);
      if (rows && rows.length && typeof totalsSummaryHtml === 'function') return totalsSummaryHtml(rows);
    }
    return '';
  }

  // -------- 表单渲染 --------
  function renderForm(dt, ctx) {
    var s = SCHEMAS[dt];
    if (!s) return '';
    var d = ctx.data, isZh = ctx.isZh, isFld = ctx.isFld, tr = ctx.tr || {};
    var H = ctx.helpers || {};
    var html = '';

    // 1) Logo 区块（只有部分单据用到）
    if (s.logo && isFld('logo')) {
      html += '<div class="section-card">';
      html += '<h3>' + titleText(ctx, '企业信息 & Logo', 'Company Info & Logo') + '</h3>';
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

    // 2) 普通分区块（sections 与 sectionsAfter 共用同一套渲染）
    function renderSection(sec) {
      var visible = sec.fields.some(function (f) { return isFld(f.key); });
      if (!visible) return '';
      var out = '<div class="section-card"' + (sec.marginTop === false ? '' : ' style="margin-top:16px;"') + '>';
      var title = titleText(ctx, sec.titleZh, sec.titleEn);
      if (title) out += '<h3>' + title + '</h3>';
      out += '<div class="field-grid" style="grid-template-columns:' + sec.grid + ';">';
      sec.fields.forEach(function (f) {
        if (!isFld(f.key)) return;
        out += fieldHtml(f, d, isZh, H, ctx);
      });
      out += '</div></div>';
      return out;
    }
    (s.sections || []).forEach(function (sec) { html += renderSection(sec); });

    // 3) 明细表
    var it = s.items || {};
    var cols = (it.cols || []).filter(function (c) { return isFld(c.key); });
    if (cols.length > 0) {
      html += '<div class="section-card"' + (it.marginTop === false ? '' : ' style="margin-top:16px;"') + '>';
      html += '<h3>' + titleText(ctx, it.titleZh, it.titleEn) + '</h3>';
      html += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">';
      html += '<p style="font-size:13px;color:var(--text-muted);">' + (isZh ? it.hintZh : it.hintEn) + '</p>';
      html += '<button class="btn btn-success btn-sm" onclick="' + (ctx.addItem || '') + '">' + (tr.addItem || '+ Add Item') + '</button>';
      html += '</div><div class="items-table-container"><table class="items-table"><thead><tr><th>#</th>';
      cols.forEach(function (c) {
        var th = isZh ? (c.labelCn || c.label) : c.label;
        // 副标题（CI 有、PL 没有）由 schema 控制，别硬加
        if (it.subLabel !== false) {
          th += '<span class="col-label-cn">' + (isZh ? (c.subCn || c.labelCn) : (c.subEn || c.label)) + '</span>';
        }
        html += '<th>' + th + '</th>';
      });
      html += '<th>' + (isZh ? '操作' : 'Action') + '</th></tr></thead><tbody>';
      var rows = d.items || [];
      rows.forEach(function (item, idx) {
        html += '<tr><td class="row-number">' + (idx + 1) + '</td>';
        cols.forEach(function (c) {
          var val = esc(item[c.field] || '');
          var oc = ctx.itemSetter + '(' + idx + ',\'' + c.field + '\',this.value)';
          if (c.type === 'textarea') {
            html += '<td class="description-cell"><textarea class="input-field input-field-sm" rows="' + (it.textareaRows || 3) + '" onchange="' + oc + '">' + val + '</textarea></td>';
          } else if (c.type === 'number') {
            var cls = c.align ? ' text-' + c.align : '';
            var step = c.step ? ' step="' + c.step + '"' : '';
            html += '<td><input class="input-field input-field-xs' + cls + '" type="number" min="0"' + step + ' value="' + val + '" onchange="' + oc + '"></td>';
          } else {
            var cls2 = c.align ? ' ' + (c.align === 'center' ? 'text-center' : 'text-right') : '';
            html += '<td><input class="input-field input-field-xs' + cls2 + '" value="' + val + '" onchange="' + oc + '"></td>';
          }
        });
        var dis = rows.length <= 1 ? 'disabled' : '';
        html += '<td class="actions"><button class="btn btn-danger" onclick="' + ctx.removeItem + '(' + idx + ')" ' + dis + '>&times;</button></td></tr>';
      });
      html += '</tbody></table></div>';
      // 合计位置也是逐页不同的：CI 在卡片外，PL 在卡片内（它的增量刷新依赖这个位置）
      if (it.totalsInside) html += totalsHtml(ctx, d, isZh, isFld);
      html += '</div>';
    }

    // 4) 合计（不在明细卡片内时，单独输出）
    if (!it.totalsInside) {
      var tb = totalsHtml(ctx, d, isZh, isFld);
      if (tb) html += tb;
    }

    // 5) 声明 / 签名 / 备注
    var dec = s.declaration;
    if (dec) {
      var anyDec = (dec.fields || []).some(function (f) { return isFld(f.key); })
        || (dec.textareas || []).some(function (t) { return isFld(t.key); });
      if (anyDec) {
        html += '<div class="section-card"' + (dec.marginTop === false ? '' : ' style="margin-top:16px;"') + '>';
        var decTitle = titleText(ctx, dec.titleZh, dec.titleEn);
        if (decTitle) html += '<h3>' + decTitle + '</h3>';
        (dec.textareas || []).forEach(function (t) {
          if (!isFld(t.key)) return;
          var lab = isZh ? t.zh : t.en;
          if (lab) html += '<div class="form-label">' + lab + (t.required ? ' <span style="color:#dc2626;">*</span>' : '') + '</div>';
          html += '<textarea class="input-field" rows="' + (t.rows || 2) + '"' + (t.wide ? ' style="width:100%;"' : '') + ' onchange="' + ctx.setter + '(\'' + t.field + '\',this.value)">' + esc(d[t.field]) + '</textarea>';
        });
        if ((dec.fields || []).length) {
          html += '<div class="field-grid" style="grid-template-columns:' + (dec.grid || 'repeat(auto-fit, minmax(180px, 1fr))') + (dec.textareas && dec.textareas.length ? ';margin-top:12px;' : '') + '">';
          dec.fields.forEach(function (f) {
            if (!isFld(f.key)) return;
            html += fieldHtml(f, d, isZh, H, ctx);
          });
          html += '</div>';
        }
        html += '</div>';
      }
    }

    // 6) 备注/声明之后的分区（例如装箱单的签名块）
    (s.sectionsAfter || []).forEach(function (sec) { html += renderSection(sec); });

    return html;
  }

  // 单个字段：优先用页面自己的 helper（labelInput / lI / lID …），保证 markup 与原来一致
  function fieldHtml(f, d, isZh, H, ctx) {
    var label = isZh ? f.zh : f.en;
    var ph = (isZh ? f.phZh : f.phEn) || '';

    if (f.type === 'select' && f.options && H.select) {
      var opts = (f.options === 'currency')
        ? (window.CURRENCIES || []).map(function (c) { return [c, typeof currencyLabel === 'function' ? currencyLabel(c, isZh) : c]; })
        : f.options(isZh);
      return H.select(label, d[f.field], f.field, opts);
    }
    if (f.type === 'date' && H.date) return H.date(label, d[f.field], f.field);
    if (H.input) return H.input(label, d[f.field], f.field, ph);

    // 页面没提供 helper 时的兜底：保证引擎独立可用
    if (f.type === 'textarea') {
      return '<div><div class="form-label">' + label + '</div><textarea class="input-field" rows="' + (f.rows || 2)
        + '" onchange="' + ctx.setter + '(\'' + f.field + '\',this.value)" placeholder="' + esc(ph) + '">' + esc(d[f.field]) + '</textarea></div>';
    }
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
