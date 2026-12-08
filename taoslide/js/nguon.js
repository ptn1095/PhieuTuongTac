// CÁC NGUỒN NỘI DUNG KHÁC WORD: PDF, link trang web, nội dung dán (giữ định dạng). Tất cả chạy trên trình duyệt.
(function () {
  'use strict';
  const PS = () => window.TS_PARSE;
  const nfc = s => String(s || '').normalize('NFC').replace(/[   \t]/g, ' ').replace(/\s+/g, ' ').trim();

  // ---------- PDF ----------
  let pdfLib = null;
  async function loadPdf() {
    if (pdfLib) return pdfLib;
    const base = new URL('vendor/', location.href).href;
    pdfLib = await import(base + 'pdf.min.mjs');
    pdfLib.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.mjs';
    return pdfLib;
  }
  async function pdfBlocks(arrayBuffer, onProg) {
    const lib = await loadPdf();
    const doc = await lib.getDocument({ data: arrayBuffer }).promise;
    const pages = [];
    for (let p = 1; p <= doc.numPages; p++) {
      onProg && onProg(p, doc.numPages);
      const page = await doc.getPage(p);
      const tc = await page.getTextContent();
      const vh = page.getViewport({ scale: 1 }).height;
      // tên phông thật (để biết chữ đậm)
      try { await page.getOperatorList(); } catch (e) { }
      const fontName = id => { try { const f = page.commonObjs.get(id); return (f && (f.name || f.loadedName)) || ''; } catch (e) { return ''; } };
      const fcache = {};
      // gom chữ thành dòng theo toạ độ y; trong dòng, khoảng trống lớn → tách ô (cột bảng)
      const items = tc.items.filter(it => it.str !== undefined).map(it => { const fn = fcache[it.fontName] || (fcache[it.fontName] = fontName(it.fontName) + ' ' + ((tc.styles[it.fontName] || {}).fontFamily || '')); return { s: it.str, x: it.transform[4], y: vh - it.transform[5], h: Math.abs(it.transform[3]) || it.height || 10, w: it.width, bold: /bold|black|heavy|semibold|demi/i.test(fn) }; });
      items.sort((a, b) => a.y - b.y || a.x - b.x);
      const lines = [];
      for (const it of items) {
        if (!it.s.trim() && !lines.length) continue;
        const L = lines[lines.length - 1];
        if (L && Math.abs(L.y - it.y) <= Math.max(2, Math.min(L.h || it.h, it.h) * .45)) {
          const seg = L.segs[L.segs.length - 1];
          const gap = it.x - seg.xe;
          if (it.s.trim() && gap > Math.max(10, it.h * 1.1)) L.segs.push({ t: it.s, x: it.x, xe: it.x + it.w });
          else if (!it.s.trim()) { if (!/\s$/.test(seg.t)) seg.t += ' '; }
          else { seg.t += (gap > it.h * .18 && !/\s$/.test(seg.t) ? ' ' : '') + it.s; seg.xe = Math.max(seg.xe, it.x + it.w); }
          if (it.s.trim()) { L.h = Math.max(L.h, it.h); L.n += it.s.length; if (it.bold) L.b += it.s.length; }
        } else lines.push({ segs: [{ t: it.s, x: it.x, xe: it.x + it.w }], x: it.x, y: it.y, h: it.s.trim() ? it.h : 0, n: it.s.length, b: it.bold ? it.s.length : 0 });
      }
      lines.forEach(l => { l.segs = l.segs.map(g => Object.assign(g, { t: nfc(g.t.replace(/^[\uF000-\uF0FF]\s*/, '• ')) })).filter(g => g.t); l.t = l.segs.map(g => g.t).join(' '); l.x = l.segs.length ? l.segs[0].x : l.x; l.xe = l.segs.length ? l.segs[l.segs.length - 1].xe : l.x; l.pg = p; l.vh = vh; });
      pages.push(lines.filter(l => l.t));
    }
    if (!pages.some(p => p.length)) throw new Error('scan');
    // bỏ đầu trang/chân trang lặp lại và số trang
    const cnt = {};
    pages.forEach(p => new Set(p.map(l => l.t.replace(/\d+/g, '#'))).forEach(k => cnt[k] = (cnt[k] || 0) + 1));
    const rep = (k, l) => pages.length >= 3 && cnt[k] >= Math.max(3, pages.length * .6) && (l.y < l.vh * .1 || l.y > l.vh * .9);
    const all = pages.flatMap(p => p.filter(l => !rep(l.t.replace(/\d+/g, '#'), l) && !/^(trang\s*)?\d{1,3}(\s*\/\s*\d{1,3})?$/i.test(l.t)).map((l, i, arr) => Object.assign(l, { gapBefore: i ? l.y - arr[i - 1].y : 999 })));
    // cỡ chữ thân bài = cỡ phổ biến nhất (theo số kí tự)
    const hist = {};
    all.forEach(l => { const k = Math.round(l.h); hist[k] = (hist[k] || 0) + l.n; });
    const body = +Object.entries(hist).sort((a, b) => b[1] - a[1])[0][0] || 11;
    const big = [...new Set(all.filter(l => l.h >= body * 1.18 && l.t.length < 140).map(l => Math.round(l.h)))].sort((a, b) => b - a);
    // ghép dòng thành đoạn; vùng nhiều cột → bảng
    const out = [];
    let cur = null, prevLine = null;
    const tables = findTables(all);
    // lề phải/trái của từng trang: dòng kết thúc sớm (ngắn) là hết đoạn
    const right = {}, left = {};
    all.forEach(l => { right[l.pg] = Math.max(right[l.pg] || 0, l.xe); left[l.pg] = Math.min(left[l.pg] == null ? 1e9 : left[l.pg], l.x); });
    const full = l => l && l.xe > right[l.pg] - (right[l.pg] - left[l.pg]) * .12;
    const startsNew = t => /^([-+•*–—●○■□◆◇►▪✓✔➢➤→·∙\uF000-\uF0FF]|\d{1,2}\s*[.)]|[a-zđ]\s*\)|[A-D]\s*[.)]\s|[IVX]{1,4}\s*[.)]|Câu\s*\d|Bước\s*\d|Hoạt động|HĐ\s*\d)/i.test(t);
    for (let li = 0; li < all.length; li++) {
      const l = all[li];
      const tb = tables.find(t => t.from === li);
      if (tb) { out.push(tb.block); cur = null; li = tb.to; continue; }
      const isH = l.h >= body * 1.18 && l.t.length < 140;
      if (isH) {
        const lv = Math.min(3, big.indexOf(Math.round(l.h)) + 1) || 2;
        const prev = out[out.length - 1];
        if (cur && cur.k === 'h' && cur.lv === lv && l.gapBefore < l.h * 1.6) { cur.text += ' ' + l.t; continue; }
        cur = { k: 'h', lv, text: l.t }; out.push(cur); void prev; continue;
      }
      const bold = l.b >= l.n * .7;
      const cont = cur && cur.k === 'p' && !cur.bold && !bold && l.gapBefore > 0 && l.gapBefore < l.h * 1.75 && !startsNew(l.t) && (!/[:.;!?]$/.test(cur.text) || /(^|\s)[A-D][.)]$/.test(cur.text)) && full(prevLine) && Math.abs(l.x - prevLine.x) < 30 && cur.text.length < 900;
      if (cont) cur.text += ' ' + l.t;
      else { cur = { k: 'p', text: l.t, bold }; out.push(cur); }
      prevLine = l;
    }
    return out;
  }
  // vùng các dòng có ≥2 ô thẳng cột → bảng
  function findTables(all) {
    const res = [];
    for (let i = 0; i < all.length; i++) {
      if (all[i].segs.length < 2) continue;
      let cols = all[i].segs.map(g => g.x), j = i;
      const near = x => cols.findIndex(c => Math.abs(c - x) < 14);
      while (j + 1 < all.length) {
        const n = all[j + 1], gapY = n.pg !== all[j].pg ? (n.y < 140 ? n.h : 1e9) : n.y - all[j].y;
        if (gapY < 0 || gapY > Math.max(n.h, 8) * 3.2) break;
        if (n.segs[0].x < Math.min(...cols) - 2) break; // chữ ngoài bảng (sát lề trái)
        if (n.segs.every(g => near(g.x) < 0)) break;
        n.segs.forEach(g => { if (near(g.x) < 0 && g.x > Math.min(...cols)) cols.push(g.x); });
        j++;
      }
      if (j - i < 2) continue;
      cols.sort((a, b) => a - b);
      const colOf = x => { let k = 0; cols.forEach((c, idx) => { if (x >= c - 14) k = idx; }); return k; };
      const lines = all.slice(i, j + 1);
      const perLine = lines.every(l => l.segs.length === cols.length);
      let rows;
      if (perLine) rows = lines.map(l => l.segs.map(g => g.t));
      else {
        // bảng nhiều dòng trong ô: dòng đầu là tiêu đề, phần còn lại gom theo cột
        const head = new Array(cols.length).fill(''), body = cols.map(() => []);
        lines[0].segs.forEach(g => head[colOf(g.x)] = g.t);
        lines.slice(1).forEach(l => l.segs.forEach(g => { const c = body[colOf(g.x)]; if (c.length && /^[a-zà-ỹ(“"]/.test(g.t) && !/[.:;?!]$/.test(c[c.length - 1])) c[c.length - 1] += ' ' + g.t; else c.push(g.t); }));
        rows = [head, body];
      }
      const cell = v => Array.isArray(v) ? { text: v.join(' '), blocks: v.map(t => ({ k: 'p', text: t, bold: false })) } : { text: v, blocks: v ? [{ k: 'p', text: v, bold: false }] : [] };
      res.push({ from: i, to: j, block: { k: 'table', rows: rows.map(r => r.map(cell)) } });
      i = j;
    }
    return res;
  }
  async function fromPdf(arrayBuffer, opt, onProg) { return PS().build(await pdfBlocks(arrayBuffer, onProg), opt); }

  // ---------- HTML (trang web / nội dung dán) ----------
  const RAC = 'script,style,noscript,iframe,form,nav,header,footer,aside,button,select,input,svg,canvas,video,audio,figure>figcaption+*,[role=navigation],[role=banner],[role=contentinfo],[aria-hidden=true],.menu,.nav,.navbar,.sidebar,.breadcrumb,.comment,.comments,.share,.social,.advert,.ads,.related,.footer,.header';
  function mainContent(doc) {
    doc.querySelectorAll(RAC).forEach(n => n.remove());
    const cand = [...doc.querySelectorAll('article,main,[role=main],.content,.post,.entry-content,.article,.detail,#content')];
    let best = null, bs = 0;
    const score = el => [...el.querySelectorAll('p,li,td,h2,h3')].reduce((s, p) => s + Math.min(400, p.textContent.trim().length), 0);
    cand.forEach(c => { const s = score(c); if (s > bs) { bs = s; best = c; } });
    if (!best || bs < 300) {
      // khối có nhiều đoạn văn nhất
      doc.querySelectorAll('div,section').forEach(d => { const s = [...d.children].filter(c => /^(P|UL|OL|TABLE|H[1-6])$/.test(c.tagName)).reduce((a, c) => a + Math.min(400, c.textContent.trim().length), 0); if (s > bs) { bs = s; best = d; } });
    }
    return best || doc.body;
  }
  function cleanWordHtml(html) {
    // nội dung dán từ Word: bỏ các thẻ điều kiện
    return String(html).replace(/<!--\[if[\s\S]*?endif\]-->/gi, '').replace(/<o:p>[\s\S]*?<\/o:p>/gi, '');
  }
  function htmlBlocks(html, opt) {
    const doc = new DOMParser().parseFromString(cleanWordHtml(html), 'text/html');
    // <br> → xuống dòng thành đoạn riêng
    doc.querySelectorAll('br').forEach(br => br.replaceWith(doc.createTextNode('\n')));
    // ảnh trang web không dùng được (khác máy chủ) → bỏ; ảnh nhúng sẵn thì giữ
    doc.querySelectorAll('img').forEach(im => { if (!/^data:image/.test(im.getAttribute('src') || '')) im.remove(); });
    const root = opt && opt.web ? mainContent(doc) : doc.body;
    let title = '';
    if (opt && opt.web) {
      const h1 = root.querySelector('h1') || doc.querySelector('h1');
      title = nfc((h1 && h1.textContent) || (doc.querySelector('meta[property="og:title"]') || {}).content || doc.title || '');
      if (h1 && !root.contains(h1)) root.insertBefore(h1, root.firstChild);
    }
    // đoạn có xuống dòng bên trong → tách
    root.querySelectorAll('p,div').forEach(p => {
      if (p.children.length === 0 && /\n/.test(p.textContent)) {
        const parts = p.textContent.split(/\n+/).map(s => s.trim()).filter(Boolean);
        if (parts.length > 1) { const frag = doc.createDocumentFragment(); parts.forEach(t => { const np = doc.createElement('p'); np.textContent = t; frag.appendChild(np); }); p.replaceWith(frag); }
      }
    });
    // div chỉ chứa chữ → coi như đoạn văn
    root.querySelectorAll('div,span.MsoNormal,section').forEach(d => {
      if (d.children.length === 0 && d.textContent.trim()) { const p = doc.createElement('p'); p.innerHTML = d.innerHTML; d.replaceWith(p); }
    });
    let blocks = PS().blocksFrom(root);
    // h1 của trang web → tiêu đề bài
    if (title) blocks = blocks.map(b => b.k === 'h' && nfc(b.text) === title ? Object.assign({}, b, { lv: 0 }) : b);
    return { blocks, title };
  }
  function fromHtml(html, opt) {
    const r = htmlBlocks(html, opt);
    const blocks = r.blocks.filter(b => !(b.k === 'h' && b.lv === 0));
    return PS().build(blocks, Object.assign({}, opt, { title: r.title }));
  }

  // ---------- Markdown (dịch vụ đọc trang web trả về) ----------
  function mdBlocks(md) {
    const out = [];
    const lines = String(md).replace(/\r/g, '').split('\n');
    let tbl = null;
    const strip = s => nfc(s.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]{1,3}([^*_`]+)[*_`]{1,3}/g, '$1').replace(/<[^>]+>/g, ''));
    for (const raw of lines) {
      const l = raw.trimEnd();
      if (/^\s*\|.*\|\s*$/.test(l)) {
        if (/^\s*\|[\s:|-]+\|\s*$/.test(l)) continue;
        const raw = l.trim().slice(1, -1).split('|');
        if (!tbl) { tbl = { k: 'table', rows: [] }; out.push(tbl); }
        tbl.rows.push(raw.map(c => {
          const bs = c.split(/<br\s*\/?>/i).map(x => x.trim()).filter(Boolean).map(x => { const li = /^[-•]\s+/.test(x), bold = /^\*\*.+\*\*$/.test(x), t = strip(x.replace(/^[-•]\s+/, '')); return li ? { k: 'li', text: t, d: 0 } : { k: 'p', text: t, bold }; }).filter(b => b.text);
          return { text: bs.map(b => b.text).join(' '), blocks: bs };
        }));
        continue;
      }
      tbl = null;
      if (!l.trim() || /^(={3,}|-{3,}|\*{3,})$/.test(l.trim())) continue;
      let m;
      if ((m = l.match(/^(#{1,6})\s+(.*)$/))) { const t = strip(m[2]); if (t) out.push({ k: 'h', lv: Math.min(3, Math.max(1, m[1].length - 1)), text: t }); }
      else if ((m = l.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/))) { const t = strip(m[3]); if (t) out.push({ k: 'li', text: t, d: Math.min(2, Math.floor(m[1].length / 2)), ord: /\d/.test(m[2]) }); }
      else if ((m = l.match(/^>\s?(.*)$/))) { const t = strip(m[1]); if (t) out.push({ k: 'p', text: t }); }
      else { const t = strip(l); if (t && !/^(Title|URL Source|Published Time|Markdown Content):/.test(t)) out.push({ k: 'p', text: t }); }
    }
    return out;
  }

  // ---------- Link trang web ----------
  // Trình duyệt không cho đọc thẳng trang của máy chủ khác, nên lần lượt thử: đọc thẳng → dịch vụ đọc trang (Jina Reader) → AllOrigins.
  async function fetchT(url, ms) {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), ms || 20000);
    try { const r = await fetch(url, { signal: ac.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.text(); }
    finally { clearTimeout(t); }
  }
  async function fromUrl(url, opt) {
    url = String(url).trim();
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    const u = new URL(url);
    if (/\.pdf$/i.test(u.pathname)) throw new Error('pdf-link');
    if (/docs\.google\.com\/document\/d\/([\w-]+)/.test(url)) {
      // Google Tài liệu đã chia sẻ công khai: lấy bản HTML
      const id = url.match(/document\/d\/([\w-]+)/)[1];
      try { return fromHtml(await fetchT(`https://docs.google.com/document/d/${id}/export?format=html`), opt); } catch (e) { /* thử cách khác */ }
    }
    const tries = [
      async () => fromHtml(await fetchT(url, 12000), Object.assign({ web: true }, opt)),
      async () => { const md = await fetchT('https://r.jina.ai/' + url, 30000); const tm = md.match(/^Title:\s*(.+)$/m); return PS().build(mdBlocks(md), Object.assign({}, opt, { title: tm ? nfc(tm[1]) : '' })); },
      async () => fromHtml(await fetchT('https://api.allorigins.win/raw?url=' + encodeURIComponent(url), 30000), Object.assign({ web: true }, opt)),
    ];
    let last;
    for (const f of tries) {
      try { const d = await f(); if (d && d.slides.length > 2) return d; last = new Error('ít nội dung'); } catch (e) { last = e; }
    }
    throw last || new Error('không đọc được');
  }
  window.TS_NGUON = { fromPdf, fromUrl, fromHtml, htmlBlocks, mdBlocks, pdfBlocks };
})();
