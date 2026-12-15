// XUẤT POWERPOINT: đọc vị trí từng phần trên slide đã vẽ → hộp chữ, khung, bảng, biểu đồ thật trong PowerPoint (sửa được).
// Nền trang trí và hình minh hoạ chuyển thành ảnh.
(function () {
  'use strict';
  const GOC = (document.currentScript && document.currentScript.src) ? new URL('../', document.currentScript.src).href : '';
  const PX = 1 / 96; // 1px = 1/96 inch (slide 1280×720 px = 13,333×7,5 inch)
  let loaded = null;
  function loadLib() {
    if (window.PptxGenJS) return Promise.resolve();
    if (loaded) return loaded;
    loaded = new Promise((ok, no) => { const s = document.createElement('script'); s.src = GOC + 'vendor/pptxgen.bundle.js'; s.onload = ok; s.onerror = () => no(new Error('không tải được thư viện PowerPoint')); document.head.appendChild(s); });
    return loaded;
  }
  function parseColor(c) {
    const m = String(c).match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/);
    if (!m) {
      const s = String(c).match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)/);
      if (!s) return null;
      return { hex: [s[1], s[2], s[3]].map(v => Math.round(+v * 255).toString(16).padStart(2, '0')).join('').toUpperCase(), a: s[4] == null ? 1 : +s[4] };
    }
    let a = m[4] == null ? 1 : (m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4]);
    return { hex: [m[1], m[2], m[3]].map(v => Math.round(+v).toString(16).padStart(2, '0')).join('').toUpperCase(), a };
  }
  const fam = f => String(f).split(',')[0].replace(/["']/g, '').trim();
  function svgToPng(svg, w, h, scale, jpg) {
    return new Promise(ok => {
      const c = svg.cloneNode(true);
      c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      c.setAttribute('width', w); c.setAttribute('height', h);
      c.removeAttribute('style'); c.removeAttribute('class');
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c));
      const im = new Image();
      im.onload = () => {
        const cv = document.createElement('canvas'); cv.width = Math.round(w * scale); cv.height = Math.round(h * scale);
        const g = cv.getContext('2d'); g.drawImage(im, 0, 0, cv.width, cv.height);
        ok(cv.toDataURL(jpg ? 'image/jpeg' : 'image/png', .9));
      };
      im.onerror = () => ok(null);
      im.src = url;
    });
  }
  function shadowOf(cs) {
    const s = cs.boxShadow;
    if (!s || s === 'none') return null;
    const m = s.match(/(rgba?\([^)]*\)|#[0-9a-f]+)\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/i);
    if (!m) return null;
    const col = parseColor(m[1]); if (!col || col.a < .05) return null;
    const dx = +m[2], dy = +m[3], blur = +m[4];
    if (!dx && !dy && blur > 20) return null;
    return { type: 'outer', color: col.hex, opacity: Math.min(1, col.a), blur: blur * .75, offset: Math.hypot(dx, dy) * .75, angle: Math.round((Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360) };
  }
  function runsOf(el) {
    const runs = [];
    const walk = (n, cs, con) => {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) { const t = c.textContent.replace(/\s+/g, ' '); if (t.trim() || runs.length) runs.push({ text: t, cs, con }); }
        else if (c.tagName === 'BR') { if (runs.length) runs.push({ text: '\n', cs }); }
        else if (c.nodeType === 1 && !c.hasAttribute('data-x') && getComputedStyle(c).display !== 'none') {
          const khoi = /^(DIV|P)$/.test(c.tagName);
          if (khoi && runs.length && !/\n$/.test(runs[runs.length - 1].text)) runs.push({ text: '\n', cs });
          walk(c, getComputedStyle(c), true);
        }
      }
    };
    walk(el, getComputedStyle(el), false);
    if (runs.length) { runs[0].text = runs[0].text.replace(/^\s+/, ''); runs[runs.length - 1].text = runs[runs.length - 1].text.replace(/\s+$/, ''); }
    return runs.filter(r => r.text);
  }
  function runOpt(cs, upper, con) {
    const col = parseColor(cs.color) || { hex: '000000', a: 1 };
    return { fontFace: fam(cs.fontFamily), fontSize: Math.max(6, parseFloat(cs.fontSize) * .75), color: col.hex, bold: +cs.fontWeight >= 600, italic: cs.fontStyle === 'italic', underline: /underline/.test(cs.textDecorationLine || cs.textDecoration) ? { style: 'sng' } : undefined, highlight: con ? (b => b && b.a > .3 ? b.hex : undefined)(parseColor(cs.backgroundColor)) : undefined, _up: upper };
  }

  async function slideToPptx(pptx, el, model) {
    const base = el.getBoundingClientRect();
    const S = pptx.addSlide();
    const pos = r => ({ x: (r.left - base.left) * PX, y: (r.top - base.top) * PX, w: r.width * PX, h: r.height * PX });
    // nền
    const deco = el.querySelector('svg.decor');
    const bg = await svgToPng(deco, 1280, 720, 1.5, true);
    if (bg) S.background = { data: bg };
    for (const n of el.querySelectorAll('[data-x]')) {
      const kind = n.dataset.x; if (kind === 'bg') continue;
      const r = n.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      const cs = getComputedStyle(n); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      const p = pos(r);
      if (kind === 'img') {
        const im = n.tagName === 'IMG' ? n : n.querySelector('img');
        if (im && im.src) { const ir = im.getBoundingClientRect(); S.addImage(Object.assign({ data: im.src.startsWith('data:') ? im.src : await toData(im) }, pos(ir))); continue; }
        const svg = n.tagName.toLowerCase() === 'svg' ? n : n.querySelector('svg');
        if (svg) { const sr = svg.getBoundingClientRect(); const png = await svgToPng(svg, Math.round(sr.width), Math.round(sr.height), 2); if (png) S.addImage(Object.assign({ data: png }, pos(sr))); }
        continue;
      }
      if (kind === 'chart' && model.chart) { addChart(pptx, S, model.chart, p, el); continue; }
      if (kind === 'table') { addTable(S, n, p); continue; }
      // khung
      const bgc = parseColor(cs.backgroundColor), bw = ['Top', 'Right', 'Bottom', 'Left'].map(k => parseFloat(cs['border' + k + 'Width']) || 0);
      const bmin = Math.min(...bw), bcol = parseColor(cs.borderTopColor);
      const hasFill = bgc && bgc.a > .02, hasLine = bmin > 0 && bcol && bcol.a > .05 && cs.borderTopStyle !== 'none';
      const radS = cs.borderTopLeftRadius.split(' ')[0], rad = radS.endsWith('%') ? parseFloat(radS) / 100 * Math.min(r.width, r.height) : (parseFloat(radS) || 0);
      if (hasFill || hasLine || kind === 'box') {
        if (hasFill || hasLine) {
          const circle = rad >= Math.min(r.width, r.height) / 2 - 1 && Math.abs(r.width - r.height) < 4;
          const o = Object.assign({}, p, {
            fill: hasFill ? { color: bgc.hex, transparency: Math.round((1 - bgc.a) * 100) } : { type: 'none' },
            line: hasLine ? { color: bcol.hex, width: bmin * .75, dashType: cs.borderTopStyle === 'dashed' ? 'dash' : cs.borderTopStyle === 'dotted' ? 'sysDot' : 'solid', transparency: Math.round((1 - bcol.a) * 100) } : { type: 'none' },
          });
          const sh = shadowOf(cs); if (sh) o.shadow = sh;
          if (!circle && rad > 0) o.rectRadius = Math.min(rad, Math.min(r.width, r.height) / 2) * PX;
          S.addShape(circle ? pptx.ShapeType.ellipse : rad > 0 ? pptx.ShapeType.roundRect : pptx.ShapeType.rect, o);
        }
        // dải màu nhấn (viền dày một cạnh)
        ['Top', 'Right', 'Bottom', 'Left'].forEach((k, i) => {
          if (bw[i] > bmin + 2) {
            const c = parseColor(cs['border' + k + 'Color']); if (!c || c.a < .05) return;
            const t = bw[i] * PX;
            const st = i === 0 ? { x: p.x, y: p.y, w: p.w, h: t } : i === 2 ? { x: p.x, y: p.y + p.h - t, w: p.w, h: t } : i === 3 ? { x: p.x, y: p.y, w: t, h: p.h } : { x: p.x + p.w - t, y: p.y, w: t, h: p.h };
            S.addShape(pptx.ShapeType.rect, Object.assign(st, { fill: { color: c.hex }, line: { type: 'none' } }));
          }
        });
        if (kind === 'box') continue;
      }
      // chữ
      const runs = runsOf(n); if (!runs.length) continue;
      const up = cs.textTransform === 'uppercase';
      const pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0, pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0;
      // dấu đầu dòng
      if (n.tagName === 'LI') {
        const bcs = getComputedStyle(n, '::before');
        let mk = bcs.content && bcs.content !== 'none' && bcs.content !== '""' ? bcs.content.replace(/^["']|["']$/g, '') : '●';
        if (mk === 'attr(data-mark)') mk = n.dataset.mark || '•';
        if (n.dataset.mark) mk = n.dataset.mark;
        const mc = parseColor(bcs.backgroundColor && parseColor(bcs.backgroundColor) && parseColor(bcs.backgroundColor).a > .1 ? bcs.backgroundColor : bcs.color) || { hex: '333333' };
        S.addText(mk, { x: p.x, y: p.y, w: Math.max(pl, 24) * PX, h: Math.min(p.h, parseFloat(cs.lineHeight) || 40) * PX, fontSize: parseFloat(cs.fontSize) * .7, color: mc.hex, bold: true, margin: 0, valign: 'top', fontFace: 'Arial' });
      }
      const lh = parseFloat(cs.lineHeight), fs = parseFloat(cs.fontSize);
      const ta = cs.textAlign === 'center' ? 'center' : cs.textAlign === 'right' || cs.textAlign === 'end' ? 'right' : 'left';
      const centerBox = /grid|flex/.test(cs.display) && (cs.placeItems.includes('center') || cs.alignItems === 'center') && (cs.justifyContent === 'center' || cs.placeItems.includes('center'));
      const textRuns = runs.map(rn => ({ text: up ? rn.text.toUpperCase() : rn.text, options: runOpt(rn.cs, up, rn.con) }));
      const o = {
        x: p.x + pl * PX, y: p.y + pt * PX, w: Math.max(.2, p.w - (pl + pr) * PX) * 1.03, h: Math.max(.2, p.h - (pt + pb) * PX),
        margin: 0, valign: centerBox || /^(B|SPAN)$/.test(n.tagName) && n.parentElement && /qz-o|ag|q |step|cyc|sec-num/.test(n.parentElement.className + ' ') && n.tagName === 'B' ? 'middle' : 'top',
        align: centerBox ? 'center' : ta, wrap: true, fit: 'shrink',
      };
      if (lh && fs) o.lineSpacingMultiple = Math.max(.8, Math.min(1.6, lh / fs * .92));
      if (!(hasFill || hasLine)) { /* chữ trơn */ }
      S.addText(textRuns, o);
    }
    const nt = [model.note, model.type === 'quiz' && model.quiz && model.quiz.ans >= 0 ? 'Đáp án: ' + 'ABCD'[model.quiz.ans] : ''].filter(Boolean).join('\n');
    if (nt) S.addNotes(model.ghiChuDong ? nt : nt.split(/\n+/).filter(Boolean).join('  •  '));
  }
  async function toData(im) {
    try { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/png'); }
    catch (e) {
      // ảnh để trên kho tệp (link http): tải về rồi đổi thành dữ liệu để nhét vào file PowerPoint
      try { const b = await (await fetch(im.src, { mode: 'cors' })).blob(); return await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); }); }
      catch (e2) { return im.src; }
    }
  }
  function addChart(pptx, S, ch, p, el) {
    const th = el.style, col = v => th.getPropertyValue(v).trim().replace('#', '');
    const colors = [1, 2, 3, 4, 5].map(i => col('--a' + i));
    const tx = col('--tx'), mu = col('--mu'), fb = th.getPropertyValue('--fb').replace(/['"]/g, '').trim();
    const data = ch.series.map(s => ({ name: s.name, labels: ch.labels, values: s.values }));
    const kind = ch.kind;
    const type = kind === 'donut' ? pptx.ChartType.doughnut : kind === 'pie' ? pptx.ChartType.pie : kind === 'line' ? pptx.ChartType.line : kind === 'area' ? pptx.ChartType.area : kind === 'radar' ? pptx.ChartType.radar : pptx.ChartType.bar;
    const o = Object.assign({}, p, {
      chartColors: ['line', 'area', 'radar'].includes(kind) || ch.series.length > 1 ? colors : ch.labels.map((_, i) => colors[i % 5]),
      showValue: true, dataLabelFontFace: fb, dataLabelFontSize: 13, dataLabelColor: kind === 'donut' || kind === 'pie' ? 'FFFFFF' : tx, dataLabelFontBold: true,
      catAxisLabelFontFace: fb, valAxisLabelFontFace: fb, catAxisLabelColor: tx, valAxisLabelColor: mu, catAxisLabelFontSize: 13, valAxisLabelFontSize: 12,
      showLegend: kind === 'donut' || kind === 'pie' || ch.series.length > 1, legendPos: kind === 'donut' || kind === 'pie' ? 'r' : 't', legendFontFace: fb, legendFontSize: 14, legendColor: tx,
      valGridLine: { color: 'D0D0D0', style: 'dash', size: .75 }, catGridLine: { style: 'none' },
    });
    if (type === pptx.ChartType.bar) Object.assign(o, { barDir: kind === 'bar' || kind === 'progress' ? 'bar' : 'col', barGrouping: kind === 'stacked' ? 'stacked' : 'clustered', barGapWidthPct: 60, catAxisOrientation: kind === 'bar' || kind === 'progress' ? 'maxMin' : 'minMax', valAxisLabelFormatCode: '#,##0' });
    if (kind === 'donut') Object.assign(o, { holeSize: 55, showPercent: true, showValue: false });
    if (kind === 'pie') Object.assign(o, { showPercent: true, showValue: false });
    if (kind === 'line') Object.assign(o, { lineSize: 4, lineDataSymbol: 'circle', lineDataSymbolSize: 10 });
    if (kind === 'progress') Object.assign(o, { valAxisMaxVal: 100, valAxisMinVal: 0 });
    if (kind === 'area') Object.assign(o, { showValue: false });
    if (kind === 'radar') Object.assign(o, { radarStyle: 'marker', lineSize: 3, showValue: false });
    S.addChart(type, data, o);
  }
  function addTable(S, tbl, p) {
    const rows = [...tbl.querySelectorAll('tr')].map(tr => [...tr.children].map(td => {
      const cs = getComputedStyle(td), bg = parseColor(cs.backgroundColor), c = parseColor(cs.color);
      const o = { fontFace: fam(cs.fontFamily), fontSize: parseFloat(cs.fontSize) * .75, color: c ? c.hex : '000000', bold: +cs.fontWeight >= 600, valign: 'top', margin: [4, 8, 4, 8] };
      if (bg && bg.a > .02) o.fill = { color: bg.hex, transparency: Math.round((1 - bg.a) * 100) };
      return { text: td.innerText.trim(), options: o };
    }));
    const colW = [...(tbl.querySelector('tr') || { children: [] }).children].map(c => c.getBoundingClientRect().width * PX);
    S.addTable(rows, { x: p.x, y: p.y, w: p.w, colW, border: { type: 'solid', pt: .75, color: 'CCCCCC' }, autoPage: false });
  }

  async function xuat(deck, theme, onProg, newCtx, mkSlide) {
    await loadLib();
    await document.fonts.ready;
    const pptx = new window.PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE';
    pptx.title = deck.title; pptx.author = 'Cô Thùy Tin'; pptx.company = 'CoThuyTools';
    pptx.theme = { headFontFace: theme.f.t, bodyFontFace: theme.f.b };
    const hold = document.createElement('div');
    hold.style.cssText = 'position:fixed;left:-30000px;top:0;width:1280px;height:720px;overflow:hidden;pointer-events:none';
    document.body.appendChild(hold);
    const ctx = newCtx();
    try {
      for (let i = 0; i < deck.slides.length; i++) {
        onProg && onProg(i + 1, deck.slides.length);
        hold.innerHTML = '';
        const el = mkSlide(deck.slides[i], i, theme, ctx);
        hold.appendChild(el);
        window.TS_RENDER.fit(el);
        await new Promise(r => requestAnimationFrame(r));
        await slideToPptx(pptx, el, deck.slides[i]);
      }
    } finally { hold.remove(); }
    const ten = (deck.title || 'bai-giang').replace(/[\\/:*?"<>|]+/g, ' ').slice(0, 80).trim();
    await pptx.writeFile({ fileName: ten + ' - ' + theme.ten + '.pptx' });
  }
  window.TS_PPTX = { xuat, loadLib };
})();
