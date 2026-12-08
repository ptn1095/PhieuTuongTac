// VẼ SLIDE (1280×720) theo theme: bố cục, biểu đồ SVG, sơ đồ, thẻ, hình minh hoạ.
(function () {
  'use strict';
  const W = 1280, H = 720;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ICONS = () => window.TS_ICONS, THEMES = () => window.TS_THEMES;
  let uid = 0;

  function roughDef(theme, id) {
    if (!theme.rough) return '';
    return `<defs><filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${theme.rough * 1.6}" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
  }
  // Hình minh hoạ: nền blob + hình vẽ; trả về 1 SVG duy nhất (dễ chuyển sang ảnh khi xuất PowerPoint)
  function illus(name, theme, shift, opts) {
    opts = opts || {};
    const id = 'r' + (++uid), I = ICONS(), a = theme.c.a;
    const inner = I.svg(name, theme, shift || 0, 120).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    const blobs = ['M100 8C150 4 196 40 194 98S152 196 98 194S6 156 8 100S50 12 100 8Z', 'M104 6c46 6 92 40 88 96c-4 52-48 92-98 90C42 190 4 150 8 98C12 46 56 0 104 6Z', 'M98 10c52-6 98 36 94 92c-4 50-46 90-96 88S8 152 10 100C12 52 48 16 98 10Z'];
    const blob = opts.noBlob ? '' : `<path d="${blobs[(shift || 0) % 3]}" fill="${a[(shift || 0) % 5]}" opacity="${/^#[0-2]/.test(theme.c.bg) ? .22 : .16}"/><circle cx="170" cy="34" r="9" fill="${a[((shift || 0) + 1) % 5]}" opacity=".7"/><circle cx="26" cy="168" r="6" fill="${a[((shift || 0) + 2) % 5]}" opacity=".7"/>`;
    return `<svg class="ill-svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">${roughDef(theme, id)}${blob}<g${theme.rough ? ` filter="url(#${id})"` : ''}><svg x="28" y="28" width="144" height="144" viewBox="0 0 120 120"><g${theme.ic.w ? ` stroke="${theme.ic.s}" stroke-width="${theme.ic.w}" stroke-linejoin="round"` : ''}>${inner.replace(/^<g[^>]*>/, '').replace(/<\/g>$/, '')}</g></svg></g></svg>`;
  }
  function pickIcon(s, ctx, i) {
    if (s.icon) return s.icon;
    const txt = [s.lead, ...(s.items || []).map(x => x.t || x), ...(s.cards || []).map(c => c.t + ' ' + (c.s || '')), ...(s.steps || []), s.def, s.quiz && s.quiz.q].filter(Boolean).join(' ');
    const n = ICONS().tuDong(s.title + ' ' + (ctx.docTitle || '').slice(0, 0), txt, ctx.used, i);
    ctx.used[n] = (ctx.used[n] || 0) + 1;
    s.icon = n; // nhớ để sửa và xuất ra giống nhau
    return n;
  }

  // ---------- Biểu đồ SVG ----------
  function fmt(v) { return (Math.round(v * 100) / 100).toLocaleString('vi-VN'); }
  function chartSVG(ch, theme, w, h) {
    const a = theme.c.a, tx = theme.c.tx, mu = theme.c.mu, line = theme.c.line, fb = theme.f.b, u = ch.unit || '';
    const id = 'c' + (++uid);
    let o = `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" font-family="'${fb}'">${roughDef(theme, id)}<g${theme.rough ? ` filter="url(#${id})"` : ''}>`;
    const vals = ch.series.flatMap(s => s.values), max = Math.max(...vals, 0) || 1;
    const nice = (m => { const p = Math.pow(10, Math.floor(Math.log10(m))); const f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; })(max);
    const sw = theme.ic.w ? Math.max(2, theme.ic.w * .8) : 0, sc = theme.ic.s;
    if (ch.kind === 'donut' || ch.kind === 'pie') {
      const cx = h / 2 + 10, cy = h / 2, r = h / 2 - 14, ri = ch.kind === 'donut' ? r * .55 : 0, vs = ch.series[0].values, tot = vs.reduce((x, y) => x + y, 0) || 1;
      let ang = -Math.PI / 2;
      vs.forEach((v, i) => {
        const a2 = ang + v / tot * Math.PI * 2, large = a2 - ang > Math.PI ? 1 : 0;
        const p = (rr, an) => (cx + Math.cos(an) * rr).toFixed(1) + ' ' + (cy + Math.sin(an) * rr).toFixed(1);
        const d = ri ? `M${p(r, ang)}A${r} ${r} 0 ${large} 1 ${p(r, a2)}L${p(ri, a2)}A${ri} ${ri} 0 ${large} 0 ${p(ri, ang)}Z` : `M${cx} ${cy}L${p(r, ang)}A${r} ${r} 0 ${large} 1 ${p(r, a2)}Z`;
        o += `<path class="ch-el" style="animation-delay:${i * .12}s" d="${d}" fill="${a[i % 5]}" stroke="${sw ? sc : theme.c.bg}" stroke-width="${sw || 3}"/>`;
        const mid = (ang + a2) / 2, lr = ri ? (r + ri) / 2 : r * .62;
        if (v / tot > .06) o += `<text x="${(cx + Math.cos(mid) * lr).toFixed(1)}" y="${(cy + Math.sin(mid) * lr + 7).toFixed(1)}" text-anchor="middle" font-size="22" font-weight="700" fill="#fff" stroke="rgba(0,0,0,.25)" stroke-width="3" paint-order="stroke">${fmt(v / tot * 100)}%</text>`;
        ang = a2;
      });
      // chú thích
      const lx = cx + r + 40;
      ch.labels.forEach((l, i) => {
        const y = cy - (ch.labels.length * 44) / 2 + i * 44 + 22;
        o += `<rect x="${lx}" y="${y - 14}" width="22" height="22" rx="6" fill="${a[i % 5]}"/><text x="${lx + 34}" y="${y + 3}" font-size="21" fill="${tx}">${esc(l.length > 26 ? l.slice(0, 25) + '…' : l)}</text><text x="${lx + 34}" y="${y + 24}" font-size="16" fill="${mu}">${fmt(vs[i])}${esc(u)}</text>`;
      });
      return o + '</g></svg>';
    }
    const L = ch.kind === 'bar' ? Math.min(260, Math.max(...ch.labels.map(l => l.length)) * 10 + 20) : 64, T = ch.series.length > 1 ? 50 : 20, B = ch.kind === 'bar' ? 30 : 56, Rr = 30;
    const pw = w - L - Rr, ph = h - T - B, n = ch.labels.length, ns = ch.series.length;
    // lưới
    for (let i = 0; i <= 4; i++) {
      const v = nice * i / 4;
      if (ch.kind === 'bar') { const x = L + pw * i / 4; o += `<path d="M${x} ${T}V${T + ph}" stroke="${line}" stroke-width="1.2" stroke-dasharray="${i ? '4 5' : ''}"/><text x="${x}" y="${T + ph + 22}" text-anchor="middle" font-size="15" fill="${mu}">${fmt(v)}</text>`; }
      else { const y = T + ph - ph * i / 4; o += `<path d="M${L} ${y}H${L + pw}" stroke="${line}" stroke-width="1.2" stroke-dasharray="${i ? '4 5' : ''}"/><text x="${L - 10}" y="${y + 5}" text-anchor="end" font-size="15" fill="${mu}">${fmt(v)}</text>`; }
    }
    if (ns > 1) ch.series.forEach((s, j) => { o += `<rect x="${L + j * 200}" y="6" width="18" height="18" rx="5" fill="${a[j % 5]}"/><text x="${L + j * 200 + 26}" y="21" font-size="17" fill="${tx}">${esc(s.name.slice(0, 22))}</text>`; });
    if (ch.kind === 'line') {
      ch.series.forEach((s, j) => {
        const pts = s.values.map((v, i) => [L + (n === 1 ? pw / 2 : pw * i / (n - 1)), T + ph - ph * v / nice]);
        o += `<path class="ch-line" d="M${pts.map(p => p.map(x => x.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${a[j % 5]}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
        if (ns === 1) o += `<path d="M${pts[0][0]} ${T + ph}L${pts.map(p => p.map(x => x.toFixed(1)).join(' ')).join('L')}L${pts[n - 1][0]} ${T + ph}Z" fill="${a[0]}" opacity=".12"/>`;
        pts.forEach((p, i) => { o += `<circle class="ch-el" style="animation-delay:${i * .08}s" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="8" fill="${theme.c.bg.startsWith('#') ? theme.c.bg : '#fff'}" stroke="${a[j % 5]}" stroke-width="4"/>`; if (ns === 1) o += `<text x="${p[0].toFixed(1)}" y="${(p[1] - 16).toFixed(1)}" text-anchor="middle" font-size="17" font-weight="700" fill="${tx}">${fmt(s.values[i])}${esc(u)}</text>`; });
      });
      ch.labels.forEach((l, i) => { o += `<text x="${(L + (n === 1 ? pw / 2 : pw * i / (n - 1))).toFixed(1)}" y="${T + ph + 28}" text-anchor="middle" font-size="16" fill="${tx}">${esc(l.slice(0, 14))}</text>`; });
      return o + '</g></svg>';
    }
    if (ch.kind === 'bar') {
      const gh = ph / n, bh = Math.min(46, gh * .7 / ns);
      ch.labels.forEach((l, i) => {
        o += `<text x="${L - 12}" y="${(T + gh * i + gh / 2 + 6).toFixed(1)}" text-anchor="end" font-size="18" fill="${tx}">${esc(l.length > 24 ? l.slice(0, 23) + '…' : l)}</text>`;
        ch.series.forEach((s, j) => {
          const bw = pw * s.values[i] / nice, y = T + gh * i + (gh - bh * ns) / 2 + j * bh;
          o += `<rect class="ch-bar-h" style="animation-delay:${i * .08}s" x="${L}" y="${y.toFixed(1)}" width="${Math.max(2, bw).toFixed(1)}" height="${(bh - 4).toFixed(1)}" rx="${Math.min(10, bh / 3).toFixed(1)}" fill="${a[(ns > 1 ? j : i) % 5]}"${sw ? ` stroke="${sc}" stroke-width="${sw}"` : ''}/><text x="${(L + bw + 8).toFixed(1)}" y="${(y + bh / 2 + 4).toFixed(1)}" font-size="16" font-weight="700" fill="${tx}">${fmt(s.values[i])}${esc(u)}</text>`;
        });
      });
      return o + '</g></svg>';
    }
    // cột
    const gw = pw / n, bw = Math.min(90, gw * .68 / ns);
    ch.labels.forEach((l, i) => {
      ch.series.forEach((s, j) => {
        const bh = ph * s.values[i] / nice, x = L + gw * i + (gw - bw * ns) / 2 + j * bw;
        o += `<rect class="ch-bar" style="animation-delay:${i * .08}s" x="${x.toFixed(1)}" y="${(T + ph - bh).toFixed(1)}" width="${(bw - 6).toFixed(1)}" height="${Math.max(2, bh).toFixed(1)}" rx="${Math.min(10, bw / 4).toFixed(1)}" fill="${a[(ns > 1 ? j : i) % 5]}"${sw ? ` stroke="${sc}" stroke-width="${sw}"` : ''}/><text x="${(x + (bw - 6) / 2).toFixed(1)}" y="${(T + ph - bh - 10).toFixed(1)}" text-anchor="middle" font-size="${ns > 2 ? 13 : 17}" font-weight="700" fill="${tx}">${fmt(s.values[i])}${esc(ns > 1 ? '' : u)}</text>`;
      });
      const words = l.split(' '), l1 = [], l2 = []; words.forEach(wd => ((l1.join(' ') + ' ' + wd).length <= 13 && !l2.length ? l1 : l2).push(wd));
      o += `<text x="${(L + gw * i + gw / 2).toFixed(1)}" y="${T + ph + 24}" text-anchor="middle" font-size="16" fill="${tx}">${esc(l1.join(' '))}</text>${l2.length ? `<text x="${(L + gw * i + gw / 2).toFixed(1)}" y="${T + ph + 44}" text-anchor="middle" font-size="16" fill="${tx}">${esc(l2.join(' ').slice(0, 15))}</text>` : ''}`;
    });
    return o + '</g></svg>';
  }
  // Nhận xét tự động cho biểu đồ (không cần AI)
  function insight(ch) {
    const s = ch.series[0], vs = s.values, u = ch.unit || '';
    if (!vs.length) return [];
    const mx = vs.indexOf(Math.max(...vs)), mn = vs.indexOf(Math.min(...vs)), tot = vs.reduce((a, b) => a + b, 0);
    const out = [];
    if (ch.kind === 'line') {
      const d = vs[vs.length - 1] - vs[0];
      out.push(`Từ ${ch.labels[0]} đến ${ch.labels[vs.length - 1]}: ${d > 0 ? 'tăng' : d < 0 ? 'giảm' : 'không đổi'} ${d ? fmt(Math.abs(d)) + u : ''}`.trim());
      out.push(`Cao nhất: ${ch.labels[mx]} (${fmt(vs[mx])}${u})`);
    } else {
      out.push(`Cao nhất: ${ch.labels[mx]} (${fmt(vs[mx])}${u})`);
      out.push(`Thấp nhất: ${ch.labels[mn]} (${fmt(vs[mn])}${u})`);
      if (ch.kind === 'donut') out.push(`${ch.labels[mx]} chiếm phần lớn nhất`);
      else if (u !== '%' && vs.length > 2) out.push(`Tổng cộng: ${fmt(tot)}${u}`);
    }
    if (ch.series.length > 1) out.push(`So sánh ${ch.series.length} nhóm: ${ch.series.map(x => x.name).join(', ')}`);
    return out;
  }

  // ---------- Khối dùng chung ----------
  const T = (s, cls) => `<h2 class="hd ${cls || ''}" data-x="text" data-fit="1">${esc(s.title)}</h2>`;
  const lead = s => s.lead ? `<p class="lead" data-x="text">${esc(s.lead)}</p>` : '';
  const ed = (s, path) => ` data-ed="${path}"`;

  function bulletsHTML(items) {
    return `<ul class="bl" data-fit="1">${items.map((it, i) => `<li class="an d${Math.min(it.d || 0, 2)}" style="--i:${i}" data-x="text"${ed(0, 'items.' + i + '.t')}>${esc(it.t)}</li>`).join('')}</ul>`;
  }
  function picture(s, theme, ctx, idx, big) {
    if (s.img) return `<div class="pic${big ? ' big' : ''}" data-x="img"><img src="${s.img}" alt=""></div>`;
    return `<div class="ill${big ? ' big' : ''}" data-x="img" data-icon="${pickIcon(s, ctx, idx)}">${illus(pickIcon(s, ctx, idx), theme, idx % 5)}</div>`;
  }

  // theme có linh vật riêng (ảnh) cho trang bìa / mục / kết – trừ khi cô đã tự chọn hình
  function masc(s, th, i, cls) {
    const m = th.mascot && !s.iconTay && !s.img && th.mascot(null, s, i);
    return m ? `<div class="ill ${cls} masc" data-x="img"><img src="${th.anhDir}${m}.png" alt=""></div>` : '';
  }
  const LAYOUT = {
    cover(s, th, ctx) {
      const ic = pickIcon(s, ctx, 0);
      return `<div class="cv-wrap"><div class="cv-txt"><div class="kicker" data-x="text">${esc(ctx.kicker || 'Bài giảng')}</div><h1 class="cv-title" data-x="text" data-fit="1"${ed(0, 'title')}>${esc(s.title)}</h1>${s.sub ? `<p class="cv-sub" data-x="text"${ed(0, 'sub')}>${esc(s.sub)}</p>` : ''}</div>${masc(s, th, 0, 'cv-ill') || `<div class="ill cv-ill" data-x="img" data-icon="${ic}">${illus(ic, th, 0)}</div>`}</div>`;
    },
    section(s, th, ctx, i) {
      const ic = pickIcon(s, ctx, i);
      return `<div class="sec-wrap"><div class="sec-num" data-x="box"><span data-x="text">${esc(s.num || '★')}</span></div><div class="sec-txt">${s.kicker ? `<div class="kicker" data-x="text">${esc(s.kicker)}</div>` : ''}<h2 class="sec-title" data-x="text" data-fit="1"${ed(0, 'title')}>${esc(s.title)}</h2>${s.time ? `<span class="chip" data-x="text">⏱ ${esc(s.time)}</span>` : ''}</div>${masc(s, th, i, 'sec-ill') || `<div class="ill sec-ill" data-x="img" data-icon="${ic}">${illus(ic, th, i % 5)}</div>`}</div>`;
    },
    bullets(s, th, ctx, i) {
      const side = (th.b.anh === 'left') !== (i % 2 === 1) ? 'left' : 'right';
      return T(s) + `<div class="row img-${side}"><div class="col-txt">${lead(s)}${bulletsHTML(s.items)}</div>${picture(s, th, ctx, i)}</div>`;
    },
    agenda(s, th) {
      return T(s) + `<div class="agenda n${Math.min(s.items.length, 8)}">${s.items.map((t, i) => `<div class="ag an" style="--i:${i}" data-x="box"><b data-x="text">${i + 1}</b><span data-x="text"${ed(0, 'items.' + i)}>${esc(t)}</span></div>`).join('')}</div>`;
    },
    cards(s, th, ctx) {
      const n = s.cards.length;
      return T(s) + lead(s) + `<div class="cards n${n}">${s.cards.map((c, i) => {
        if (c.icon === undefined) { const r = window.TS_ICONS.chon(c.t, c.s || '', ctx.used); c.icon = r.ten && r.diem >= 1 ? r.ten : ''; }
        const ic = c.icon;
        if (ic) ctx.used[ic] = (ctx.used[ic] || 0) + 1;
        const top = ic ? `<div class="card-ic" data-x="img" data-icon="${ic}">${illus(ic, th, i, { noBlob: false })}</div>` : `<div class="card-num" data-x="box"><span data-x="text">${i + 1}</span></div>`;
        return `<div class="card an" style="--i:${i};--m:var(--a${i % 5 + 1})" data-x="box">${top}<b data-x="text" data-fit="1"${ed(0, 'cards.' + i + '.t')}>${esc(c.t)}</b>${c.s ? `<span data-x="text"${ed(0, 'cards.' + i + '.s')}>${esc(c.s)}</span>` : ''}</div>`;
      }).join('')}</div>`;
    },
    steps(s, th) {
      const n = s.steps.length, two = n > 4, r1 = two ? Math.ceil(n / 2) : n;
      const box = (t, i) => `<div class="step an" style="--i:${i};--m:var(--a${i % 5 + 1})" data-x="box"><div class="step-n" data-x="text">${i + 1}</div><div class="step-t" data-x="text" data-fit="1"${ed(0, 'steps.' + i)}>${esc(t)}</div></div>`;
      const arrow = `<div class="arr" data-x="img"><svg viewBox="0 0 40 30" width="40" height="30"><path d="M2 15h30M22 5l12 10l-12 10" fill="none" stroke="${th.c.a[0]}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;
      const row = (arr, off) => `<div class="steps-row">${arr.map((t, k) => (k ? arrow : '') + box(t, off + k)).join('')}</div>`;
      return T(s) + lead(s) + `<div class="steps ${two ? 'two' : ''}">${row(s.steps.slice(0, r1), 0)}${two ? row(s.steps.slice(r1), r1) : ''}</div>`;
    },
    cycle(s, th, ctx, i) {
      const n = s.steps.length, cx = 640, cy = 405, rx = 330, ry = 200, a = th.c.a;
      let arcs = '';
      for (let k = 0; k < n; k++) {
        const a1 = -Math.PI / 2 + k * 2 * Math.PI / n + .32, a2 = -Math.PI / 2 + (k + 1) * 2 * Math.PI / n - .32;
        const p = an => (cx + Math.cos(an) * rx * .62).toFixed(1) + ' ' + (cy + Math.sin(an) * ry * .62).toFixed(1);
        arcs += `<path d="M${p(a1)}A${rx * .62} ${ry * .62} 0 0 1 ${p(a2)}" fill="none" stroke="${a[k % 5]}" stroke-width="7" stroke-linecap="round" marker-end="url(#mk${uid + 1})"/>`;
      }
      const id = ++uid;
      const svg = `<svg class="cyc-svg" data-x="img" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><marker id="mk${id}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${th.c.mu}"/></marker></defs>${arcs.replace(/mk\d+/g, 'mk' + id)}</svg>`;
      const ic = pickIcon(s, ctx, i);
      const nodes = s.steps.map((t, k) => {
        const an = -Math.PI / 2 + k * 2 * Math.PI / n, x = cx + Math.cos(an) * rx, y = cy + Math.sin(an) * ry;
        return `<div class="cyc an" style="--i:${k};--m:var(--a${k % 5 + 1});left:${(x - 130).toFixed(0)}px;top:${(y - 48).toFixed(0)}px" data-x="box"><b data-x="text">${k + 1}</b><span data-x="text" data-fit="1"${ed(0, 'steps.' + k)}>${esc(t)}</span></div>`;
      }).join('');
      return T(s) + svg + `<div class="ill cyc-ill" data-x="img" data-icon="${ic}">${illus(ic, th, 1)}</div>` + nodes;
    },
    timeline(s, th) {
      const n = s.timeline.length;
      return T(s) + `<div class="tl n${n}"><div class="tl-line" data-x="box"></div>${s.timeline.map((e, i) => `<div class="tl-it an ${i % 2 ? 'dn' : 'up'}" style="--i:${i};--m:var(--a${i % 5 + 1});left:${(100 / n * (i + .5)).toFixed(2)}%"><div class="tl-dot" data-x="box"></div><div class="tl-card" data-x="box"><b data-x="text">${esc(e.time)}</b><span data-x="text" data-fit="1"${ed(0, 'timeline.' + i + '.text')}>${esc(e.text)}</span></div></div>`).join('')}</div>`;
    },
    compare(s, th, ctx) {
      const val = /(nên|đúng|ưu điểm|lợi ích|an toàn|tác hại|nhược)/i.test(s.left.title + ' ' + s.right.title);
      const col = (c, k, side) => {
        const bad = val && k === 1;
        const mark = val ? (bad ? '✗' : '✓') : '•';
        const m = val ? (bad ? '#D64545' : '#1F9D55') : `var(--a${k ? 4 : 1})`;
        return `<div class="cmp an ${bad ? 'bad' : ''}" style="--i:${k};--m:${m}" data-x="box"><div class="cmp-h" data-x="text"${ed(0, side + '.title')}>${esc(c.title)}</div><ul data-fit="1">${c.items.map((t, j) => `<li data-x="text" data-mark="${mark}"${ed(0, side + '.items.' + j)}>${esc(t)}</li>`).join('')}</ul></div>`;
      };
      return T(s) + `<div class="cmp-wrap">${col(s.left, 0, 'left')}<div class="vs" data-x="text">VS</div>${col(s.right, 1, 'right')}</div>`;
    },
    table(s) {
      const t = s.table;
      return T(s) + `<div class="tbl-wrap" data-fit="1"><table class="tbl" data-x="table"><thead><tr>${t.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${t.head.map((_, j) => `<td>${esc(r[j] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    },
    chart(s, th) {
      const ins = insight(s.chart);
      return T(s) + lead(s) + `<div class="chart-row"><div class="chart-box" data-x="chart">${chartSVG(s.chart, th, 820, 470)}</div><div class="ins" data-x="box"><div class="ins-h" data-x="text">📊 Em thấy gì?</div>${ins.map((t, i) => `<p class="an" style="--i:${i}" data-x="text">${esc(t)}</p>`).join('')}</div></div>`;
    },
    stats(s) {
      return T(s) + `<div class="stats n${s.stats.length}">${s.stats.map((x, i) => `<div class="stat an" style="--i:${i};--m:var(--a${i % 5 + 1})" data-x="box"><b data-x="text">${esc(x.num)}<small>${esc(x.unit)}</small></b><span data-x="text">${esc(x.label)}</span></div>`).join('')}</div>`;
    },
    definition(s, th, ctx, i) {
      const term = esc(s.term), def = esc(s.def).replace(term, `<mark>${term}</mark>`);
      return T(s) + `<div class="row img-left">${picture(s, th, ctx, i)}<div class="def an" data-x="box"><div class="def-q" aria-hidden="true">“</div><p data-x="text" data-fit="1"${ed(0, 'def')}>${def}</p></div></div>`;
    },
    questions(s, th, ctx, i) {
      return T(s) + `<div class="row img-left"><div class="ill" data-x="img" data-icon="cauhoi">${illus('cauhoi', th, i % 5)}</div><div class="qs" data-fit="1">${s.items.map((q, k) => `<div class="q an" style="--i:${k};--m:var(--a${k % 5 + 1})" data-x="box"><b data-x="text">?</b><span data-x="text"${ed(0, 'items.' + k)}>${esc(q)}</span></div>`).join('')}</div></div>`;
    },
    quiz(s) {
      const z = s.quiz;
      return T(s) + `<div class="qz-q an" data-x="box"><p data-x="text" data-fit="1"${ed(0, 'quiz.q')}>${esc(z.q)}</p></div><div class="qz-opts n${z.opts.length}">${z.opts.map((o, k) => `<button type="button" class="qz-o an" style="--i:${k + 1};--m:var(--a${k % 5 + 1})" data-k="${k}" data-ans="${z.ans}" data-x="box"><b data-x="text">${'ABCD'[k]}</b><span data-x="text"${ed(0, 'quiz.opts.' + k)}>${esc(o)}</span></button>`).join('')}</div>`;
    },
    image(s) {
      return T(s) + `<div class="pic full" data-x="img"><img src="${s.img}" alt=""></div>`;
    },
    end(s, th, ctx) {
      return `<div class="end-wrap">${masc(s, th, 0, 'end-ill') || `<div class="ill end-ill" data-x="img" data-icon="ngoisao">${illus(s.icon || 'ngoisao', th, 3)}</div>`}<h1 class="end-title" data-x="text"${ed(0, 'title')}>${esc(s.title)}</h1>${s.sub ? `<p class="cv-sub" data-x="text"${ed(0, 'sub')}>${esc(s.sub)}</p>` : ''}</div>`;
    },
  };

  function slideHTML(s, theme, i, ctx) {
    const kind = s.type === 'cover' || s.type === 'end' ? 'cover' : s.type === 'section' ? 'section' : 'content';
    const deco = theme.decor(kind, W, H, (i + 1) * 7);
    const id = 'd' + (++uid);
    const roughWrap = theme.rough && kind !== 'content' ? '' : '';
    const fn = LAYOUT[s.type] || LAYOUT.bullets;
    const body = fn(s, theme, ctx, i);
    const k = theme.k;
    const cls = ['sl', 'th-' + theme.id, 't-' + s.type, 'tt-' + theme.b.tieuDe, 'al-' + theme.b.canh, k.tay || theme.rough > 1 ? 'tay' : '', k.cat ? 'cat' : '', k.doi ? 'doi' : '', k.bang ? 'bangdinh' : '', theme.hoa ? 'hoa' : '', /^#[0-2]/.test(theme.c.bg) ? 'toi' : ''].filter(Boolean).join(' ');
    return `<section class="${cls}" data-i="${i}" style="${THEMES().cssVars(theme)}"><svg class="decor" data-x="bg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" id="${id}">${deco}</svg>${theme.extra ? theme.extra(kind, s, i) : ''}${roughWrap}<div class="sl-in">${body}</div>${s.type !== 'cover' && s.type !== 'end' ? `<div class="pg" data-x="text">${i + 1}</div>` : ''}</section>`;
  }

  // co chữ cho vừa khung
  function fit(root) {
    root.querySelectorAll('[data-fit],.col-txt,.qs,.cmp').forEach(el => el.style.fontSize = '');
    root.querySelectorAll('[data-fit]').forEach(el => {
      let fs = parseFloat(getComputedStyle(el).fontSize), min = fs * .55, guard = 0;
      const over = () => { const tol = Math.max(6, fs * .3); return el.scrollHeight > el.clientHeight + tol || el.scrollWidth > el.clientWidth + 4; };
      while (over() && fs > min && guard++ < 30) { fs *= .93; el.style.fontSize = fs.toFixed(1) + 'px'; }
    });
    // danh sách: co cả khối
    root.querySelectorAll('.col-txt,.qs,.cmp').forEach(box => {
      let k = 1, guard = 0;
      while (box.scrollHeight > box.clientHeight + 2 && k > .55 && guard++ < 20) { k *= .93; box.style.fontSize = (k * 100).toFixed(0) + '%'; }
    });
  }
  window.TS_RENDER = { slideHTML, fit, chartSVG, illus, insight, W, H, esc };
})();
