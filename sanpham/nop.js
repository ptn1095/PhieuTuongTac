// TRANG HỌC SINH NỘP BÀI: chọn lớp, gõ tên, chọn file .sb3, bấm Nộp. Không cần đăng nhập.
// Học sinh chỉ thêm được bài mới và xem danh sách lớp mình; không sửa, không xoá được.
(function () {
  'use strict';
  const CFG = window.CLASSLIVE || {}, $ = id => document.getElementById(id), { esc } = SP;
  const MAX = 20 * 1024 * 1024;
  const MA = (new URLSearchParams(location.search).get('ma') || '').trim();
  let sb = null, HOP = null, LOP = localStorage.getItem('sp_lop') || '', BAI = localStorage.getItem('sp_bai') || '', FILE = null;

  function bao(t, ms) { const b = $('bao'); b.textContent = t; b.classList.remove('hidden'); clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.add('hidden'), ms || 4000); }
  const loiDep = e => {
    const m = (e && (e.message || e.error || e.msg)) || String(e);
    if (/đóng hộp|row-level|security|policy|403|Unauthorized/i.test(m)) return 'Cô đang đóng hộp nộp bài, em chờ cô mở nhé.';
    if (/exceed|too large|size|413/i.test(m)) return 'File quá lớn (tối đa 20 MB).';
    if (/fetch|network|Failed/i.test(m)) return 'Mạng đang chập chờn, em bấm Nộp lại nhé.';
    return m;
  };

  // ---------- chọn lớp ----------
  function veLop() {
    $('chonLop').innerHTML = HOP.lop.map(l => `<button type="button" aria-pressed="${l === LOP}" data-lop="${esc(l)}">${esc(l)}</button>`).join('');
  }
  // ---------- chọn bài (cô giao theo từng bài) ----------
  const coBai = () => HOP && HOP.bai && HOP.bai.length;
  const tenBai = () => (coBai() && (HOP.bai.find(b => b.id === BAI) || {}).ten) || '';
  function veBai() {
    $('khoiBai').classList.toggle('hidden', !coBai());
    document.querySelectorAll('[data-so]').forEach((e, i) => { e.textContent = (coBai() ? 3 : 2) + i; });
    if (!coBai()) return;
    if (HOP.bai.length === 1) BAI = HOP.bai[0].id;
    $('chonBai').innerHTML = HOP.bai.map(b => `<button type="button" aria-pressed="${b.id === BAI}" data-bai="${esc(b.id)}">📝 ${esc(b.ten)}</button>`).join('');
  }
  $('chonBai').onclick = e => {
    const b = e.target.closest('[data-bai]'); if (!b) return;
    BAI = b.dataset.bai; localStorage.setItem('sp_bai', BAI); veBai(); taiDs();
  };
  $('chonLop').onclick = e => {
    const b = e.target.closest('[data-lop]'); if (!b) return;
    LOP = b.dataset.lop; localStorage.setItem('sp_lop', LOP); veLop(); taiDs();
  };

  // ---------- tên ----------
  function kiemTen(hien) {
    const v = $('ten').value, ok = SP.tenHopLe(v), trong = !v.trim();
    const coSo = /\d/.test(v), coKiHieu = /[^\p{L}\p{M}\s]/u.test(v);
    let nhac = 'Viết đầy đủ họ và tên, có dấu. Không dùng số hay kí hiệu (! @ # . _ …).', sai = false;
    if (!trong && !ok) { sai = true; nhac = coSo ? '⚠ Tên không có chữ số. Em xoá số đi nhé.' : coKiHieu ? '⚠ Tên chỉ có chữ cái và dấu cách, em xoá kí hiệu lạ đi nhé.' : '⚠ Tên phải có ít nhất 2 chữ cái.'; }
    else if (!trong && v.trim().split(/\s+/).length < 2) nhac = 'Em viết cả họ và tên nhé (ví dụ: Nguyễn Minh An).';
    if (hien || sai) { $('nhacTen').textContent = nhac; $('nhacTen').className = 'nhac ' + (sai ? 'sai' : 'nho'); }
    $('ten').classList.toggle('sai', sai);
    return ok;
  }
  $('ten').oninput = () => kiemTen(true);
  $('ten').onblur = () => { if (SP.tenHopLe($('ten').value)) $('ten').value = SP.chuanTen($('ten').value); kiemTen(true); };

  // ---------- file ----------
  async function chonFile(f) {
    $('nhacFile').textContent = ''; $('nhacFile').className = 'nhac';
    FILE = null; $('vungFile').classList.remove('co'); $('tenFile').textContent = 'Bấm vào đây để chọn file .sb3'; $('moTaFile').textContent = 'hoặc kéo file thả vào ô này · tối đa 20 MB';
    if (!f) return;
    const sai = t => { $('nhacFile').textContent = '⚠ ' + t; $('nhacFile').className = 'nhac sai'; };
    if (!/\.sb3$/i.test(f.name)) return sai('Cô chỉ nhận file Scratch đuôi .sb3. Trong Scratch em bấm Tệp → Lưu về máy tính.');
    if (f.size > MAX) return sai('File quá lớn (' + (f.size / 1048576).toFixed(1) + ' MB). Cô chỉ nhận tối đa 20 MB.');
    if (f.size < 100) return sai('File trống, em lưu lại bài trong Scratch rồi chọn lại nhé.');
    const dau = new Uint8Array(await f.slice(0, 2).arrayBuffer());
    if (dau[0] !== 0x50 || dau[1] !== 0x4B) return sai('File này không phải bài Scratch. Em lưu lại bài trong Scratch rồi chọn lại nhé.');
    FILE = f; $('vungFile').classList.add('co');
    $('tenFile').textContent = '✅ ' + f.name; $('moTaFile').textContent = (f.size / 1024 < 1024 ? Math.round(f.size / 1024) + ' KB' : (f.size / 1048576).toFixed(1) + ' MB') + ' · bấm để chọn file khác';
  }
  $('file').onchange = () => chonFile($('file').files[0]);
  const vf = $('vungFile');
  vf.addEventListener('dragover', e => { e.preventDefault(); vf.classList.add('tha'); });
  vf.addEventListener('dragleave', () => vf.classList.remove('tha'));
  vf.addEventListener('drop', e => { e.preventDefault(); vf.classList.remove('tha'); chonFile(e.dataTransfer.files[0]); });

  // ---------- nộp ----------
  $('fNop').onsubmit = async e => {
    e.preventDefault(); $('kq').innerHTML = '';
    if (!LOP) { bao('Em chọn lớp của mình trước nhé.'); $('chonLop').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (coBai() && !tenBai()) { bao('Em chọn bài cần nộp nhé.'); $('chonBai').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (!kiemTen(true)) { $('ten').focus(); return bao('Em kiểm tra lại họ tên nhé.'); }
    if (!FILE) { $('nhacFile').textContent = '⚠ Em chưa chọn file .sb3.'; $('nhacFile').className = 'nhac sai'; return; }
    const ten = SP.chuanTen($('ten').value); $('ten').value = ten; localStorage.setItem('sp_ten', ten);
    const path = `${HOP.hop}/${SP.slug(LOP)}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}-${SP.slug(ten)}.sb3`;
    const nut = $('nutNop'); nut.disabled = true; nut.textContent = '⏳ Đang gửi bài…';
    const th = $('thanh'); th.classList.remove('hidden'); th.firstChild.style.width = '15%';
    const chay = setInterval(() => { const w = parseFloat(th.firstChild.style.width); if (w < 85) th.firstChild.style.width = (w + 5) + '%'; }, 400);
    try {
      const up = await sb.storage.from('sanpham').upload(path, FILE, { contentType: 'application/x.scratch.sb3', upsert: false, cacheControl: '3600' });
      if (up.error) throw up.error;
      const r = await sb.rpc('sp_nop', { p_ma: HOP.ma, p_lop: LOP, p_ten: ten, p_path: path, p_kb: Math.max(1, Math.round(FILE.size / 1024)), p_bai: coBai() ? BAI : null });
      if (r.error) throw r.error;
      th.firstChild.style.width = '100%';
      $('xongChu').innerHTML = `Cô đã nhận bài <b>${esc(FILE.name)}</b> của <b>${esc(ten)}</b> – lớp <b>${esc(LOP)}</b>${tenBai() ? ' · ' + esc(tenBai()) : ''}.`;
      $('fNop').classList.add('hidden'); $('xong').classList.remove('hidden');
      const rc = $('xong').getBoundingClientRect(); SP.phao(rc.left + rc.width / 2, rc.top + 90);
      chonFile(null); $('file').value = ''; taiDs();
    } catch (er) { $('kq').innerHTML = `<div class="loi">Chưa nộp được: ${esc(loiDep(er))}</div>`; }
    clearInterval(chay); nut.disabled = false; nut.textContent = '🎁 Nộp bài cho cô'; setTimeout(() => { th.classList.add('hidden'); th.firstChild.style.width = '0'; }, 600);
  };
  $('nopTiep').onclick = () => { $('xong').classList.add('hidden'); $('fNop').classList.remove('hidden'); $('kq').innerHTML = ''; scrollTo({ top: 0, behavior: 'smooth' }); };

  // ---------- các bạn đã nộp (chỉ tên + sao, không xem / tải được bài) ----------
  async function taiDs() {
    if (!LOP || (coBai() && !tenBai())) return $('khuDs').classList.add('hidden');
    $('khuDs').classList.remove('hidden'); $('tdDs').textContent = 'Các bạn lớp ' + LOP + ' đã nộp' + (tenBai() ? ' – ' + tenBai() : '');
    const r = await sb.rpc('sp_ds', { p_ma: HOP.ma, p_lop: LOP, p_bai: coBai() ? BAI : null });
    if (r.error) { $('ds').innerHTML = `<li>Chưa tải được danh sách.</li>`; $('demDs').textContent = ''; return; }
    const toi = SP.khongDau(localStorage.getItem('sp_ten') || '').toLowerCase();
    const ds = r.data.slice().sort((a, b) => a.ten.split(' ').pop().localeCompare(b.ten.split(' ').pop(), 'vi') || a.ten.localeCompare(b.ten, 'vi'));
    $('demDs').textContent = ds.length ? `🌟 ${ds.length} bạn đã nộp. Em nộp nữa là lớp mình thêm một ngôi sao!` : '';
    $('ds').innerHTML = ds.length ? ds.map(x => {
      const cua = toi && SP.khongDau(x.ten).toLowerCase() === toi;
      return `<li class="${cua ? 'cua-em' : ''}" title="Nộp lúc ${esc(SP.gio(x.lan_cuoi))}"><span class="sao">⭐</span><b>${esc(x.ten)}</b>${x.so_lan > 1 ? `<i>${x.so_lan} lần</i>` : ''}</li>`;
    }).join('') : '<li class="trong">Chưa có bạn nào nộp. Em là người đầu tiên nhé! 🎉</li>';
  }

  // ---------- mở hộp ----------
  (async function batDau() {
    try {
      if (!CFG.url) throw new Error('Trang chưa được cài đặt.');
      const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
      sb = createClient(CFG.url, CFG.anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
      const r = await sb.rpc('sp_thong_tin', { p_ma: MA });
      if (r.error) throw r.error;
      HOP = r.data;
      $('dangTai').classList.add('hidden');
      if (!HOP) { $('dangTai').classList.remove('hidden'); $('dangTai').innerHTML = '😕 Không tìm thấy hộp nộp bài. Em hỏi cô đường link đúng nhé.'; return; }
      if (!HOP.mo) { $('dong').classList.remove('hidden'); return; }
      if (!HOP.lop.includes(LOP)) LOP = '';
      $('ten').value = localStorage.getItem('sp_ten') || '';
      if (!coBai() || !HOP.bai.some(b => b.id === BAI)) BAI = ''; veBai();
      veLop(); $('fNop').classList.remove('hidden'); taiDs();
    } catch (e) { $('dangTai').innerHTML = '😕 Chưa mở được hộp: ' + esc(loiDep(e)) + '<br><span class="nho">Em tải lại trang sau ít phút nhé.</span>'; }
  })();
})();
