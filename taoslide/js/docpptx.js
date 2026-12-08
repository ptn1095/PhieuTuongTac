// ĐỌC FILE POWERPOINT (.pptx): mỗi slide cũ → tiêu đề + gạch đầu dòng + bảng + biểu đồ (lấy số liệu) + ảnh + ghi chú.
(function () {
  'use strict';
  const xml = t => new DOMParser().parseFromString(t, 'application/xml');
  const tags = (n, t) => n ? Array.from(n.getElementsByTagName(t)) : [];
  const one = (n, t) => tags(n, t)[0] || null;
  const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', bmp: 'image/bmp', webp: 'image/webp', svg: 'image/svg+xml' };
  function duongDan(goc, dich) { // goc: 'ppt/slides/slide1.xml', dich: '../media/image1.png'
    if (dich.startsWith('/')) return dich.slice(1);
    const p = goc.split('/'); p.pop();
    dich.split('/').forEach(x => { if (x === '..') p.pop(); else if (x !== '.') p.push(x); });
    return p.join('/');
  }
  async function rels(zip, path) {
    const p = path.replace(/([^/]+)$/, '_rels/$1.rels'), f = zip.file(p), m = {};
    if (!f) return m;
    tags(xml(await f.async('string')), 'Relationship').forEach(r => { m[r.getAttribute('Id')] = { t: r.getAttribute('Target'), type: r.getAttribute('Type') || '', ext: r.getAttribute('TargetMode') === 'External' }; });
    return m;
  }
  function chuP(p) {
    let t = '';
    for (const n of p.childNodes) { if (n.nodeName === 'a:r' || n.nodeName === 'a:fld') t += tags(n, 'a:t').map(x => x.textContent).join(''); else if (n.nodeName === 'a:br') t += ' '; }
    return t.replace(/\s+/g, ' ').trim();
  }
  const viTri = n => { const o = one(n, 'a:off'); return o ? [+o.getAttribute('y') || 0, +o.getAttribute('x') || 0] : [0, 0]; };
  async function fromPptx(buf, opt, onProg) {
    await window.TS_PPTX.loadLib();
    const zip = await window.JSZip.loadAsync(buf);
    const pres = xml(await zip.file('ppt/presentation.xml').async('string')), pr = await rels(zip, 'ppt/presentation.xml');
    const ds = tags(pres, 'p:sldId').map(s => pr[s.getAttribute('r:id')]).filter(Boolean).map(r => duongDan('ppt/presentation.xml', r.t));
    const ra = { title: '', ga: false, slides: [] }, tatCa = [];
    for (let k = 0; k < ds.length; k++) {
      if (onProg) onProg(k + 1, ds.length);
      const path = ds[k], f = zip.file(path); if (!f) continue;
      const doc = xml(await f.async('string')), rl = await rels(zip, path);
      const tree = one(doc, 'p:spTree'); if (!tree) continue;
      // lấy mọi hình (kể cả trong nhóm), xếp theo vị trí trên → dưới, trái → phải
      const items = [];
      (function duyet(n) { for (const c of n.children) { if (c.nodeName === 'p:grpSp') duyet(c); else if (/^p:(sp|graphicFrame|pic)$/.test(c.nodeName)) items.push(c); } })(tree);
      items.sort((a, b) => { const A = viTri(a), B = viTri(b); return Math.abs(A[0] - B[0]) > 200000 ? A[0] - B[0] : A[1] - B[1]; });
      let tieuDe = '', phu = [], than = [], anh = null;
      // không có ô tiêu đề chuẩn → lấy khung chữ cỡ to nhất (≥ 24pt, ngắn) làm tiêu đề
      let toNhat = null;
      if (!items.some(it => { const ph = one(it, 'p:ph'); return ph && /title|ctrTitle/i.test(ph.getAttribute('type') || ''); })) {
        let best = 0;
        items.forEach(it => { if (it.nodeName !== 'p:sp' || one(it, 'p:ph')) return; const sz = Math.max(0, ...tags(it, 'a:rPr').concat(tags(it, 'a:defRPr')).map(r => +(r.getAttribute('sz') || 0))); const t = tags(one(it, 'p:txBody'), 'a:p').map(chuP).join(' '); if (sz >= 2400 && t && /\p{L}{2}/u.test(t) && t.length <= 120 && sz > best) { best = sz; toNhat = it; } });
      }
      for (const it of items) {
        const ph = one(it, 'p:ph'), phT = ph ? (ph.getAttribute('type') || 'body') : '';
        if (/^(sldNum|dt|ftr|hdr)$/.test(phT)) continue;
        if (it.nodeName === 'p:sp') {
          if (it === toNhat) { tieuDe = tags(one(it, 'p:txBody'), 'a:p').map(chuP).filter(Boolean).join(' '); continue; }
          const ps = tags(one(it, 'p:txBody'), 'a:p').map(p => ({ t: chuP(p), pPr: one(p, 'a:pPr') })).filter(x => x.t);
          if (!ps.length) continue;
          if (/title|ctrTitle/i.test(phT) && !tieuDe) { tieuDe = ps.map(x => x.t).join(' '); continue; }
          if (phT === 'subTitle') { phu.push(...ps.map(x => x.t)); continue; }
          ps.forEach(x => {
            const lvl = x.pPr ? +(x.pPr.getAttribute('lvl') || 0) : 0, khong = x.pPr && one(x.pPr, 'a:buNone'), co = x.pPr && (one(x.pPr, 'a:buChar') || one(x.pPr, 'a:buAutoNum'));
            const laQuiz = /^(Câu\s*\d+|[A-D]\s*[.)]\s|Đáp án)/i.test(x.t);
            if (/^[\d\s.,:%★]{1,4}$/.test(x.t) || !/[\p{L}\d]/u.test(x.t)) return; // số trang, số thứ tự lẻ, biểu tượng
            // giữ nguyên là gạch đầu dòng để công cụ không tự biến thành đề mục mới (mỗi slide cũ = một slide)
            than.push(laQuiz ? { k: 'p', text: x.t } : { k: 'li', text: x.t, d: khong && !co ? 0 : Math.min(2, lvl) });
          });
        } else if (it.nodeName === 'p:graphicFrame') {
          const tbl = one(it, 'a:tbl');
          if (tbl) { than.push({ k: 'table', rows: tags(tbl, 'a:tr').map(tr => tags(tr, 'a:tc').map(tc => { const t = tags(tc, 'a:p').map(chuP).filter(Boolean); return { text: t.join(' '), blocks: t.map(x => ({ k: 'p', text: x })) }; })) }); continue; }
          const ch = one(it, 'c:chart');
          if (ch && rl[ch.getAttribute('r:id')]) {
            const cp = duongDan(path, rl[ch.getAttribute('r:id')].t), cf = zip.file(cp); if (!cf) continue;
            const cx = xml(await cf.async('string')), sers = tags(cx, 'c:ser'); if (!sers.length) continue;
            const vals = n => tags(n, 'c:pt').sort((a, b) => +a.getAttribute('idx') - +b.getAttribute('idx')).map(p => (one(p, 'c:v') || {}).textContent || '');
            const cats = vals(one(sers[0], 'c:cat')), names = sers.map((s, i) => { const v = tags(one(s, 'c:tx'), 'c:v'); return v[0] ? v[0].textContent : 'Dãy ' + (i + 1); });
            const cot = sers.map(s => vals(one(s, 'c:val')));
            const tt = tags(one(cx, 'c:title'), 'a:t').map(x => x.textContent).join('').trim();
            if (tt) than.push({ k: 'p', text: tt + ':' });
            const cell = t => ({ text: String(t), blocks: [{ k: 'p', text: String(t) }] });
            than.push({ k: 'table', rows: [[cell(''), ...names.map(cell)], ...cats.map((c, i) => [cell(c), ...cot.map(v => cell(v[i] != null ? String(+(+v[i]).toFixed(2)) : ''))])] });
          }
        } else if (it.nodeName === 'p:pic' && !anh) {
          const bl = one(it, 'a:blip'), r = bl && rl[bl.getAttribute('r:embed')];
          if (!r || r.ext) continue;
          const mp = duongDan(path, r.t), ext = (mp.split('.').pop() || '').toLowerCase(), mf = zip.file(mp);
          if (!mf || !MIME[ext]) continue;
          const b64 = await mf.async('base64');
          if (b64.length < 20000) continue; // bỏ logo, biểu tượng nhỏ
          anh = { k: 'img', src: `data:${MIME[ext]};base64,${b64}` };
        }
      }
      // ghi chú của slide
      const nr = Object.values(rl).find(r => /notesSlide/.test(r.type));
      let ghi = '';
      if (nr) { const nf = zip.file(duongDan(path, nr.t)); if (nf) { const nd = xml(await nf.async('string')); ghi = tags(nd, 'p:sp').filter(sp => { const ph = one(sp, 'p:ph'); return ph && ph.getAttribute('type') === 'body'; }).flatMap(sp => tags(sp, 'a:p').map(chuP)).filter(Boolean).join('\n'); } }
      if (!tieuDe && than.length && than[0].k !== 'table') { tieuDe = than.shift().text; }
      if (!tieuDe && !than.length && !anh) continue;
      if (!ra.slides.length) {
        ra.title = tieuDe || 'Bài giảng';
        const sub = phu.concat(than.filter(b => b.k !== 'table').map(b => b.text)).filter(t => t && t.length < 120 && t.toUpperCase() !== t).slice(0, 2).join(' · ');
        ra.slides.push({ type: 'cover', title: ra.title, sub, note: ghi || undefined });
        continue;
      }
      // chữ cái phương án đứng riêng ("A" rồi "Ngăn lạnh") → "A. Ngăn lạnh"
      for (let i = 0; i < than.length - 1; i++) if (than[i].text && /^[A-D][.)]?$/.test(than[i].text.trim()) && than[i + 1].text) { than.splice(i, 2, { k: 'p', text: than[i].text.trim()[0] + '. ' + than[i + 1].text }); }
      if (than.filter(b => /^[A-D][.)]\s/.test(b.text || '')).length >= 2) {
        than.forEach(b => { if (b.k === 'li') b.k = 'p'; });
        const cq = (tieuDe || '').match(/^(Câu|Bài)\s*(\d+)\s*[:.)]?\s*(.*)$/i), iq = than.findIndex(b => b.text && !/^[A-D][.)]\s/.test(b.text));
        if (cq && iq >= 0 && !/^(Câu|Bài)\s*\d+/i.test(than[iq].text)) than[iq].text = 'Câu ' + cq[2] + ': ' + (cq[3] ? cq[3] + ' ' : '') + than[iq].text;
        else if (!cq && iq >= 0 && !/^(Câu|Bài)\s*\d+/i.test(than[iq].text)) than[iq].text = 'Câu 1: ' + than[iq].text;
      }
      // slide "Cảm ơn" cuối → dùng slide kết của công cụ
      if (k === ds.length - 1 && /^(cảm ơn|thank)/i.test(tieuDe || '')) continue;
      // dựng riêng từng slide cũ: một slide PowerPoint → một (hoặc vài, nếu quá nhiều chữ) slide mới
      const bl = [{ k: 'h', lv: 1, text: tieuDe || ra.title }, ...phu.map(t => ({ k: 'li', text: t, d: 0 })), ...than];
      if (anh) bl.push(anh);
      tatCa.push(...bl.filter(b => b.k !== 'img')); if (ghi) tatCa.push({ k: 'note', text: ghi.replace(/\n/g, ' ') });
      let moi = [];
      try { moi = window.TS_PARSE.build(bl, { mode: 'tl' }).slides.filter(x => x.type !== 'cover' && x.type !== 'end'); } catch (e) { console.error(e); }
      if (!moi.length) moi = [anh ? { type: 'image', title: tieuDe, img: anh.src } : { type: 'section', title: tieuDe || ('Slide ' + (k + 1)) }];
      moi.forEach(x => { if (!x.title || x.title === ra.title && tieuDe) x.title = tieuDe || x.title; });
      moi = gop(moi, tieuDe);
      if (ghi) moi[0].note = ghi;
      ra.slides.push(...moi);
    }
    if (!ra.slides.length) throw new Error('Không thấy chữ trong file PowerPoint.');
    if (ra.slides[ra.slides.length - 1].type !== 'end') ra.slides.push({ type: 'end', title: 'Cảm ơn các em!', sub: 'Chúc các em học tốt' });
    ra.md = '# ' + ra.title + '\n\n' + window.TS_PARSE.toMd(tatCa);
    return ra;
  }
  // gom các slide công cụ tách ra về lại một slide (giữ đúng số slide của file gốc)
  function gop(moi, tieuDe) {
    if (moi.length < 2) return moi;
    const bd = moi.find(x => x.type === 'chart'); if (bd) return [bd];
    const tn = moi.filter(x => x.type === 'quiz'); if (tn.length) return tn;
    const img = (moi.find(x => x.img) || {}).img;
    const ds = [];
    moi.forEach(x => {
      (x.items || []).forEach(t => ds.push(typeof t === 'string' ? { t, d: 0 } : t));
      (x.cards || []).forEach(c => ds.push({ t: c.s ? c.t + ': ' + c.s : c.t, d: 0 }));
      (x.steps || []).forEach(t => ds.push({ t, d: 0 }));
      (x.timeline || []).forEach(t => ds.push({ t: t.time + ': ' + t.text, d: 0 }));
      (x.stats || []).forEach(t => ds.push({ t: t.num + (t.unit || '') + ' ' + (t.label || ''), d: 0 }));
      if (x.left) { ds.push({ t: x.left.title, d: 0 }, ...x.left.items.map(t => ({ t: t.t || t, d: 1 })), { t: x.right.title, d: 0 }, ...x.right.items.map(t => ({ t: t.t || t, d: 1 }))); }
      if (x.def) ds.push({ t: (x.term ? '' : '') + x.def, d: 0 });
      if (x.lead) ds.unshift({ t: x.lead, d: 0 });
    });
    const coBang = moi.filter(x => x.type === 'table');
    if (coBang.length || ds.length > 9 || !ds.length) { const r = moi.filter(x => x.type !== 'image' && x.type !== 'section'); if (img && r[0] && !r[0].img && ['bullets', 'definition'].includes(r[0].type)) r[0].img = img; return r.length ? r : moi; }
    const o = { type: 'bullets', title: tieuDe || moi[0].title, items: ds };
    if (img) o.img = img;
    return [o];
  }
  window.TS_DOCPPTX = { fromPptx };
})();
