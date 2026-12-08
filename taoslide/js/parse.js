// ĐỌC FILE WORD → DÀN Ý SLIDE. Chạy hoàn toàn trên trình duyệt, không gọi AI.
// Nhận diện: tiêu đề, giáo án (mục tiêu, hoạt động, bảng GV–HS), danh sách, các bước, chu trình,
// mốc thời gian, so sánh, định nghĩa, câu hỏi, trắc nghiệm, số liệu → biểu đồ, bảng, hình ảnh.
(function () {
  'use strict';
  const nfc = s => String(s || '').normalize('NFC').replace(/[   \t]/g, ' ').replace(/\s+/g, ' ').trim();
  const bo = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const BULLET = /^([-+•*–—●○■□◆◇►▪✓✔➢➤→·∙\uF000-\uF0FF]|\d{1,2}\s*[.)]|[a-zđ]\s*\))\s+/i;

  // ---------- 1. HTML (từ mammoth) → khối ----------
  function blocksFrom(root, depth) {
    const out = [];
    depth = depth || 0;
    for (const n of root.childNodes) {
      if (n.nodeType !== 1) continue;
      const tag = n.tagName;
      if (/^H[1-6]$/.test(tag)) { const t = nfc(n.textContent); if (t) out.push({ k: 'h', lv: Math.min(3, +tag[1]), text: t }); imgs(n, out); }
      else if (tag === 'P') {
        const t = nfc(n.textContent);
        const strong = nfc([...n.querySelectorAll('strong,b')].map(x => x.textContent).join(' '));
        if (t) out.push({ k: 'p', text: t, bold: strong.length >= t.length * .8 });
        imgs(n, out);
      }
      else if (tag === 'UL' || tag === 'OL') {
        for (const li of n.children) {
          if (li.tagName !== 'LI') continue;
          const c = li.cloneNode(true); c.querySelectorAll('ul,ol').forEach(x => x.remove());
          const t = nfc(c.textContent);
          if (t) out.push({ k: 'li', text: t, d: depth, ord: tag === 'OL' });
          imgs(c, out);
          li.querySelectorAll(':scope > ul, :scope > ol').forEach(sub => out.push(...blocksFrom({ childNodes: [sub] }, depth + 1)));
        }
      }
      else if (tag === 'TABLE') {
        const rows = [];
        n.querySelectorAll(':scope > tbody > tr, :scope > thead > tr, :scope > tr').forEach(tr => {
          const cells = [...tr.children].filter(c => c.tagName === 'TD' || c.tagName === 'TH').map(c => ({ text: nfc(c.textContent), blocks: blocksFrom(c, 0), span: +(c.getAttribute('colspan') || 1) }));
          if (cells.length) rows.push(cells);
        });
        if (rows.length) out.push({ k: 'table', rows });
      }
      else if (tag === 'IMG') out.push({ k: 'img', src: n.getAttribute('src') });
      else out.push(...blocksFrom(n, depth));
    }
    return out;
  }
  function imgs(n, out) { n.querySelectorAll && n.querySelectorAll('img').forEach(im => { const s = im.getAttribute('src'); if (s && s.length > 400) out.push({ k: 'img', src: s }); }); }

  // văn bản thuần (dán vào ô) → khối
  function blocksFromText(txt) {
    return String(txt || '').split(/\r?\n/).map(nfc).filter(Boolean).map(t => ({ k: 'p', text: t, bold: false }));
  }

  // ---------- 2. Chuẩn hoá khối: gạch đầu dòng, đề mục ----------
  function headingLevel(b) {
    if (b.k === 'h') return b.lv;
    if (b.k !== 'p') return 0;
    const t = b.text, len = t.length, end = /[.;,?!…]$/.test(t) && !/[:]$/.test(t);
    if (/^(PHẦN|CHƯƠNG)\s/i.test(t) && len < 90) return 1;
    if (/^[IVX]{1,4}\s*[.\-–:)]\s*\S/.test(t) && len < 110) return 1;
    if (/^(Hoạt động|HOẠT ĐỘNG|HĐ)\s*\d*\s*[:.\-–]?/.test(t) && len < 130) return 2;
    if (/^\d{1,2}\s*[.)]\s*\S/.test(t) && !/^\d{1,2}\s*[.)]\s*\d/.test(t) && (b.bold || (len <= 60 && !end))) return 2;
    if ((/^[a-dđ]\s*\)\s*\S/.test(t) || /^[a-dđ]\.\s*\S/.test(t)) && (b.bold || (len <= 45 && !end))) return 3;
    if (b.bold && len <= 80 && !end && !/^(Câu|Đáp án)\s*\d*/i.test(t) && !/^[A-D]\s*[.)]\s/.test(t)) return 3;
    return 0;
  }
  function normalize(blocks) {
    const out = [];
    for (const b of blocks) {
      if (b.k === 'p') {
        const lv = headingLevel(b);
        if (lv) { out.push({ k: 'h', lv, text: b.text }); continue; }
        const m = b.text.match(BULLET);
        if (m && !/^\d{1,2}\s*[.)]\s*\d/.test(b.text)) {
          const sym = m[1];
          out.push({ k: 'li', text: b.text.slice(m[0].length).trim(), d: /^[+○◇▪∙·]/.test(sym) || /^[a-zđ]\s*\)/i.test(sym) ? 1 : 0, ord: /\d/.test(sym) });
          continue;
        }
        out.push(b);
      } else if (b.k === 'li') {
        const m = b.text.match(/^([-+•*–●○■►✓✔➢➤→])\s+/);
        out.push(m ? Object.assign({}, b, { text: b.text.slice(m[0].length) }) : b);
      } else out.push(b);
    }
    return out;
  }
  // bỏ số thứ tự/kí hiệu đầu đề mục để hiện trên slide
  function cleanTitle(t) {
    return nfc(String(t).replace(/^(PHẦN|CHƯƠNG)\s+[\dIVX]+\s*[.:\-–]?\s*/i, '').replace(/^[IVX]{1,4}\s*[.\-–:)]\s*/, '').replace(/^\d{1,2}\s*[.)]\s*/, '').replace(/^[a-dđ]\s*[).]\s*/i, '').replace(/[:：]\s*$/, ''));
  }
  const sentenceCase = t => (t === t.toUpperCase() && /[A-ZÀ-Ỹ]{4}/.test(t)) ? (t.charAt(0) + t.slice(1).toLowerCase()).replace(/([:–-]\s+)(\S)/g, (m, a, b) => a + b.toUpperCase()) : t;

  // ---------- 3. Giáo án: lọc lời GV, lấy nội dung cho học sinh ----------
  const GV_RE = /^(GV|Gv|gv|Giáo viên|GIÁO VIÊN|HS|Hs|hs|Học sinh|HỌC SINH|Các nhóm|Nhóm|Đại diện|Cả lớp)\b/;
  const BUOC_RE = /^(Bước\s*\d+|B\d+)\s*[:.\-–]?\s*(Chuyển giao|Giao nhiệm vụ|Thực hiện|Báo cáo|Kết luận|Đánh giá|Tổ chức|Nhận định)/i;
  function teacherLine(text) {
    // trả về {keep: văn bản giữ lại, q: câu hỏi} hoặc null
    if (BUOC_RE.test(text)) return { drop: true };
    if (!GV_RE.test(text)) return null;
    const quotes = [...text.matchAll(/[“"«]([^”"»]{6,})[”"»]/g)].map(m => nfc(m[1]));
    const qs = quotes.filter(q => /\?$/.test(q));
    if (qs.length) return { qs };
    const ci = text.indexOf(':');
    if (ci > 0) {
      const after = nfc(text.slice(ci + 1));
      if (/\?$/.test(after) && after.length > 8) return { qs: [after] };
      if (/(chốt|kết luận|nhấn mạnh|ghi bảng|tổng kết|lưu ý|ghi nhớ)/i.test(text.slice(0, ci)) && after.length > 8) return { keep: after, chot: true };
      if (/(giới thiệu|nêu|nhận xét)/i.test(text.slice(0, ci)) && after.length > 8) return { keep: after };
    }
    if (quotes.length) return { keep: quotes[0] };
    return { drop: true };
  }
  function isActivityTable(rows) {
    const head = bo(rows[0].map(c => c.text).join(' | '));
    return /(hoat dong|nhiem vu).*(gv|giao vien|hoc sinh|hs)|(gv|giao vien).*(hs|hoc sinh)|san pham du kien|noi dung can dat|du kien san pham/.test(head) && rows[0].length >= 2;
  }
  function flattenActivityTable(rows) {
    const head = rows[0].map(c => bo(c.text));
    let ci = head.findIndex(h => /(san pham|noi dung|du kien|ket qua|ghi bang|kien thuc)/.test(h) && !/hoat dong cua (gv|giao vien)/.test(h));
    if (ci < 0) ci = head.length - 1;
    const out = [];
    for (const r of rows.slice(1)) {
      if (r.length === 1) { out.push(...r[0].blocks.length ? r[0].blocks : [{ k: 'p', text: r[0].text, bold: true }]); continue; }
      r.forEach((c, i) => {
        if (i === ci) out.push(...c.blocks);
        else c.blocks.forEach(b => { // cột GV: chỉ lấy đề mục + câu hỏi + lời chốt
          if (b.k === 'p' || b.k === 'li') {
            if (headingLevel(b) === 2) { out.push(b); return; }
            const tl = teacherLine(b.text);
            if (tl && tl.qs) tl.qs.forEach(q => out.push({ k: 'p', text: q, q: true }));
            else if (tl && tl.keep) out.push({ k: 'p', text: tl.keep, chot: tl.chot });
            else if (!tl && /\?$/.test(b.text) && b.text.length < 200) out.push({ k: 'p', text: b.text.replace(BULLET, ''), q: true });
            else if (!tl && /^(Nhiệm vụ|Yêu cầu|Câu \d+|[A-D][.)]\s)/.test(b.text)) out.push(b);
            else out.push({ k: 'note', text: b.text });
          } else if (b.k === 'table' || b.k === 'img') out.push(b);
        });
      });
    }
    return out;
  }

  // ---------- 4. Nhận diện dạng nội dung ----------
  const NUM = '(\\d{1,3}(?:[.\\s]\\d{3})+|\\d+(?:[.,]\\d+)?)';
  const toNum = s => { s = String(s).trim(); if (/^\d{1,3}([.\s]\d{3})+$/.test(s)) return +s.replace(/[.\s]/g, ''); return +s.replace(',', '.'); };
  const DATA_RE = new RegExp('^(.{1,70}?)\\s*(?:[:\\-–=]|chiếm|là|có|đạt|khoảng)\\s*(?:khoảng\\s*)?' + NUM + '\\s*(%|phần trăm|triệu|nghìn|tỉ|km²|km|kg|tấn|m|cm|mm|độ|°C|năm|giờ|phút|giây|lần|người|học sinh|em|bạn|điểm|ha|lít|ml|đồng|GB|MB)?\\s*[.;]?$', 'i');
  function dataPoints(items) {
    const pts = [];
    for (const it of items) {
      const m = it.t.match(DATA_RE);
      if (!m) return null;
      pts.push({ label: nfc(m[1]).replace(/[:\-–,]$/, ''), v: toNum(m[2]), unit: (m[3] || '').replace('phần trăm', '%') });
    }
    return pts;
  }
  function tableNumeric(rows) {
    if (rows.length < 3 || rows[0].length < 2) return null;
    const head = rows[0].map(c => c.text), body = rows.slice(1).filter(r => r.length === head.length);
    if (body.length < 2) return null;
    const numCol = j => body.every(r => /^-?\s*\d+(?:[.,]\d+)?\s*(%|[a-zA-Zđ°²]{0,6})?$/.test(r[j].text.replace(/\s/g, '')) || /^\d{1,3}(\.\d{3})+$/.test(r[j].text));
    const cols = head.map((_, j) => j).filter(j => j > 0 && numCol(j));
    if (!cols.length) return null;
    // cột STT thì bỏ, nhãn lấy cột chữ đầu tiên
    let lab = 0; if (/^(stt|tt|số tt)$/i.test(head[0].trim()) && head.length > 2) lab = 1;
    const vcols = cols.filter(j => j !== lab);
    if (!vcols.length) return null;
    const unitOf = j => { const m = body[0][j].text.match(/(%|[a-zA-Zđ°²]+)$/); return m ? m[1] : ''; };
    return {
      labels: body.map(r => r[lab].text),
      series: vcols.map(j => ({ name: head[j], values: body.map(r => toNum(r[j].text.replace(/[^\d.,-]/g, '').replace(/[.,]$/, ''))) })),
      unit: unitOf(vcols[0]), labelHead: head[lab],
    };
  }
  function chartKind(labels, series, unit, title) {
    const tt = bo(title || '');
    const timeLab = labels.every(l => /^(năm\s*)?\d{4}$|^(tháng|tuần|ngày|lần|học kì|hk|kì)\s*\d+|^(t|q)\d+$/i.test(l.trim()));
    if (timeLab && labels.length >= 3) return series.length === 1 && labels.length >= 6 ? 'area' : 'line';
    if (labels.length >= 3 && labels.length <= 8 && series.length <= 3 && /(danh gia|nang luc|tieu chi|ki nang|ky nang|pham chat|muc do|diem manh)/.test(tt)) return 'radar';
    if (series.length > 1 && /(co cau|thanh phan|gom|bao gom|phan bo)/.test(tt)) return 'stacked';
    if (series.length === 1) {
      const s = series[0].values.reduce((a, b) => a + b, 0);
      if ((unit === '%' && s > 90 && s < 110) || /(co cau|thanh phan|chiem)/.test(tt) || (/ti le/.test(tt) && unit !== '%')) return labels.length <= 6 ? (labels.length <= 3 ? 'pie' : 'donut') : 'bar';
      if (unit === '%' && series[0].values.every(v => v >= 0 && v <= 100)) return 'progress';
    }
    if (labels.some(l => l.length > 14) || labels.length > 7) return 'bar';
    return 'column';
  }

  // ---------- 5. Dựng slide từ một mục ----------
  const MAX_ITEMS = 6, MAX_CHARS = 460;
  function itemsFrom(blocks) {
    return blocks.filter(b => b.k === 'p' || b.k === 'li').map(b => ({ t: b.text, d: b.k === 'li' ? b.d : 0, q: !!b.q }));
  }
  function splitChunks(items) {
    const out = []; let cur = [], ch = 0;
    for (const it of items) {
      if (cur.length && (cur.length >= MAX_ITEMS || ch + it.t.length > MAX_CHARS) && it.d === 0) { out.push(cur); cur = []; ch = 0; }
      cur.push(it); ch += it.t.length;
    }
    if (cur.length) out.push(cur);
    return out;
  }
  const STEP_HINT = /(các bước|quy trình|cách (làm|thực hiện|tiến hành|sử dụng|tạo|vẽ|lưu|mở)|thao tác|trình tự|tiến hành|hướng dẫn|thực hành)/i;
  const CYCLE_HINT = /(chu trình|vòng tuần hoàn|chu kì|chu kỳ|vòng đời|tuần hoàn)/i;
  const CARD_HINT = /(gồm|bao gồm|các loại|phân loại|thành phần|bộ phận|đặc điểm|vai trò|lợi ích|tác dụng|ví dụ|yếu tố|tính chất|biện pháp|nguyên nhân|chức năng|công dụng)/i;
  const PAIR = [['giống nhau', 'khác nhau'], ['ưu điểm', 'nhược điểm'], ['nên', 'không nên'], ['lợi ích', 'tác hại'], ['đúng', 'sai'], ['trước', 'sau'], ['việc nên làm', 'việc không nên làm'], ['an toàn', 'không an toàn']];

  function classify(title, lead, items) {
    const ctx = (title || '') + ' ' + (lead || '');
    const top = items.filter(i => i.d === 0);
    // so sánh: 2 mục cha có mục con
    if (top.length === 2 && items.length >= 4) {
      const a = bo(top[0].t), b = bo(top[1].t);
      const pair = PAIR.some(([x, y]) => a.startsWith(bo(x)) && b.startsWith(bo(y)));
      const ia = items.indexOf(top[0]), ib = items.indexOf(top[1]);
      if (pair || (ib - ia > 1 && ib < items.length - 1 && top[0].t.length < 60 && top[1].t.length < 60)) {
        const L = items.slice(ia + 1, ib).map(i => i.t), Rr = items.slice(ib + 1).map(i => i.t);
        if (L.length && Rr.length) return { type: 'compare', left: { title: top[0].t.replace(/:$/, ''), items: L }, right: { title: top[1].t.replace(/:$/, ''), items: Rr } };
      }
    }
    // so sánh dạng phẳng: "Ưu điểm", ý…, "Nhược điểm", ý…
    for (const [x, y] of PAIR) {
      const ia = items.findIndex(i => bo(i.t).replace(/[:.]$/, '').trim() === bo(x)), ib = items.findIndex(i => bo(i.t).replace(/[:.]$/, '').trim() === bo(y));
      if (ia === 0 && ib > 1 && ib < items.length - 1) return { type: 'compare', left: { title: items[0].t.replace(/:$/, ''), items: items.slice(1, ib).map(i => i.t) }, right: { title: items[ib].t.replace(/:$/, ''), items: items.slice(ib + 1).map(i => i.t) } };
    }
    if (items.some(i => i.d > 0)) return null;
    const n = items.length, avg = items.reduce((s, i) => s + i.t.length, 0) / Math.max(1, n);
    // số liệu
    if (n >= 2 && n <= 10) {
      const pts = dataPoints(items);
      if (pts && (n >= 3 || pts.every(p => p.unit === '%'))) {
        const units = new Set(pts.map(p => p.unit));
        if (units.size === 1) {
          const labels = pts.map(p => p.label), series = [{ name: title || 'Số liệu', values: pts.map(p => p.v) }];
          return { type: 'chart', chart: { kind: chartKind(labels, series, pts[0].unit, ctx), labels, series, unit: pts[0].unit } };
        }
        if (n <= 4) return { type: 'stats', stats: pts.map(p => ({ num: String(p.v).replace('.', ','), unit: p.unit, label: p.label })) };
      }
    }
    // mốc thời gian
    const TL = /^((?:năm|ngày|tháng|thế kỉ|thế kỷ|thời kì)\s*)?([\dIVX][\d/IVX\s\-–]*?\d?)\s*[:\-–,)]\s*(.+)$/i;
    if (n >= 3 && n <= 8 && items.every(i => { const m = i.t.match(TL); return m && /\d{3,4}|thế k/i.test(m[0].slice(0, 20)); })) {
      return { type: 'timeline', timeline: items.map(i => { const m = i.t.match(TL); return { time: nfc((m[1] || '') + m[2]), text: m[3] }; }) };
    }
    // các bước
    const stepWords = items.filter(i => /^(bước|b)\s*\d+\s*[:.\-–)]/i.test(i.t)).length;
    if (n >= 3 && n <= 7 && (stepWords >= 2 || (STEP_HINT.test(ctx) && avg <= 95))) {
      const steps = items.map(i => i.t.replace(/^(bước|b)\s*\d+\s*[:.\-–)]\s*/i, ''));
      return { type: CYCLE_HINT.test(ctx) ? 'cycle' : 'steps', steps };
    }
    if (n >= 3 && n <= 6 && CYCLE_HINT.test(ctx) && avg <= 80) return { type: 'cycle', steps: items.map(i => i.t) };
    // câu hỏi
    if (items.filter(i => i.q || /\?$/.test(i.t)).length >= Math.max(n === 1 && items[0].q ? 1 : 2, n * .7)) return { type: 'questions', items: items.map(i => i.t) };
    // định nghĩa
    if (n === 1 && items[0].t.length <= 320) {
      const m = items[0].t.match(/^(.{2,60}?)\s+(là|được gọi là|có nghĩa là)\s+(.+)$/);
      if (m && !/^(đây|đó|em|nó|bạn|cô)$/i.test(m[1])) return { type: 'definition', term: m[1], def: items[0].t };
    }
    // thẻ có tiêu đề: "Nhãn: mô tả"
    const kv = items.map(i => i.t.match(/^([^:]{2,40}):\s*(.{3,})$/));
    if (n >= 2 && n <= 6 && kv.every(Boolean) && avg <= 170) return { type: 'cards', cards: kv.map(m => ({ t: m[1], s: m[2] })) };
    if (n >= 3 && n <= 6 && avg <= 64 && (CARD_HINT.test(ctx) || avg <= 34)) return { type: 'cards', cards: items.map(i => ({ t: i.t.replace(/[;.,]$/, '') })) };
    return null;
  }

  function quizFrom(items, start) {
    // "Câu 1: ...?" + các dòng "A. ..." (có thể nhiều phương án trên 1 dòng)
    const qm = items[start].t.match(/^(?:Câu|Bài)\s*(\d+)\s*[:.)\-–]\s*(.+)$/i);
    if (!qm) return null;
    let q = qm[2], opts = [], j = start + 1;
    const pushOpts = s => { const parts = s.split(/(?:^|\s+)(?=[A-D]\s*[.)]\s)/); parts.forEach(p => { const m = p.match(/^([A-D])\s*[.)]\s*(.+)$/); if (m) opts.push(nfc(m[2])); }); };
    if (/\s[A-D]\s*[.)]\s/.test(' ' + q) && /(^|\s)A\s*[.)]\s/.test(q)) { const i = q.search(/(^|\s)A\s*[.)]\s/); pushOpts(q.slice(i).trim()); q = q.slice(0, i).trim(); }
    while (j < items.length && /^[A-D]\s*[.)]\s/.test(items[j].t)) { pushOpts(items[j].t); j++; }
    if (opts.length < 2) return null;
    let ans = -1;
    if (j < items.length) { const am = items[j].t.match(/^Đáp án\s*[:.\-–]?\s*([A-D])\b/i); if (am) { ans = 'ABCD'.indexOf(am[1].toUpperCase()); j++; } }
    return { slide: { type: 'quiz', title: 'Câu ' + qm[1], quiz: { q, opts: opts.slice(0, 4), ans } }, next: j };
  }
  function applyAnswerKey(slides, items) {
    const txt = items.map(i => i.t).join(' ');
    const m = txt.match(/Đáp án[^:]*:?\s*((?:\d+\s*[-.:)]\s*[A-D][\s,;]*){2,})/i);
    if (!m) return;
    const key = {}; [...m[1].matchAll(/(\d+)\s*[-.:)]\s*([A-D])/gi)].forEach(x => key[x[1]] = 'ABCD'.indexOf(x[2].toUpperCase()));
    slides.forEach(s => { if (s.type === 'quiz' && s.quiz.ans < 0) { const n = s.title.match(/\d+/); if (n && key[n[0]] != null) s.quiz.ans = key[n[0]]; } });
  }

  function slidesFromSection(title, blocks, ctx) {
    const out = [];
    let lead = '', run = [], imgQueue = [];
    const flush = () => {
      if (!run.length) return;
      let items = run; run = [];
      // trắc nghiệm
      const rest = []; const quizzes = [];
      for (let i = 0; i < items.length;) {
        const r = /^(Câu|Bài)\s*\d+/i.test(items[i].t) ? quizFrom(items, i) : null;
        if (r) { quizzes.push(r.slide); i = r.next; } else { rest.push(items[i]); i++; }
      }
      applyAnswerKey(quizzes, items);
      out.push(...quizzes);
      items = rest.filter(i => !/^Đáp án\s*[:.]?\s*(\d+\s*[-.:)]\s*[A-D][\s,;]*)+$/i.test(i.t));
      if (!items.length) return;
      // câu hỏi rải rác → gom riêng
      const qs = items.filter(i => i.q), others = items.filter(i => !i.q);
      if (qs.length && others.length) { items = others; out.push({ type: 'questions', title: 'Cùng suy nghĩ', items: qs.map(i => i.t) }); }
      // lời chốt kiến thức của GV → slide Ghi nhớ riêng (đặt sau)
      const chot = items.filter(i => i.chot); items = items.filter(i => !i.chot);
      // câu dẫn kết thúc bằng ":" → làm lời dẫn
      if (items.length > 1 && /:$/.test(items[0].t) && items[0].d === 0 && items[0].t.length < 160) { lead = items[0].t.replace(/:$/, ''); items = items.slice(1); }
      if (items.length) emit(items);
      if (chot.length) {
        const c1 = chot.length === 1 && classify('Ghi nhớ', '', chot.map(x => ({ t: x.t, d: 0 })));
        out.push(c1 && c1.type === 'definition' ? Object.assign({ title: 'Ghi nhớ', icon: 'bongden' }, c1) : { type: 'bullets', title: 'Ghi nhớ', items: chot.map(x => ({ t: x.t, d: 0 })), icon: 'bongden' });
      }
    };
    const emit = items => {
      // đoạn văn dài → tách từng câu
      items = items.flatMap(it => it.t.length > 190 ? it.t.split(/(?<=[.!?…])\s+(?=[A-ZÀ-Ỹ“"])/).map(t => ({ t, d: it.d, q: it.q })) : [it]);
      // câu mở đầu + các dòng số liệu → biểu đồ, câu đầu làm lời dẫn
      if (items.length >= 3 && !lead && !dataPoints(items.slice(0, 1)) && dataPoints(items.slice(1))) { lead = items[0].t; items = items.slice(1); }
      const c = classify(title, lead, items);
      if (c) { const sl = Object.assign({ title, lead }, c); if (c.type === 'chart' && lead && lead.length < 80 && !/[.!?]$/.test(lead)) { sl.title = lead; sl.lead = ''; } out.push(sl); lead = ''; return; }
      const chunks = splitChunks(items);
      chunks.forEach((ch, i) => out.push({ type: 'bullets', title: title + (chunks.length > 1 && i ? ' (tiếp)' : ''), lead: i ? '' : lead, items: ch.map(x => ({ t: x.t, d: x.d })) }));
      lead = '';
    };
    for (const b of blocks) {
      if (b.k === 'p' || b.k === 'li') {
        const isQ = !!b.q || (ctx.ga && /\?$/.test(b.text) && b.text.length < 220 && b.k === 'p' && !/^(Câu|Bài)\s*\d+/i.test(b.text));
        if (isQ && (b.text.match(/\?/g) || []).length > 1) b.text.split(/(?<=\?)\s+/).forEach(q => run.push({ t: q, d: 0, q: true }));
        else run.push({ t: b.text, d: b.k === 'li' ? (b.d || 0) : 0, q: isQ, chot: !!b.chot });
      }
      else if (b.k === 'img') { flush(); imgQueue.push(b.src); attachImg(out, imgQueue, title); }
      else if (b.k === 'table') {
        let tLead = '';
        if (run.length && /:$/.test(run[run.length - 1].t) && run[run.length - 1].t.length < 160) tLead = run.pop().t.replace(/:$/, '');
        flush();
        const num = tableNumeric(b.rows);
        if (num) out.push({ type: 'chart', title: tLead || title, chart: Object.assign(num, { kind: chartKind(num.labels, num.series, num.unit, (tLead || '') + ' ' + title) }) });
        else {
          const rows = b.rows.map(r => r.map(c => c.text));
          const w = Math.max(...rows.map(r => r.length));
          const h0 = bo(rows[0].join(' '));
          if (w === 2 && PAIR.some(([x, y]) => h0.includes(bo(x)) && h0.includes(bo(y)))) {
            const L = [], Rr = []; rows.slice(1).forEach(r => { if (r[0]) L.push(r[0]); if (r[1]) Rr.push(r[1]); });
            out.push({ type: 'compare', title: tLead || title, left: { title: rows[0][0], items: L }, right: { title: rows[0][1], items: Rr } });
          } else if (w === 1) rows.forEach(r => run.push({ t: r[0], d: 0 }));
          else {
            for (let i = 1; i < rows.length; i += 6) out.push({ type: 'table', title: (tLead || title) + (i > 1 ? ' (tiếp)' : ''), table: { head: rows[0], rows: rows.slice(i, i + 6) } });
            if (rows.length === 1) out.push({ type: 'table', title, table: { head: rows[0], rows: [] } });
          }
        }
      }
    }
    flush();
    if (imgQueue.length) attachImg(out, imgQueue, title, true);
    return out;
  }
  function attachImg(out, q, title, force) {
    while (q.length) {
      const last = out[out.length - 1];
      if (last && ['bullets', 'definition', 'cards'].includes(last.type) && !last.img && (last.type !== 'cards' || force)) { last.img = q.shift(); if (last.type === 'cards') last.type = 'bullets', last.items = last.cards.map(c => ({ t: c.s ? c.t + ': ' + c.s : c.t, d: 0 })); continue; }
      if (!force) return;
      out.push({ type: 'image', title, img: q.shift() });
    }
  }

  // ---------- 6. Toàn bộ tài liệu ----------
  const SKIP_GA = /(thiet bi|hoc lieu|chuan bi cua|^chuan bi|phuong phap|ki thuat day|ky thuat day|dieu chinh|rut kinh nghiem|^muc tieu$|^san pham$|to chuc thuc hien|hinh thuc to chuc)/;

  // ---------- Sửa lỗi chữ do phông cũ / PDF: "trqng" → "trưng", bỏ kí hiệu công thức hỏng ----------
  const CHU = 'a-zA-Zà-ỹÀ-Ỹđ';
  const Q_SAI = new RegExp(`(?<=[${CHU}])[qQ]|[qQ](?![uU])(?=[${CHU}])`, 'g');
  const RAC = /[-□�☐]/g;
  function suaChu(blocks) {
    const all = blocks.map(b => b.text || (b.rows ? b.rows.map(r => r.map(c => c.text).join(' ')).join(' ') : '')).join(' ');
    const loiQ = (all.match(Q_SAI) || []).length >= 2;
    const sua = t => { if (typeof t !== 'string') return t; t = t.replace(RAC, ''); if (loiQ) t = t.replace(Q_SAI, c => c === 'q' ? 'ư' : 'Ư'); return t.replace(/[ \t]{2,}/g, ' ').trim(); };
    const out = [];
    for (const b of blocks) {
      if (b.k === 'table' && b.rows) {
        let rac = 0;
        b.rows.forEach(r => r.forEach(c => { if (RAC.test(c.text || '')) rac++; RAC.lastIndex = 0; c.text = sua(c.text); }));
        const cells = b.rows.flat().filter(c => c.text), hong = rac + cells.filter(c => /^[A-Za-z]{1,4}(\s+[A-Za-z]{1,4}){0,2}$/.test(c.text) && !/\d/.test(c.text)).length;
        if (cells.length && hong / cells.length > .5) {
          // bảng toàn công thức/kí hiệu không đọc được → đổi thành gạch đầu dòng từ những ô còn chữ
          b.rows.forEach(r => { const t = r.map(c => c.text).filter(x => x && x.replace(/[^\p{L}]/gu, '').length > 3).join(' – '); if (t) out.push({ k: 'li', text: t.replace(/^[•\-–]\s*/, ''), d: 0 }); });
          continue;
        }
        out.push(b); continue;
      }
      if (b.text != null) { const t = sua(b.text); if (!t && b.k !== 'img') continue; out.push(Object.assign({}, b, { text: t })); }
      else out.push(b);
    }
    return out;
  }

  // nội dung nguồn dạng chữ (để cô sửa cả bài rồi tạo lại slide)
  function toMd(blocks) {
    const cellT = c => (c.blocks && c.blocks.length ? c.blocks : [{ k: 'p', text: c.text || '' }]).map(b => b.k === 'img' ? '' : (b.k === 'li' ? '- ' : b.k === 'h' || b.bold ? '**' : '') + String(b.text || '').replace(/\|/g, '/').replace(/\s*\n\s*/g, ' ') + (b.k === 'h' || (b.k !== 'li' && b.bold) ? '**' : '')).filter(x => x && x !== '****').join('<br>');
    const out = [];
    for (const b of blocks) {
      if (b.k === 'h') out.push('', '#'.repeat(Math.min(4, (b.lv || 1) + 1)) + ' ' + b.text);
      else if (b.k === 'li') out.push('  '.repeat(b.d || 0) + '- ' + b.text);
      else if (b.k === 'table' && b.rows) { out.push(''); b.rows.forEach((r, i) => { out.push('| ' + r.map(cellT).join(' | ') + ' |'); if (!i) out.push('|' + r.map(() => '---').join('|') + '|'); }); out.push(''); }
      else if (b.k === 'p' && b.text) out.push(b.text);
      else if (b.k === 'note' && b.text) out.push('> GV: ' + b.text);
    }
    return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  }
  function build(blocks, opt) {
    opt = opt || {};
    blocks = normalize(suaChu(blocks));
    const nguonMd = toMd(blocks);
    const all = bo(blocks.map(b => b.text || (b.rows ? b.rows.map(r => r.map(c => c.text).join(' ')).join(' ') : '')).join(' '));
    const ga = opt.mode === 'ga' || (opt.mode !== 'tl' && /muc tieu/.test(all) && /(tien trinh|hoat dong)/.test(all));
    // phẳng hoá bảng hoạt động của giáo án
    if (ga) {
      const nb = [];
      blocks.forEach(b => { if (b.k === 'table' && isActivityTable(b.rows)) nb.push(...normalize(flattenActivityTable(b.rows))); else nb.push(b); });
      blocks = nb;
    }
    // tiêu đề bài
    let title = '', sub = [], startIdx = 0;
    let lim = blocks.findIndex(b => b.k === 'li' || (b.k === 'h' && /^([IVX]+|\d+)\s*[.)]/.test(b.text)));
    if (lim < 0) lim = blocks.length;
    for (let i = 0; i < Math.min(lim, 25); i++) {
      const t = blocks[i].text || '';
      if (!title && /^((BÀI|Bài|TIẾT|Tiết)\s*\d+|(CHỦ ĐỀ|Chủ đề|TÊN BÀI( DẠY)?|Tên bài( dạy)?|CHUYÊN ĐỀ|Chuyên đề)\s*[\d:.\-–])/.test(t) && t.length < 160) {
        title = t.replace(/^(TÊN BÀI( DẠY)?|Tên bài( dạy)?|Chủ đề|CHỦ ĐỀ|Chuyên đề|CHUYÊN ĐỀ)\s*[:\-–]\s*/i, ''); startIdx = i + 1;
        const nx = blocks[i + 1];
        if (nx && nx.text && /^[“"(]?[A-ZÀ-Ỹ\s,–\-]{6,}[”")]?$/.test(nx.text) && nx.text.length < 90 && !/^[IVX]+\./.test(nx.text)) { title += ': ' + nx.text; startIdx = i + 2; }
      }
      if (/^(Môn|MÔN|Môn học|Lớp|LỚP|Khối|KHỐI|Thời lượng|Thời gian thực hiện|Số tiết)\b/.test(t) && t.length < 120) sub.push(t.replace(/\s*[;,.]\s*$/, ''));
    }
    if (!title && opt.title) title = opt.title;
    if (!title) {
      const h = blocks.find(b => b.k === 'h' && b.text.length < 140 && !/muc tieu/.test(bo(b.text)));
      title = h ? h.text : (opt.fileName || 'Bài giảng');
      if (h) startIdx = blocks.indexOf(h) + 1;
    }
    title = sentenceCase(nfc(title));
    // bỏ phần đầu trang (trường, ngày soạn, …) trước đề mục đầu tiên
    let first = blocks.findIndex((b, i) => i >= startIdx && b.k === 'h');
    if (first < 0) first = startIdx;
    let head0 = blocks.slice(startIdx, first);
    if (head0.length && head0.length <= 3 && head0.every(b => b.k === 'p' && b.text.length < 90)) { sub.push(...head0.map(b => b.text).filter(t => !sub.includes(t) && !/^(Trường|TRƯỜNG|Ngày|Họ và tên|Người soạn|KẾ HOẠCH|GIÁO ÁN)/.test(t))); head0 = []; }
    const head = head0.filter(b => !(b.text && /^(Trường|TRƯỜNG|Tổ|TỔ|Ngày|Họ và tên|Giáo viên|GV|Người soạn|Môn|MÔN|Lớp|LỚP|Khối|Tiết|Thời|Số tiết|KẾ HOẠCH|Kế hoạch|GIÁO ÁN|Giáo án)/.test(b.text)));
    const body = head.concat(blocks.slice(first));

    // chia mục
    const secs = []; let cur = { lv: 0, title: '', blocks: [] };
    for (const b of body) {
      if (b.k === 'h') { secs.push(cur); cur = { lv: b.lv, title: b.text, blocks: [] }; }
      else cur.blocks.push(b);
    }
    secs.push(cur);

    const notes = [];
    const slides = [{ type: 'cover', title, sub: sub.slice(0, 2).join(' · ') }];
    const ctx = { ga };
    let parentSkip = false, inMucTieu = false, mtItems = [], acts = [], curL1 = '';
    for (const s of secs) {
      const tt = bo(cleanTitle(s.title)), raw = s.title;
      if (s.lv === 1) {
        curL1 = tt; parentSkip = ga && SKIP_GA.test(tt) && !/muc tieu/.test(tt);
        inMucTieu = ga && /muc tieu|yeu cau can dat/.test(tt);
        if (ga && /tien trinh|hoat dong day hoc|cac hoat dong/.test(tt)) { pushBlocks(s); continue; }
        if (inMucTieu) { mtItems.push(...itemsFrom(s.blocks)); continue; }
        if (parentSkip) continue;
        if (!ga && s.title) slides.push({ type: 'section', title: sentenceCase(cleanTitle(raw)), num: romanOrNum(raw) });
        pushBlocks(s);
        continue;
      }
      if (parentSkip) continue;
      if (inMucTieu) {
        if (/kien thuc|yeu cau can dat/.test(tt) || !mtItems.length) mtItems.push(...itemsFrom(s.blocks).map(x => Object.assign(x, { pri: /kien thuc|yeu cau/.test(tt) })));
        continue;
      }
      if (ga && s.lv >= 2 && SKIP_GA.test(tt.replace(/^[a-d]\s*[).]\s*/, ''))) {
        // trong "Tổ chức thực hiện": giữ câu hỏi + lời chốt
        if (/to chuc thuc hien/.test(tt)) pushBlocks({ title: '', blocks: gaFilter(s.blocks) }, slides[slides.length - 1] && slides[slides.length - 1].title);
        continue;
      }
      if (ga && /^san pham|^c\s*[).]\s*san pham/.test(tt) && s.blocks.every(b => !b.text || /(câu trả lời|bài làm|sản phẩm của|kết quả (làm việc|thảo luận)|phiếu học tập)/i.test(b.text) && b.text.length < 140)) continue;
      if (s.lv === 2 && (ga || /hoat dong|^hd\s*\d/.test(tt))) {
        const name = sentenceCase(cleanTitle(raw)).replace(/^(Hoạt động|HĐ)\s*(\d+)\s*[:.\-–]?\s*/i, (m0, a, n) => 'Hoạt động ' + n + ': ').replace(/:\s*$/, '');
        const tm = (raw.match(/\((\d+\s*(?:phút|’|'))\)/i) || [])[1] || '';
        const nameNoTime = name.replace(/\s*\(\d+\s*(?:phút|’|')\)\s*/i, ' ').trim();
        acts.push(nameNoTime);
        const short = nameNoTime.replace(/^Hoạt động \d+:\s*/, '') || nameNoTime;
        slides.push({ type: 'section', title: short, kicker: (name.match(/^Hoạt động \d+/) || [''])[0], num: acts.length, time: tm });
        pushBlocks({ title: '', blocks: s.blocks }, short);
        continue;
      }
      pushBlocks(s);
    }
    function pushBlocks(s, fallbackTitle) {
      const blocks = ga ? gaFilter(s.blocks) : s.blocks.filter(b => { if (b.k === 'note') { notes.push(b.text); return false; } return true; });
      if (!blocks.length) { if (notes.length && slides.length > 1) { const tgt = slides[slides.length - 1]; tgt.note = ((tgt.note ? tgt.note + '\n' : '') + notes.join('\n')).slice(0, 3000); notes.length = 0; } return; }
      let t = s.title ? sentenceCase(cleanTitle(s.title)) : '';
      t = t.replace(/^(Nội dung|NỘI DUNG)\s*[:.]?\s*$/i, '').replace(/^(b\s*[).]\s*)?Nội dung\s*[:.]?\s*/i, '');
      if (!t) t = fallbackTitle || (slides[slides.length - 1] || {}).title || title;
      const made = slidesFromSection(t, blocks, ctx);
      // lời hướng dẫn của giáo viên → ghi chú của slide (hiện trong PowerPoint, phần Notes)
      if (notes.length) { const tgt = made[0] || slides[slides.length - 1]; if (tgt) tgt.note = ((tgt.note ? tgt.note + '\n' : '') + notes.join('\n')).slice(0, 3000); notes.length = 0; }
      slides.push(...made);
    }
    function gaFilter(blocks) {
      const out = [];
      for (const b of blocks) {
        if (b.k === 'note') { notes.push(b.text); continue; }
        if (b.k !== 'p' && b.k !== 'li') { out.push(b); continue; }
        if (/^([a-d]\s*\)\s*)?(Mục tiêu|Sản phẩm|Phương pháp|Hình thức)\s*:/i.test(b.text)) continue;
        const tl = teacherLine(b.text);
        if (tl && tl.drop) notes.push(b.text);
        if (!tl) out.push(b);
        else if (tl.qs) tl.qs.forEach(q => out.push({ k: 'p', text: q, q: true }));
        else if (tl.keep) out.push(Object.assign({}, b, { text: tl.keep, chot: tl.chot }));
      }
      return out;
    }
    // mục tiêu → slide thứ 2
    if (mtItems.length) {
      let its = mtItems.filter(x => x.pri); if (!its.length) its = mtItems;
      its = its.filter(x => x.t.length > 6).map(x => ({ t: x.t.replace(/^(HS|Học sinh)\s+/i, '').replace(/^\w/, c => c.toUpperCase()), d: 0 })).slice(0, 5);
      if (its.length) slides.splice(1, 0, { type: 'bullets', title: 'Mục tiêu bài học', lead: 'Sau bài học này, em sẽ:', items: its, icon: 'muctieu' });
    }
    if (acts.length >= 3) slides.splice(mtItems.length ? 2 : 1, 0, { type: 'agenda', title: 'Nội dung bài học', items: acts.map(a => a.replace(/^Hoạt động \d+:\s*/, '')) });
    // bỏ slide trùng/rỗng; mục chỉ có tiêu đề mà ngay sau là slide cùng tên thì giữ
    const clean = slides.filter((s, i) => !(s.type === 'section' && slides[i + 1] && slides[i + 1].type === 'section' && !ga));
    clean.push({ type: 'end', title: 'Cảm ơn các em!', sub: 'Chúc các em học tốt' });
    return { title, ga, slides: clean, md: nguonMd };
  }
  function romanOrNum(t) { const m = String(t).match(/^([IVX]{1,4}|\d{1,2})\s*[.\-–:)]/); return m ? m[1] : ''; }

  async function fromDocx(arrayBuffer, opt) {
    const res = await window.mammoth.convertToHtml({ arrayBuffer }, { includeDefaultStyleMap: true });
    const doc = new DOMParser().parseFromString('<div>' + res.value + '</div>', 'text/html');
    return build(blocksFrom(doc.body.firstChild), opt);
  }
  function fromText(txt, opt) { return build(blocksFromText(txt), opt); }
  window.TS_PARSE = { toMd, fromDocx, fromText, build, blocksFrom, normalize, classify, nfc, bo };
})();
