// ===== 单据渲染引擎（阶段 C3 · 试点：4 张单据的表单 · 2026-12）=====
//
// 目的：把「19 个页面各写一份 renderForm / renderPreview」（实测 19+19 份、
// 约 6000 行内联脚本）换成「每页一份字段描述（schema）+ 一份通用渲染器」。
//
// 试点范围（重要）：
//   ✅ 只接管**表单**（Edit 页）。用 ?engine=1 才生效，默认仍走页面原代码。
//   ❌ 不碰**预览**（Preview 页）。预览 = 打印/PDF 的内容，是逐页手工调过的版式，
//      这份代码一行都不改 —— 所以导出在物理上不可能变化。
//
// 四张页面已经证明这些差异都能用 schema 表达（不是为某一页定制）：
//   商业发票 CI   Logo 区 / 表头带副标题 / 合计在明细卡片外
//   装箱单 PL     标题走 fB / 表头无副标题 / 合计在卡片内 / 签名独立成区
//   形式发票 PI   自定义 Logo 块 / 字段不受模板可见性控制 / 明细金额只读
//   详细装箱单 CPL 整宽地址字段 / 两列分区 / 汇总+备注+签署合成一块 / 15 列明细
(function () {
  var SCHEMAS = {};

  function esc(v) {
    if (v === null || v === undefined) return '';
    return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // 分区标题：页面可以用自己的包装函数（如 fB(zh,'')），保证新旧 HTML 一致
  function titleText(ctx, zh, en) {
    var one = ctx.isZh ? zh : en;
    if (typeof ctx.titleFn === 'function') return ctx.titleFn(one, '');
    return one;
  }

  // 合计：页面可以给整块 HTML（plTotalsHtml），也可以给 rows（CI/CPL）
  function totalsHtml(ctx, d, isZh, isFld) {
    if (typeof ctx.totalsHtml === 'function') return ctx.totalsHtml() || '';
    if (typeof ctx.totals === 'function') {
      var rows = ctx.totals(d, isZh, isFld);
      if (rows && rows.length && typeof totalsSummaryHtml === 'function') return totalsSummaryHtml(rows);
    }
    return '';
  }

  // 按 'sea.items' 这种路径取值，取不到返回空数组
  function getPath(obj, path) {
    var parts = String(path || '').split('.');
    var cur = obj;
    for (var i = 0; i < parts.length; i++) {
      if (cur === null || cur === undefined) return [];
      cur = cur[parts[i]];
    }
    return cur === null || cur === undefined ? [] : cur;
  }

  // 下拉选项：支持 'currency'、函数、[[value,label], ...]
  function optionsHtml(f, data, isZh) {
    var opts = f.options;
    if (opts === 'currency') {
      opts = (typeof CURRENCIES !== 'undefined' ? CURRENCIES : []).map(function (c) {
        return [c, typeof currencyLabel === 'function' ? currencyLabel(c, isZh) : c];
      });
    } else if (typeof opts === 'function') {
      opts = opts(isZh);
    }
    var cur = data[f.field];
    return (opts || []).map(function (o) {
      var sel = String(cur) === String(o[0]) ? ' selected' : '';
      return '<option value="' + esc(o[0]) + '"' + sel + '>' + esc(o[1]) + '</option>';
    }).join('');
  }

  // onchange：schema 可以直接给整段 JS（布尔转换、切模式后重算这类副作用）
  function onChangeAttr(f, ctx) {
    if (f.onchange) return ' onchange="' + f.onchange + '"';
    return ' onchange="' + (f.setter || ctx.setter) + '(\'' + f.field + '\',this.value)"';
  }

  // -------- 表单渲染 --------
  function renderForm(dt, ctx) {
    var s = SCHEMAS[dt];
    if (!s) return '';
    var d = ctx.data, isZh = ctx.isZh, isFld = ctx.isFld, tr = ctx.tr || {};
    var H = ctx.helpers || {};
    var html = '';

    // 0) 页面的自定义顶部块（形式发票的 Logo 区是它自己一套 markup）
    if (typeof ctx.logoBlock === 'function') {
      var lb = ctx.logoBlock();
      if (lb) html += lb;
    } else if (s.logo && isFld('logo')) {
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

    // 1) 普通分区块（sections 与 sectionsAfter 共用）
    function visible(sec, f) {
      return sec.alwaysShow ? true : isFld(f.key);
    }
    function renderSection(sec, dd) {
      var rd = dd || d;
      // h4 变体：Tab 面板里的「小节」（发货人委托书的货代/保险分组就是这种）
      // 不生成自己的 section-card，而是缩进一层，跟在模式卡片里面
      if (sec.variant === 'h4') {
        var h4Fields = (sec.fields || []).some(function (f) { return visible(sec, f); });
        var h4Areas = (sec.textareas || []).some(function (t) { return visible(sec, t); });
        if (!h4Fields && !h4Areas) return '';
        var h4 = '<div style="margin-top:14px;">';
        var h4Title = titleText(ctx, sec.titleZh, sec.titleEn);
        if (h4Title) h4 += '<h4 style="margin:0 0 10px 0;font-size:15px;">' + h4Title + '</h4>';
        h4 += '<div class="field-grid" style="grid-template-columns:' + (sec.grid || 'repeat(auto-fit, minmax(180px, 1fr))') + ';">';
        (sec.fields || []).forEach(function (f) {
          if (!visible(sec, f)) return;
          h4 += fieldHtml(f, rd, isZh, H, ctx);
        });
        h4 += '</div>';
        (sec.textareas || []).forEach(function (t) {
          if (!visible(sec, t)) return;
          var h4Lab = isZh ? t.zh : t.en;
          h4 += '<div style="margin-top:12px;">';
          if (h4Lab) h4 += '<div class="form-label">' + h4Lab + '</div>';
          h4 += '<textarea class="input-field" rows="' + (t.rows || 2) + '" onchange="' + (t.onchange || (ctx.setter + '(\'' + t.field + '\',this.value)')) + '">' + esc(rd[t.field]) + '</textarea>';
          h4 += '</div>';
        });
        h4 += '</div>';
        return h4;
      }

      var allFields = sec.twoCol ? [].concat.apply([], (sec.groups || [])) : (sec.fields || []);
      var anyVisible = allFields.some(function (f) { return visible(sec, f); });
      if (!anyVisible) return '';
      var out = '<div class="section-card"' + (sec.marginTop === false ? '' : ' style="margin-top:16px;"') + '>';
      var title = titleText(ctx, sec.titleZh, sec.titleEn);
      if (title) out += '<h3>' + title + '</h3>';

      if (sec.twoCol) {
        // 两列布局：每列各一组字段（详细装箱单的运输详情就是这样）
        var groups = sec.groups || [sec.fields];
        out += '<div style="display:flex;gap:20px;">';
        groups.forEach(function (grp) {
          out += '<div style="flex:1;">';
          grp.forEach(function (f) {
            if (!visible(sec, f)) return;
            out += fieldHtml(f, rd, isZh, H, ctx);
          });
          out += '</div>';
        });
        out += '</div>';
      } else {
        out += '<div class="field-grid" style="grid-template-columns:' + sec.grid + ';">';
        sec.fields.forEach(function (f) {
          if (!visible(sec, f)) return;
          out += fieldHtml(f, rd, isZh, H, ctx);
        });
        out += '</div>';
      }
      // 网格之外的整宽文本域（销售合同的"分批与转船条款"、"不可抗力"就是这样）
      (sec.textareas || []).forEach(function (t) {
        if (!visible(sec, t)) return;
        var lab = isZh ? t.zh : t.en;
        out += '<div style="margin-top:12px;">';
        if (lab) out += '<div class="form-label">' + lab + '</div>';
        out += '<textarea class="input-field" rows="' + (t.rows || 2) + '" onchange="' + (t.onchange || (ctx.setter + '(\'' + t.field + '\',this.value)')) + '">' + esc(rd[t.field]) + '</textarea>';
        out += '</div>';
      });
      out += '</div>';
      return out;
    }

    // 模式标签页：一整块卡片（Tab 栏 + 当前模式的字段/明细/汇总 + 卡片内页脚）
    function renderModes(spec) {
      var active = d[spec.field] || spec.defaultKey;
      var card = '<div class="section-card"' + (spec.marginTop === false ? '' : ' style="margin-top:16px;"') + '>';
      var mt = titleText(ctx, spec.titleZh, spec.titleEn);
      if (mt) card += '<h3>' + mt + '</h3>';
      card += '<div class="' + (spec.tabsClass || '') + '" style="' + (spec.tabsStyle || '') + '">';
      (spec.keys || []).forEach(function (k) {
        var on = k === active;
        var lab = (spec.labels || {})[k] || {};
        var style = typeof spec.tabStyle === 'function'
          ? spec.tabStyle(on)
          : ((spec.tabStyle || '') + (on ? (spec.tabActiveStyle || '') : ''));
        card += '<button class="' + (spec.tabClass || '') + (on ? ' active' : '') + '" onclick="' + spec.switchFn
          + '(\'' + k + '\')" style="' + style + '">'
          + ((spec.icons && spec.icons[k]) ? spec.icons[k] + ' ' : '')
          + (isZh ? lab.zh : lab.en) + '</button>';
      });
      card += '</div>';

      var panel = (spec.panels || {})[active] || {};
      var pd = d;
      if (panel.dataPath) {
        pd = {};
        for (var k1 in d) pd[k1] = d[k1];
        var sub = d[panel.dataPath] || {};
        for (var k2 in sub) pd[k2] = sub[k2];
      }
      (panel.sections || []).forEach(function (sec) { card += renderSection(sec, pd); });
      if (panel.items) card += renderItemsTable(panel.items, ctx, d, isZh, isFld);
      if (typeof panel.totalsHtml === 'function') card += panel.totalsHtml({ data: d, isZh: isZh, tr: tr }) || '';
      (spec.footer || []).forEach(function (sec) { card += renderSection(sec, d); });
      card += '</div>';
      return card;
    }
    (s.sections || []).forEach(function (sec) { html += renderSection(sec); });

    // 1.5) 模式标签页（发货人委托书：海运 / 空运，整块卡片由 schema 描述）
    if (s.modes) html += renderModes(s.modes);

    // 2) 明细表
    var it = s.items || {};
    var cols = (it.cols || []).filter(function (c) { return it.ignoreVisibility ? true : isFld(c.key); });
    if (cols.length > 0) {
      html += '<div class="section-card"' + (it.marginTop === false ? '' : ' style="margin-top:16px;"') + '>';
      html += '<h3>' + titleText(ctx, it.titleZh, it.titleEn) + '</h3>';
      html += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">';
      html += '<p style="font-size:13px;color:var(--text-muted);">' + (isZh ? it.hintZh : it.hintEn) + '</p>';
      html += '<button class="btn btn-success btn-sm" onclick="' + (ctx.addItem || '') + '">' + (tr.addItem || '+ Add Item') + '</button>';
      html += '</div><div class="items-table-container"' + (it.scrollX ? ' style="overflow-x:auto;"' : '') + '><table class="items-table"><thead><tr><th' + (it.indexWidth ? ' style="width:' + it.indexWidth + ';"' : '') + '>#</th>';
      cols.forEach(function (c) {
        var th = isZh ? (c.labelCn || c.label) : c.label;
        if (it.subLabel !== false) {
          th += '<span class="col-label-cn">' + (isZh ? (c.subCn || c.labelCn) : (c.subEn || c.label)) + '</span>';
        }
        html += '<th' + (c.width ? ' style="width:' + c.width + ';"' : '') + '>' + th + '</th>';
      });
      html += '<th' + (it.actionWidth ? ' style="width:' + it.actionWidth + ';"' : '') + '>' + (isZh ? '操作' : 'Action') + '</th></tr></thead><tbody>';
      var rows = d.items || [];
      rows.forEach(function (item, idx) {
        html += '<tr><td class="row-number">' + (idx + 1) + '</td>';
        cols.forEach(function (c) {
          var val = esc(item[c.field] || '');
          var oc = ctx.itemSetter + '(' + idx + ',\'' + c.field + '\',this.value)';
          if (c.type === 'textarea') {
            html += '<td class="description-cell"><textarea class="input-field input-field-sm" rows="' + (it.textareaRows || 3) + '" onchange="' + oc + '">' + val + '</textarea></td>';
          } else if (c.type === 'number') {
            var cls = ' text-' + (c.align || 'center');
            var step = c.step ? ' step="' + c.step + '"' : '';
            var ro = c.readonly ? ' readonly' : '';
            var ocAttr = c.noChange ? '' : ' onchange="' + oc + '"';
            html += '<td><input class="input-field input-field-xs' + cls + '" type="number" min="0"' + step + ' value="' + val + '"' + ro + ocAttr + '></td>';
          } else {
            var cls2 = c.align ? ' text-' + c.align : '';
            html += '<td><input class="input-field input-field-xs' + cls2 + '" value="' + val + '" onchange="' + oc + '"></td>';
          }
        });
        var dis = rows.length <= 1 ? 'disabled' : '';
        html += '<td class="actions"><button class="btn btn-danger" onclick="' + ctx.removeItem + '(' + idx + ')" ' + dis + '>&times;</button></td></tr>';
      });
      html += '</tbody></table></div>';
      if (it.totalsInside) html += totalsHtml(ctx, d, isZh, isFld);
      html += '</div>';
    }

    // 2.5) 附加的重复表（提单的"集装箱信息"就是第二张表，不是 items）
    (s.extraTables || []).forEach(function (spec) {
      var tcols = (spec.cols || []).filter(function (c) { return spec.ignoreVisibility ? true : isFld(c.key); });
      if (!tcols.length) return;
      var tRows = (d[spec.rowsKey] || []);
      html += '<div class="section-card"' + (spec.marginTop === false ? '' : ' style="margin-top:16px;"') + '>';
      html += '<h3>' + titleText(ctx, spec.titleZh, spec.titleEn) + '</h3>';
      html += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">';
      html += '<p style="font-size:13px;color:var(--text-muted);">' + (isZh ? spec.hintZh : spec.hintEn) + '</p>';
      html += '<button class="btn btn-success btn-sm" onclick="' + spec.add + '">' + (isZh ? spec.addLabelZh : spec.addLabelEn) + '</button>';
      html += '</div><div class="items-table-container"><table class="items-table"><thead><tr>';
      tcols.forEach(function (c) {
        html += '<th>' + (isZh ? (c.labelCn || c.label) : c.label) + '</th>';
      });
      html += '<th>' + (isZh ? '操作' : 'Action') + '</th></tr></thead><tbody>';
      tRows.forEach(function (row, idx) {
        html += '<tr>';
        tcols.forEach(function (c) {
          var val = esc(row[c.field] || '');
          var oc = spec.setter + '(' + idx + ',\'' + c.field + '\',this.value)';
          var cls = 'input-field input-field-xs' + (c.align ? ' text-' + c.align : '');
          html += '<td><input class="' + cls + '" value="' + val + '" onchange="' + oc + '"></td>';
        });
        var tdis = tRows.length <= 1 ? 'disabled' : '';
        html += '<td class="actions"><button class="btn btn-danger" onclick="' + spec.remove + '(' + idx + ')" ' + tdis + '>&times;</button></td></tr>';
      });
      html += '</tbody></table></div></div>';
    });

    // 3) 合计（不在明细卡片内时单独输出）
    if (!it.totalsInside && !s.summary) {
      var tb = totalsHtml(ctx, d, isZh, isFld);
      if (tb) html += tb;
    }

    // 3.5) 明细之后、汇总之前的分区（销售合同的商业条款）
    (s.afterItems || []).forEach(function (sec) { html += renderSection(sec); });

    // 4) 复合汇总区（详细装箱单：合计 + 备注 + 签署合成一块）
    if (s.summary) {
      html += '<div class="section-card"><h3>' + titleText(ctx, s.summary.titleZh, s.summary.titleEn) + '</h3>';
      html += totalsHtml(ctx, d, isZh, isFld);
      (s.summary.textareas || []).forEach(function (t) {
        if (!isFld(t.key)) return;
        html += '<div style="margin-top:12px;"><div class="form-label">' + (isZh ? t.zh : t.en) + '</div>';
        html += '<textarea class="input-field" rows="' + (t.rows || 2) + '"' + (t.wide ? ' style="width:100%;"' : '')
          + ' onchange="' + ctx.setter + '(\'' + t.field + '\',this.value)">' + esc(d[t.field]) + '</textarea></div>';
      });
      if ((s.summary.fields || []).length) {
        html += '<div class="field-grid" style="grid-template-columns:' + (s.summary.grid || 'repeat(auto-fit, minmax(180px, 1fr))') + ';margin-top:12px;">';
        s.summary.fields.forEach(function (f) {
          if (!isFld(f.key)) return;
          html += fieldHtml(f, d, isZh, H, ctx);
        });
        html += '</div>';
      }
      html += '</div>';
    }

    // 5) 声明 / 备注
    var dec = s.declaration;
    if (dec) {
      var decShow = function (key) { return dec.alwaysShow ? true : isFld(key); };
      var anyDec = (dec.fields || []).some(function (f) { return decShow(f.key); })
        || (dec.textareas || []).some(function (t) { return decShow(t.key); });
      if (anyDec) {
        html += '<div class="section-card"' + (dec.marginTop === false ? '' : ' style="margin-top:16px;"') + '>';
        var decTitle = titleText(ctx, dec.titleZh, dec.titleEn);
        if (decTitle) html += '<h3>' + decTitle + '</h3>';
        (dec.textareas || []).forEach(function (t) {
          if (!decShow(t.key)) return;
          var lab = isZh ? t.zh : t.en;
          if (lab) html += '<div class="form-label">' + lab + (t.required ? ' <span style="color:#dc2626;">*</span>' : '') + '</div>';
          if (t.type === 'input') {
            html += '<input class="input-field" value="' + esc(d[t.field]) + '"'
              + (t.placeholder ? ' placeholder="' + esc(t.placeholder) + '"' : '')
              + ' onchange="' + ctx.setter + '(\'' + t.field + '\',this.value)">';
          } else {
            html += '<textarea class="input-field" rows="' + (t.rows || 2) + '"' + (t.wide ? ' style="width:100%;"' : '')
              + (t.placeholder ? ' placeholder="' + esc(t.placeholder) + '"' : '')
              + (t.textStyle ? ' style="font-style:' + t.textStyle + ';"' : '')
              + ' onchange="' + ctx.setter + '(\'' + t.field + '\',this.value)">' + esc(d[t.field]) + '</textarea>';
          }
        });
        if ((dec.fields || []).length) {
          html += '<div class="field-grid" style="grid-template-columns:' + (dec.grid || 'repeat(auto-fit, minmax(180px, 1fr))')
            + ((dec.textareas || []).length ? ';margin-top:12px;' : '') + '">';
          dec.fields.forEach(function (f) {
            if (!decShow(f.key)) return;
            html += fieldHtml(f, d, isZh, H, ctx);
          });
          html += '</div>';
        }
        // 两列签署块（销售合同：卖方签署 / 买方签署，各带 h4 小标题）
        if ((dec.signatureBlocks || []).length) {
          html += '<div style="margin-top:16px;display:grid;grid-template-columns:1fr 1fr;gap:20px;">';
          dec.signatureBlocks.forEach(function (blk) {
            var anyBlk = blk.fields.some(function (f) { return decShow(f.key); });
            if (!anyBlk) return;
            html += '<div><h4 style="font-size:14px;margin-bottom:8px;color:var(--text-secondary);">'
              + titleText(ctx, blk.titleZh, blk.titleEn) + '</h4>';
            blk.fields.forEach(function (f) {
              if (!decShow(f.key)) return;
              html += fieldHtml(f, d, isZh, H, ctx);
            });
            html += '</div>';
          });
          html += '</div>';
        }
        html += '</div>';
      }
    }

    // 6) 末尾追加的分区（装箱单的签名块）
    (s.sectionsAfter || []).forEach(function (sec) { html += renderSection(sec); });

    return html;
  }

  // 单个字段：优先用页面自己的 helper（lI / lID / labelInput…），保证 markup 与原来一致
  function fieldHtml(f, d, isZh, H, ctx) {
    var label = isZh ? f.zh : f.en;
    var ph = (isZh ? f.phZh : f.phEn) || '';
    // 页面给了整段 onchange / 专属 setter 时，绕开 helper 自己拼（发货人委托书的海运/空运字段）
    var custom = !!(f.onchange || f.setter);
    var one;

    if (f.type === 'select' && f.options && !custom && H.select) {
      var opts = (f.options === 'currency')
        // 注意：CURRENCIES 在 common.js 里是 const 声明，**不会挂到 window 上**，
        // 所以必须用裸标识符（typeof 保护），不能写 window.CURRENCIES
        ? ((typeof CURRENCIES !== 'undefined' ? CURRENCIES : []).map(function (c) {
            return [c, typeof currencyLabel === 'function' ? currencyLabel(c, isZh) : c];
          }))
        : f.options(isZh);
      one = H.select(label, d[f.field], f.field, opts);
    } else if (f.type === 'select' && f.options) {
      one = '<div><div class="form-label">' + label + '</div><select class="input-field"' + onChangeAttr(f, ctx) + '>'
        + optionsHtml(f, d, isZh) + '</select></div>';
    } else if (f.type === 'date' && !custom && H.date) {
      one = H.date(label, d[f.field], f.field);
    } else if (f.type === 'date') {
      one = '<div><div class="form-label">' + label + '</div><input class="input-field" type="date" value="'
        + esc(d[f.field]) + '"' + onChangeAttr(f, ctx) + '></div>';
    } else if (f.type === 'textarea' && !custom && H.textarea) {
      one = H.textarea(label, d[f.field], f.field);
    } else if (f.type === 'textarea') {
      one = '<div><div class="form-label">' + label + '</div><textarea class="input-field" rows="' + (f.rows || 2)
        + '"' + onChangeAttr(f, ctx) + '>' + esc(d[f.field]) + '</textarea></div>';
    } else if (!custom && H.input) {
      one = H.input(label, d[f.field], f.field, ph);
    } else {
      one = '<div><div class="form-label">' + label + '</div>'
        + '<input class="input-field" value="' + esc(d[f.field]) + '"' + onChangeAttr(f, ctx)
        + ' placeholder="' + esc(ph) + '"></div>';
    }
    // 整宽字段（详细装箱单的发货/收货地址横跨两列）
    if (f.full) one = '<div style="grid-column:1/-1;">' + one + '</div>';
    return one;
  }

  // 绑定任意数组的明细表（模式面板里的海运/空运两张表用这个）
  // 13 个已迁移页面的 items 仍走 renderForm 里的内联逻辑，这里只服务新模式
  function renderItemsTable(spec, ctx, d, isZh, isFld) {
    var rows = spec.rowsPath ? getPath(d, spec.rowsPath) : (d.items || []);
    var cols = (spec.cols || []).filter(function (c) { return spec.ignoreVisibility ? true : isFld(c.key); });
    if (!cols.length) return '';
    var subLabel = spec.subLabel !== false;
    var out = '';
    if (!spec.bare) out += '<div class="section-card"' + (spec.marginTop === false ? '' : ' style="margin-top:16px;"') + '>';
    if (!spec.bare && spec.titleZh) out += '<h3>' + titleText(ctx, spec.titleZh, spec.titleEn) + '</h3>';
    // 面板里的表（bare）沿用页面原来的 h4 小标题，外面套一层 margin-top:14px
    if (spec.bare && spec.titleZh) {
      out += '<div style="margin-top:14px;"><h4 style="margin:0 0 10px 0;font-size:15px;">'
        + titleText(ctx, spec.titleZh, spec.titleEn) + '</h4>';
    }
    out += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">';
    out += '<p style="font-size:13px;color:var(--text-muted);">' + (isZh ? spec.hintZh : spec.hintEn) + '</p>';
    out += '<button class="btn btn-success btn-sm" onclick="' + spec.add + '">' + (ctx.tr.addItem || '+ Add Item') + '</button>';
    out += '</div><div class="items-table-container"><table class="items-table"><thead><tr><th>#</th>';
    cols.forEach(function (c) {
      var th = isZh ? (c.labelCn || c.label) : c.label;
      if (subLabel) th += '<span class="col-label-cn">' + (isZh ? (c.subCn || c.labelCn) : (c.subEn || c.label)) + '</span>';
      out += '<th' + (c.width ? ' style="width:' + c.width + ';"' : '') + '>' + th + '</th>';
    });
    out += '<th>' + (isZh ? '操作' : 'Action') + '</th></tr></thead><tbody>';
    rows.forEach(function (item, idx) {
      out += '<tr><td class="row-number">' + (idx + 1) + '</td>';
      cols.forEach(function (c) {
        var val = esc(item[c.field] || '');
        var oc = spec.call ? spec.call(idx, c.field)
          : (ctx.itemSetter + '(' + idx + ',\'' + c.field + '\',this.value)');
        if (c.type === 'textarea') {
          out += '<td class="description-cell"><textarea class="input-field input-field-sm" rows="' + (spec.textareaRows || 3) + '" onchange="' + oc + '">' + val + '</textarea></td>';
        } else if (c.type === 'number') {
          var cls = ' text-' + (c.align || 'center');
          var step = c.step ? ' step="' + c.step + '"' : '';
          var ro = c.readonly ? ' readonly' : '';
          var ocAttr = c.noChange ? '' : ' onchange="' + oc + '"';
          out += '<td><input class="input-field input-field-xs' + cls + '" type="number" min="0"' + step + ' value="' + val + '"' + ro + ocAttr + '></td>';
        } else if (c.type === 'static') {
          out += '<td' + (c.align ? ' class="text-' + c.align + '"' : '')
            + ' style="' + (c.style || 'font-weight:500;') + '">' + val + '</td>';
        } else {
          var cls2 = c.align ? ' text-' + c.align : '';
          out += '<td><input class="input-field input-field-xs' + cls2 + '" value="' + val + '" onchange="' + oc + '"></td>';
        }
      });
      var dis = rows.length <= 1 ? ' disabled' : '';
      var rm = spec.remove ? spec.remove(idx) : (ctx.removeItem + '(' + idx + ')');
      out += '<td class="actions"><button class="btn btn-danger" onclick="' + rm + '"' + dis + '>&times;</button></td></tr>';
    });
    out += '</tbody></table></div>';
    if (spec.bare && spec.titleZh) out += '</div>';
    if (!spec.bare) out += '</div>';
    return out;
  }

  // -------- 对外接口 --------
  window.DOC_ENGINE = {
    register: function (dt, schema) { SCHEMAS[dt] = schema; return this; },
    has: function (dt) { return !!SCHEMAS[dt]; },
    // 2026-12 起**默认启用**：13 页的表单都由引擎渲染。
    //   ?legacy=1  → 强制走页面的旧 renderForm（出问题时的自救开关，至少留一个版本）
    //   ?engine=0  → 同上（旧链接兼容）
    //   ?engine=1  → 强制走引擎（本来也是默认，保留给测试/书签）
    enabled: function () {
      var q = location.search;
      if (/[?&]legacy=1\b/.test(q)) return false;
      if (/[?&]engine=0\b/.test(q)) return false;
      return true;
    },
    // 返回 null 表示"引擎不管这页"，调用方继续走原代码
    renderForm: function (dt, ctx) {
      if (!SCHEMAS[dt]) return null;
      var out = renderForm(dt, ctx);
      // 给测试用的标记：确认这一页确实由引擎渲染（只挂 window，不动 DOM）
      window.__DOC_ENGINE_RENDERED = (window.__DOC_ENGINE_RENDERED || 0) + 1;
      return out;
    },
    _schemas: SCHEMAS
  };
})();
