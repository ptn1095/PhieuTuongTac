// TRÌNH CHIẾU KIỂU PREZI: đặt mọi slide lên một "bản đồ" lớn, camera bay – phóng to – xoay giữa các slide.
// Bìa ở giữa, mỗi mục lớn là một "hành tinh" quanh bìa, slide nội dung của mục xoè ra phía ngoài.
(function () {
  'use strict';
  const W = 1280, H = 720;
  let st = null; // trạng thái đang chiếu

  function rng(seed) { let s = seed % 233280 || 1; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

  // ---- bố cục bản đồ ----
  function bocuc(slides) {
    const r = rng(7), pos = new Array(slides.length);
    const nhom = []; const ngoai = []; // ngoai: slide không thuộc mục nào (đặt vòng trong quanh bìa)
    let cur = null;
    slides.forEach((s, i) => {
      if (i === 0) return;
      if (s.type === 'section') { cur = { sec: i, con: [] }; nhom.push(cur); }
      else if (s.type === 'end' || !cur) ngoai.push(i);
      else cur.con.push(i);
    });
    pos[0] = { x: 0, y: 0, s: 1, r: 0 };
    const quay = () => Math.round((r() - .5) * 10);
    const N = nhom.length;
    const Rs = Math.max(1750, N * 1500 / (2 * Math.PI));
    nhom.forEach((g, k) => {
      const a = -Math.PI / 2 + k * 2 * Math.PI / N;
      pos[g.sec] = { x: Math.cos(a) * Rs, y: Math.sin(a) * Rs, s: .55, r: quay() };
      const m = g.con.length, hang = m > 6 ? 2 : 1, moiHang = Math.ceil(m / hang);
      g.con.forEach((idx, j) => {
        const h = Math.floor(j / moiHang), jj = j % moiHang, nn = Math.min(moiHang, m - h * moiHang);
        const Rc = Rs + 640 + h * 300, buoc = 450 / Rc;
        const b = a + (jj - (nn - 1) / 2) * buoc;
        pos[idx] = { x: Math.cos(b) * Rc, y: Math.sin(b) * Rc, s: .32, r: quay() };
      });
    });
    if (ngoai.length) {
      const M = ngoai.length, sc = N ? .3 : .38;
      const Ri = N ? 980 : Math.max(1250, M * 560 / (2 * Math.PI));
      const lech = N ? Math.PI / N : 0;
      ngoai.forEach((idx, j) => {
        const a = -Math.PI / 2 + lech + j * 2 * Math.PI / M + (N && M <= N ? 0 : 0);
        pos[idx] = { x: Math.cos(a) * Ri, y: Math.sin(a) * Ri, s: slides[idx].type === 'end' ? Math.max(sc, .4) : sc, r: quay() };
      });
    }
    return { pos, nhom };
  }

  // camera nhìn vào khung (cx, cy, rộng w, cao h, xoay r)
  function cam(cx, cy, w, h, r) {
    const k = Math.min(innerWidth / w, innerHeight / h);
    return `translate(${innerWidth / 2}px,${innerHeight / 2}px) rotate(${-r}deg) scale(${k}) translate(${-cx}px,${-cy}px)`;
  }
  function camSlide(p) { return cam(p.x, p.y, W * p.s * 1.02, H * p.s * 1.02, p.r); }
  function bao(ps) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    ps.forEach(p => { const hw = W * p.s / 2 + 60, hh = H * p.s / 2 + 60; x0 = Math.min(x0, p.x - hw); x1 = Math.max(x1, p.x + hw); y0 = Math.min(y0, p.y - hh); y1 = Math.max(y1, p.y + hh); });
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
  }
  function camToanCanh() { const b = bao(st.L.pos.filter(Boolean)); return cam(b.cx, b.cy, b.w, b.h, 0); }

  function bayToi(tf, mid, ms) {
    const w = st.world, from = getComputedStyle(w).transform;
    if (st.anim) st.anim.cancel();
    const kf = mid ? [{ transform: from }, { transform: mid, offset: .45 }, { transform: tf }] : [{ transform: from }, { transform: tf }];
    w.style.transform = tf;
    st.anim = w.animate(kf, { duration: ms || 1300, easing: 'cubic-bezier(.45,.05,.25,1)' });
  }

  function den(i) {
    const n = st.deck.slides.length;
    if (i < -1) i = -1; if (i > n) i = n;
    const truoc = st.idx; st.idx = i;
    st.root.querySelector('.pz-tien').style.width = (Math.max(0, i + 1) / n * 100) + '%';
    st.els.forEach(e => e.classList.remove('choi', 'dang'));
    if (i < 0 || i >= n) { bayToi(camToanCanh(), null, 1400); return; }
    const p = st.L.pos[i];
    let mid = null;
    if (truoc >= 0 && truoc < n) {
      const q = st.L.pos[truoc];
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d > 900 || Math.abs(p.s - q.s) > .1) { const b = bao([p, q]); mid = cam(b.cx, b.cy, b.w * 1.15, b.h * 1.15, (p.r + q.r) / 2); }
    }
    bayToi(camSlide(p), mid, mid ? 1700 : 1100);
    const el = st.els[i];
    el.classList.add('dang');
    clearTimeout(st.tChoi);
    st.tChoi = setTimeout(() => { void el.offsetWidth; el.classList.add('choi'); }, mid ? 1100 : 600);
  }

  function quiz(el) {
    el.querySelectorAll('.qz-o').forEach(o => o.onclick = ev => {
      if (!el.classList.contains('dang')) return;
      ev.stopPropagation();
      const ans = +o.dataset.ans, k = +o.dataset.k;
      if (ans < 0) { o.classList.toggle('dung'); return; }
      el.querySelectorAll('.qz-o').forEach(x => { const kk = +x.dataset.k; x.classList.toggle('dung', kk === ans); x.classList.toggle('mo', kk !== ans && kk !== k); });
      if (k !== ans) o.classList.add('sai');
    });
  }

  function bat(o) {
    if (st) tat();
    const { deck, theme, mkSlide, newCtx, RD } = o;
    const root = document.createElement('div');
    root.id = 'prezi';
    root.innerHTML = `<div class="pz-nen"></div><div class="pz-world"></div><div class="pz-tien"></div><div class="pz-dk"><button type="button" data-a="truoc" title="Trước (←)">‹</button><button type="button" data-a="tong" title="Toàn cảnh (O)">🗺 Toàn cảnh</button><button type="button" data-a="thoat">Thoát (Esc)</button><button type="button" data-a="sau" title="Sau (→)">›</button></div>`;
    root.style.setProperty('--pzbg', theme.c.bg);
    root.style.setProperty('--pza', theme.c.a[0]);
    root.style.setProperty('--pzb', theme.c.a[1]);
    document.body.appendChild(root);
    const world = root.querySelector('.pz-world');
    const L = bocuc(deck.slides);
    // đường nối
    let d = '';
    L.nhom.forEach(g => { const p = L.pos[g.sec]; d += `M0 0Q${p.x * .5 + p.y * .18} ${p.y * .5 - p.x * .18} ${p.x} ${p.y}`; g.con.forEach(c => { const q = L.pos[c]; d += `M${p.x} ${p.y}L${q.x} ${q.y}`; }); });
    world.insertAdjacentHTML('beforeend', `<svg class="pz-noi" width="1" height="1"><path d="${d}" fill="none" stroke="${theme.c.a[0]}" stroke-width="16" stroke-dasharray="2 34" stroke-linecap="round" opacity=".7"/></svg>`);
    const ctx = newCtx();
    const els = deck.slides.map((s, i) => {
      const p = L.pos[i];
      const box = document.createElement('div'); box.className = 'pz-o';
      box.style.cssText = `left:${p.x - W / 2}px;top:${p.y - H / 2}px;transform:rotate(${p.r}deg) scale(${p.s})`;
      const el = mkSlide(s, i, theme, ctx);
      box.appendChild(el); world.appendChild(box);
      RD.fit(el); quiz(el);
      box.addEventListener('click', ev => { ev.stopPropagation(); if (st.idx === i) den(i + 1); else den(i); });
      return box;
    });
    st = { root, world, deck, L, els, idx: -1 };
    world.style.transform = camToanCanh();
    root.querySelector('.pz-dk').onclick = e => {
      e.stopPropagation(); const a = e.target.dataset.a;
      if (a === 'truoc') den(st.idx - 1); else if (a === 'sau') den(st.idx + 1); else if (a === 'tong') den(-1); else if (a === 'thoat') tat();
    };
    root.addEventListener('click', () => den(st.idx + 1));
    let hideT; root.addEventListener('mousemove', () => { root.classList.add('chuot'); clearTimeout(hideT); hideT = setTimeout(() => root.classList.remove('chuot'), 1800); });
    document.addEventListener('keydown', phim, true);
    addEventListener('resize', coLai);
    if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => { });
    setTimeout(() => den(o.start || 0), 900);
  }
  function coLai() { if (!st) return; const i = st.idx; st.world.style.transform = i < 0 || i >= st.deck.slides.length ? camToanCanh() : camSlide(st.L.pos[i]); }
  function phim(e) {
    if (!st) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); den(st.idx + 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); den(st.idx - 1); }
    else if (e.key === 'o' || e.key === 'O') den(-1);
    else if (e.key === 'Home') den(0); else if (e.key === 'End') den(st.deck.slides.length - 1);
    else if (e.key === 'Escape') tat();
    else return;
    e.stopImmediatePropagation();
  }
  function tat() {
    if (!st) return;
    document.removeEventListener('keydown', phim, true); removeEventListener('resize', coLai);
    clearTimeout(st.tChoi); st.root.remove(); st = null;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
  }
  window.TS_PREZI = { bat, tat, get dang() { return !!st; } };
})();
