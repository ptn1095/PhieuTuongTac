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

  // ---- chế độ học (bài slide zoom cho học sinh) ----
  const laQuiz = i => st.deck.slides[i] && st.deck.slides[i].type === 'quiz';
  function moKhoa(i) { if (!st.hoc || !(laQuiz(i) || (st.deck.slides[i] && st.deck.slides[i].type === 'end') || i >= st.deck.slides.length)) return true; for (let j = 0; j < i; j++) if (!laQuiz(j) && !st.hoc.xem.has(j)) return false; return true; }
  function veKhoa() { if (!st.hoc) return; st.els.forEach((e, i) => e.classList.toggle('khoa', !moKhoa(i))); const d = st.root.querySelector('.pz-diem'); if (d) d.textContent = `⭐ ${st.hoc.diem}/${st.hoc.tong}`; }
  function nhac(t, ms) { const b = st.root.querySelector('.pz-bao'); b.textContent = t; b.classList.add('hien'); clearTimeout(nhac.t); nhac.t = setTimeout(() => b.classList.remove('hien'), ms || 2600); }
  let AC = null;
  function tieng(kieu) {
    if (!st || !st.hoc || st.hoc.tat) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = AC.currentTime, not = (f, t, d, loai, v) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = loai || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(v || .18, t0 + t); g.gain.exponentialRampToValueAtTime(.001, t0 + t + d); o.connect(g).connect(AC.destination); o.start(t0 + t); o.stop(t0 + t + d + .02); };
      if (kieu === 'dung') { not(660, 0, .15); not(880, .12, .15); not(1320, .24, .3); }
      else if (kieu === 'sai') { not(180, 0, .35, 'sawtooth', .12); }
      else if (kieu === 'bay') { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(260, t0); o.frequency.exponentialRampToValueAtTime(720, t0 + .35); g.gain.setValueAtTime(.06, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + .4); o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + .42); }
      else if (kieu === 'xong') { [523, 659, 784, 1047].forEach((f, k) => not(f, k * .13, .35)); }
    } catch (e) { }
  }
  function den(i) {
    const n = st.deck.slides.length;
    if (i < -1) i = -1; if (i > n) i = n;
    if (st.hoc && i >= 0 && !moKhoa(i)) {
      // nhảy tới câu đầu tiên còn chưa xem
      let j = 0; while (j < i && (laQuiz(j) || st.hoc.xem.has(j))) j++;
      nhac('🔒 Em xem hết phần bài học phía trước rồi mới mở được câu hỏi này nhé!');
      if (j === st.idx) return; i = j;
    }
    if (st.hoc && i >= n) { ketQua(); }
    if (st.hoc) { if (i >= 0 && i < n) st.hoc.xem.add(i); veKhoa(); tieng('bay'); if (i >= 0 && i < n && st.deck.slides[i].type === 'end') setTimeout(() => { if (st && st.idx === i) ketQua(); }, 2200); }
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

  function quiz(el, i) {
    el.querySelectorAll('.qz-o').forEach(o => o.onclick = ev => {
      if (!el.parentNode.classList.contains('dang')) return;
      ev.stopPropagation();
      if (st.hoc) {
        if (st.hoc.daLam[i] != null) return;
        const ans = +o.dataset.ans, k = +o.dataset.k;
        if (ans < 0) { o.classList.add('dung'); st.hoc.daLam[i] = k; nhac('👍 Em đã chọn ' + 'ABCD'[k] + '. Cô sẽ chữa cùng cả lớp nhé!'); return; }
        st.hoc.daLam[i] = k;
        el.querySelectorAll('.qz-o').forEach(x => { const kk = +x.dataset.k; x.classList.toggle('dung', kk === ans); x.classList.toggle('mo', kk !== ans && kk !== k); });
        if (k === ans) { st.hoc.diem++; tieng('dung'); nhac('🎉 Chính xác! +1 ⭐'); phao(); }
        else { o.classList.add('sai'); tieng('sai'); nhac('😅 Chưa đúng rồi. Đáp án đúng là ' + 'ABCD'[ans] + '.'); }
        veKhoa();
        if (Object.keys(st.hoc.daLam).length >= st.hoc.soCau && st.idx === st.deck.slides.length - 1) setTimeout(ketQua, 1200);
        return;
      }
      const ans = +o.dataset.ans, k = +o.dataset.k;
      if (ans < 0) { o.classList.toggle('dung'); return; }
      el.querySelectorAll('.qz-o').forEach(x => { const kk = +x.dataset.k; x.classList.toggle('dung', kk === ans); x.classList.toggle('mo', kk !== ans && kk !== k); });
      if (k !== ans) o.classList.add('sai');
    });
  }

  function phao() {
    const c = document.createElement('div'); c.className = 'pz-phao';
    for (let k = 0; k < 40; k++) { const p = document.createElement('i'); p.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360} 90% 60%);animation-delay:${Math.random() * .4}s;transform:rotate(${Math.random() * 360}deg)`; c.appendChild(p); }
    st.root.appendChild(c); setTimeout(() => c.remove(), 2200);
  }
  function ketQua() {
    const h = st.hoc; if (!h || st.root.querySelector('.pz-kq')) return;
    const tong = h.tong, d = h.diem, dat = tong ? d >= Math.ceil(tong * h.pass / 100) : true;
    const sao = tong ? (d >= tong ? 3 : d >= tong * .7 ? 2 : d > 0 ? 1 : 0) : 3;
    tieng('xong'); if (dat) phao();
    const k = document.createElement('div'); k.className = 'pz-kq';
    // mỗi lần làm bài chỉ cấp một giấy, đúng một tên: muốn giấy tên khác phải bấm Làm lại và làm lại từ đầu
    const cn = h.cn;
    k.innerHTML = `<div class="hop"><div class="cup">🏆</div><h2>${dat ? 'Về đích rồi!' : 'Em đã học xong bài!'}</h2><div class="sao">${'★'.repeat(sao)}<span>${'★'.repeat(3 - sao)}</span></div>${tong ? `<p class="so">Em trả lời đúng <b>${d}/${tong}</b> câu.</p>` : '<p class="so">Em đã xem hết bài học.</p>'}${h.cert && tong && !dat ? `<p class="nho">Cần đúng ${Math.ceil(tong * h.pass / 100)} câu để nhận giấy chứng nhận. Em làm lại nhé!</p>` : ''}
      <div class="nut-kq">${h.cert && dat && !cn ? '<button type="button" data-a="cert" class="chinh">🎓 Nhận chứng nhận</button>' : ''}<button type="button" data-a="lai">🔁 Làm lại</button><button type="button" data-a="xem">🗺 Xem lại bài</button></div>
      <form class="cert-f hidden"><input name="ten" placeholder="Họ và tên" required maxlength="40" autocomplete="off"><input name="lop" placeholder="Lớp" required maxlength="10" autocomplete="off"><button type="submit" class="chinh">Tạo giấy chứng nhận</button><p class="nho">Em ghi đúng họ tên của mình nhé, tạo giấy xong là không đổi tên được.</p></form><div class="cert-anh"></div></div>`;
    st.root.appendChild(k);
    k.addEventListener('click', e => e.stopPropagation());
    k.querySelector('.nut-kq').onclick = e => {
      const a = e.target.dataset.a; if (!a) return;
      if (a === 'cert') { k.querySelector('.cert-f').classList.remove('hidden'); k.querySelector('[name=ten]').focus(); }
      else if (a === 'lai') { const o = st.opt; tat(); bat(o); }
      else if (a === 'xem') { k.remove(); den(-1); }
    };
    if (cn) hienGiay(k, cn);
    k.querySelector('.cert-f').onsubmit = async e => {
      e.preventDefault(); if (h.cn) return;
      const f = e.target, ten = f.ten.value.trim().replace(/\s+/g, ' ').replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase()), lop = f.lop.value.trim().toUpperCase();
      if (!ten || !lop) return;
      h.cn = { ten, lop, url: '' };
      f.classList.add('hidden'); k.querySelector('[data-a=cert]').remove();
      h.cn.url = await giayCN(ten, lop, d, tong);
      hienGiay(k, h.cn);
    };
  }
  function hienGiay(k, cn) {
    const { ten, lop, url } = cn, h = st && st.hoc; if (!url) return;
    k.querySelector('.cert-anh').innerHTML = `<img src="${url}" alt="Giấy chứng nhận"><div class="nut-kq"><a class="chinh" data-tai="1" download="giay-chung-nhan-${ten.replace(/[^\p{L}\p{N}]+/gu, '-')}.png" href="${url}">⬇ Tải ảnh</a><button type="button" data-in="1">🖨 In</button></div>`;
    k.querySelector('[data-tai]').onclick = () => { if (h && h.id && window.KhaoSatCN) setTimeout(() => window.KhaoSatCN.mo({ ten, lop, bai: 'zoom-' + h.id, tenbai: h.ten, bo: h.mon, zoom: h.id }), 300); };   // tải xong thì hỏi cảm nhận (cô xem thử thì không hỏi)
    k.querySelector('[data-in]').onclick = () => { const w = open(''); w.document.write(`<title>Giấy chứng nhận</title><style>@page{size:A4 landscape;margin:0}body{margin:0}img{width:100%}</style><img src="${url}" onload="print()">`); w.document.close(); };
  }
  async function giayCN(ten, lop, d, tong) {
    const th = st.opt.theme, W = 1600, H = 1130, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), a = th.c.a, ft = `'${th.f.t}', sans-serif`, fb = `'${th.f.b}', sans-serif`;
    try { await document.fonts.load(`700 60px ${ft}`, 'GIẤY CHỨNG NHẬN ấữỹ'); await document.fonts.load(`600 40px ${fb}`, 'Học sinh ấữỹ'); } catch (e) { }
    // nền: lấy đúng hình nền trang bìa của theme
    try {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="${W}" height="${H}" preserveAspectRatio="none">${th.decor('cover', 1280, 720, 7)}</svg>`;
      const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode(); g.drawImage(im, 0, 0, W, H);
    } catch (e) { g.fillStyle = th.c.bg; g.fillRect(0, 0, W, H); }
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 40; rr(110, 90, W - 220, H - 180, 34); g.fillStyle = 'rgba(255,255,255,.93)'; g.fill(); g.restore();
    rr(130, 110, W - 260, H - 220, 26); g.lineWidth = 6; g.strokeStyle = a[0]; g.setLineDash([18, 12]); g.stroke(); g.setLineDash([]);
    g.textAlign = 'center'; const ink = '#2A2440';
    const vua = (t, w, sz, wt, f) => { let s = sz; do { g.font = `${wt} ${s}px ${f}`; s -= 2; } while (g.measureText(t).width > w && s > 18); };
    g.fillStyle = a[0]; vua('GIẤY CHỨNG NHẬN', 1000, 86, 800, ft); g.fillText('GIẤY CHỨNG NHẬN', W / 2, 240);
    g.fillStyle = ink; g.font = `600 38px ${fb}`; g.fillText('Chứng nhận học sinh', W / 2, 330);
    g.fillStyle = '#2B2160'; vua(ten, 1000, 96, 800, ft); g.fillText(ten, W / 2, 445);
    g.strokeStyle = a[2]; g.lineWidth = 4; g.beginPath(); g.moveTo(W / 2 - 420, 478); g.lineTo(W / 2 + 420, 478); g.stroke();
    g.fillStyle = ink; g.font = `700 44px ${fb}`; g.fillText('Lớp: ' + lop, W / 2, 545);
    g.font = `600 34px ${fb}`; g.fillText('Đã hoàn thành bài học', W / 2, 612);
    g.fillStyle = a[0]; vua(st.opt.tenBai.toUpperCase(), 1150, 48, 800, ft); g.fillText(st.opt.tenBai.toUpperCase(), W / 2, 680);
    if (tong) { const rank = d >= tong ? 'Xuất sắc tuyệt đối' : d >= Math.ceil(tong * .9) ? 'Xuất sắc' : 'Hoàn thành tốt'; g.fillStyle = ink; g.font = `800 44px ${fb}`; g.fillText(`⭐ ${d}/${tong} câu đúng  ·  ${rank}`, W / 2, 770); }
    const dt = new Date(); g.font = `600 32px ${fb}`; g.fillStyle = ink; g.fillText(`Ngày ${dt.getDate()} tháng ${dt.getMonth() + 1} năm ${dt.getFullYear()}`, 440, 900);
    g.font = `700 32px ${fb}`; g.fillText('Giáo viên', 1160, 860); g.fillStyle = '#2B2160'; g.font = `800 52px ${ft}`; g.fillText(st.opt.giaoVien || 'Cô Thùy Tin', 1160, 930);
    return cv.toDataURL('image/png');
  }
  function bat(o) {
    if (st) tat();
    const { deck, theme, mkSlide, newCtx, RD } = o;
    const root = document.createElement('div');
    root.id = 'prezi';
    root.innerHTML = `<div class="pz-nen"></div><div class="pz-world"></div><div class="pz-tien"></div><div class="pz-bao"></div>${o.hoc ? '<div class="pz-diem">⭐ 0/0</div>' : ''}<div class="pz-dk"><button type="button" data-a="truoc" title="Trước (←)">‹</button><button type="button" data-a="tong" title="Toàn cảnh (O)">🗺 Toàn cảnh</button>${o.hoc && o.hoc.khongThoat ? '<button type="button" data-a="am">🔊</button>' : '<button type="button" data-a="thoat">Thoát (Esc)</button>'}<button type="button" data-a="sau" title="Sau (→)">›</button></div>`;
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
      RD.fit(el); quiz(el, i);
      box.addEventListener('click', ev => { ev.stopPropagation(); if (st.idx === i) den(i + 1); else den(i); });
      return box;
    });
    st = { root, world, deck, L, els, idx: -1, opt: o };
    if (o.hoc) {
      const qs = deck.slides.map((s, i) => i).filter(i => deck.slides[i].type === 'quiz');
      st.hoc = Object.assign({ pass: 75 }, o.hoc, { xem: new Set(), diem: 0, daLam: {}, soCau: qs.length, tong: qs.filter(i => deck.slides[i].quiz && deck.slides[i].quiz.ans >= 0).length });
      root.classList.add('hoc'); veKhoa();
    }
    world.style.transform = camToanCanh();
    root.querySelector('.pz-dk').onclick = e => {
      e.stopPropagation(); const a = e.target.dataset.a;
      if (a === 'truoc') den(st.idx - 1); else if (a === 'sau') den(st.idx + 1); else if (a === 'tong') den(-1); else if (a === 'thoat') tat(); else if (a === 'am') { st.hoc.tat = !st.hoc.tat; e.target.textContent = st.hoc.tat ? '🔇' : '🔊'; }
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
    if (!st || e.target.closest && e.target.closest('.pz-kq form,.kscn')) return;   // đang gõ tên hoặc làm khảo sát: phím không điều khiển slide
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); den(st.idx + 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); den(st.idx - 1); }
    else if (e.key === 'o' || e.key === 'O') den(-1);
    else if (e.key === 'Home') den(0); else if (e.key === 'End') den(st.deck.slides.length - 1);
    else if (e.key === 'Escape') { if (!(st.hoc && st.hoc.khongThoat)) tat(); }
    else if (st.hoc && /^[a-dA-D1-4]$/.test(e.key)) { const k = '1234'.includes(e.key) ? +e.key - 1 : 'abcd'.indexOf(e.key.toLowerCase()); const b = st.els[st.idx] && st.els[st.idx].querySelector(`.qz-o[data-k="${k}"]`); if (b) b.click(); }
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
