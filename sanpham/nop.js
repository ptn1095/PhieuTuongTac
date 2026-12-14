// TRANG HỌC SINH NỘP BÀI: chọn lớp, chọn bài, gõ tên, chọn file (Scratch/Word/Excel/PDF) hoặc dán link Canva, bấm Nộp. Không cần đăng nhập.
// Học sinh chỉ thêm được bài mới và xem danh sách lớp mình; không sửa, không xoá được.
(function () {
  'use strict';
  const CFG = window.CLASSLIVE || {}, $ = id => document.getElementById(id), { esc } = SP;
  // dung lượng: đến 50 MB bình thường · 50–100 MB vẫn nhận nhưng cảnh báo · trên 100 MB từ chối
  const MB = 1024 * 1024, NEN = 50 * MB;
  // Gói Supabase miễn phí chỉ nhận tối đa 50 MB/file. Nếu cô nâng gói Pro: đổi GOI_PRO = true là nhận tới 100 MB (50–100 MB có cảnh báo).
  const GOI_PRO = false, MAX = (GOI_PRO ? 100 : 50) * MB;
  const coMB = n => n < MB ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / MB).toFixed(1) + ' MB';
  const MA = (new URLSearchParams(location.search).get('ma') || '').trim();
  let sb = null, HOP = null, LOP = localStorage.getItem('sp_lop') || '', BAI = localStorage.getItem('sp_bai') || '', FILE = null;

  function bao(t, ms) { const b = $('bao'); b.textContent = t; b.classList.remove('hidden'); clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.add('hidden'), ms || 4000); }
  const loiDep = e => {
    const m = (e && (e.message || e.error || e.msg)) || String(e);
    if (/đóng hộp|row-level|security|policy|403|Unauthorized/i.test(m)) return 'Cô đang đóng hộp nộp bài, em chờ cô mở nhé.';
    if (/exceed|too large|size|413/i.test(m)) return 'File vượt quá dung lượng máy chủ đang cho phép. Em báo cô nhé.';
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
    $('chonBai').innerHTML = HOP.bai.map(b => `<button type="button" aria-pressed="${b.id === BAI}" data-bai="${esc(b.id)}">${(SP.LOAI[b.loai] || SP.LOAI.scratch).icon} ${esc(b.ten)}<small>${esc((SP.LOAI[b.loai] || SP.LOAI.scratch).hop)}</small></button>`).join('');
  }
  $('chonBai').onclick = e => {
    const b = e.target.closest('[data-bai]'); if (!b) return;
    BAI = b.dataset.bai; localStorage.setItem('sp_bai', BAI); veBai(); veLoai(); taiDs();
  };
  $('chonLop').onclick = e => {
    const b = e.target.closest('[data-lop]'); if (!b) return;
    LOP = b.dataset.lop; localStorage.setItem('sp_lop', LOP); veLop(); taiDs();
  };

  // ---------- tên ----------
  function kiemTen(hien) {
    const v = $('ten').value, ok = SP.tenHopLe(v), trong = !v.trim();
    const coSo = /\d/.test(v), coKiHieu = /[^\p{L}\p{M}\s]/u.test(v);
    let nhac = 'Viết đầy đủ họ và tên, có dấu hay không dấu đều được. Không dùng số hay kí hiệu (! @ # . _ …).', sai = false;
    if (!trong && !ok) { sai = true; nhac = coSo ? '⚠ Tên không có chữ số. Em xoá số đi nhé.' : coKiHieu ? '⚠ Tên chỉ có chữ cái và dấu cách, em xoá kí hiệu lạ đi nhé.' : '⚠ Tên phải có ít nhất 2 chữ cái.'; }
    else if (!trong && v.trim().split(/\s+/).length < 2) nhac = 'Em viết cả họ và tên nhé.';
    if (hien || sai) { $('nhacTen').textContent = nhac; $('nhacTen').className = 'nhac ' + (sai ? 'sai' : 'nho'); }
    $('ten').classList.toggle('sai', sai);
    return ok;
  }
  $('ten').oninput = () => kiemTen(true);
  $('ten').onblur = () => { if (SP.tenHopLe($('ten').value)) $('ten').value = SP.chuanTen($('ten').value); kiemTen(true); };

  // ---------- loại sản phẩm theo bài (Scratch / Word / Excel / PDF / link Canva) ----------
  const loai = () => (coBai() && (HOP.bai.find(b => b.id === BAI) || {}).loai) || 'scratch';
  const L = () => SP.LOAI[loai()] || SP.LOAI.scratch;
  const duoiFile = n => (String(n).match(/\.([A-Za-z0-9]+)$/) || [])[1]?.toLowerCase() || '';
  const dsDuoi = () => Object.keys(L().duoi || {}).map(d => '.' + d).join(', ');
  function veLoai() {
    const l = L(), lk = !!l.link;
    $('moTaHop').textContent = l.mota;
    $('tdFile').textContent = lk ? 'Dán đường link Canva' : 'Chọn file ' + l.ten;
    $('oLink').classList.toggle('hidden', !lk); $('vungFile').classList.toggle('hidden', lk);
    $('iconFile').textContent = l.icon; $('file').accept = dsDuoi();
    if (FILE && !(duoiFile(FILE.name) in (l.duoi || {}))) chonFile(null); else if (!FILE) chonFile(null);
  }
  const GOI_LINK = $('nhacLink').innerHTML;
  $('link').oninput = () => { const v = $('link').value.trim(), ok = !v || SP.laLinkCanva(v); $('link').classList.toggle('sai', !ok);
    $('nhacLink').className = 'nhac ' + (ok ? 'nho' : 'sai'); if (ok) $('nhacLink').innerHTML = GOI_LINK; else $('nhacLink').textContent = '⚠ Đây chưa phải đường link Canva. Link đúng bắt đầu bằng https://www.canva.com/… hoặc https://canva.link/…'; };

  // ---------- file ----------
  async function chonFile(f) {
    $('nhacFile').textContent = ''; $('nhacFile').className = 'nhac';
    FILE = null; $('vungFile').classList.remove('co'); $('tenFile').textContent = 'Bấm vào đây để chọn file ' + dsDuoi(); $('moTaFile').textContent = 'hoặc kéo file thả vào ô này · tối đa ' + (MAX / MB) + ' MB';
    if (!f) return;
    const l = L(), d = duoiFile(f.name), sai = t => { $('nhacFile').textContent = '⚠ ' + t; $('nhacFile').className = 'nhac sai'; };
    if (!(d in (l.duoi || {}))) return sai('Bài này cô chỉ nhận file ' + l.ten + ' (' + dsDuoi() + '). ' + (l.luu || ''));
    if (f.size > MAX) return sai('File quá lớn (' + coMB(f.size) + '). Cô chỉ nhận file tối đa ' + (MAX / MB) + ' MB. Em xoá bớt hình, âm thanh, video không dùng trong bài rồi lưu lại nhé.');
    if (f.size < 100) return sai('File trống, em lưu lại bài rồi chọn lại nhé.');
    const dau = [...new Uint8Array(await f.slice(0, 4).arrayBuffer())], ma = l.duoi[d];
    const dung = ma === 'PK' ? dau[0] === 0x50 && dau[1] === 0x4B : ma === 'D0CF' ? dau[0] === 0xD0 && dau[1] === 0xCF : String.fromCharCode(...dau) === '%PDF';
    if (!dung) return sai('File này không phải file ' + l.ten + ' thật (có thể chỉ bị đổi đuôi). ' + (l.luu || ''));
    FILE = f; $('vungFile').classList.add('co');
    $('tenFile').textContent = '✅ ' + f.name; $('moTaFile').textContent = coMB(f.size) + ' · bấm để chọn file khác';
    if (f.size > NEN) { $('nhacFile').textContent = '⚠ File có dung lượng lớn, vui lòng kiểm tra trước khi tải lên. (' + coMB(f.size) + ' – tải lên sẽ lâu hơn bình thường)'; $('nhacFile').className = 'nhac canh'; }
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
    const lk = !!L().link, link = $('link').value.trim();
    if (lk && !SP.laLinkCanva(link)) { $('link').focus(); $('link').oninput(); return bao(link ? 'Đường link Canva chưa đúng.' : 'Em dán đường link Canva vào ô nhé.'); }
    if (!lk && !FILE) { $('nhacFile').textContent = '⚠ Em chưa chọn file ' + dsDuoi() + '.'; $('nhacFile').className = 'nhac sai'; return; }
    const ten = SP.chuanTen($('ten').value); $('ten').value = ten; localStorage.setItem('sp_ten', ten);
    const duoi = lk ? '' : duoiFile(FILE.name);
    const path = lk ? null : `${HOP.hop}/${SP.slug(LOP)}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}-${SP.slug(ten)}.${duoi}`;
    const nut = $('nutNop'); nut.disabled = true; nut.textContent = '⏳ Đang gửi bài…';
    const th = $('thanh'); th.classList.remove('hidden'); th.firstChild.style.width = '2%';
    const tienDo = (da, tong) => { th.firstChild.style.width = Math.max(2, Math.round(da / tong * 95)) + '%'; nut.textContent = '⏳ Đang gửi bài… ' + Math.round(da / tong * 100) + '%'; };
    try {
      if (!lk) await taiLen(path, FILE, tienDo, SP.MIME[duoi]);
      const r = await sb.rpc('sp_nop', { p_ma: HOP.ma, p_lop: LOP, p_ten: ten, p_path: path, p_kb: lk ? 0 : Math.max(1, Math.round(FILE.size / 1024)), p_bai: coBai() ? BAI : null, p_link: lk ? link : null });
      if (r.error) throw r.error;
      th.firstChild.style.width = '100%';
      $('xongChu').innerHTML = `Cô đã nhận ${lk ? '<b>link Canva</b>' : 'bài <b>' + esc(FILE.name) + '</b>'} của <b>${esc(ten)}</b> – lớp <b>${esc(LOP)}</b>${tenBai() ? ' · ' + esc(tenBai()) : ''}.`;
      $('fNop').classList.add('hidden'); $('xong').classList.remove('hidden');
      const rc = $('xong').getBoundingClientRect(); SP.phao(rc.left + rc.width / 2, rc.top + 90);
      chonFile(null); $('file').value = ''; $('link').value = ''; taiDs();
    } catch (er) { $('kq').innerHTML = `<div class="loi">Chưa nộp được: ${esc(loiDep(er))}</div>`; }
    nut.disabled = false; nut.textContent = '🎁 Nộp bài cho cô'; setTimeout(() => { th.classList.add('hidden'); th.firstChild.style.width = '0'; }, 600);
  };
  // Tải file lên kho đối tượng (Supabase Storage), không qua cơ sở dữ liệu.
  // Dùng cách tải từng phần 6 MB (resumable/TUS): có % thật, mạng chập chờn thì tự gửi tiếp phần còn lại,
  // trình duyệt không bị treo với file lớn. File giữ nguyên, không nén, không sửa.
  let tusMod = null;
  async function taiLen(path, file, tienDo, mime) {
    try {
      tusMod = tusMod || await import('https://cdn.jsdelivr.net/npm/tus-js-client@4/+esm');
      const Upload = tusMod.Upload || (tusMod.default && tusMod.default.Upload);
      const goc = CFG.url.replace('.supabase.co', '.storage.supabase.co');
      await new Promise((ok, loi) => {
        const u = new Upload(file, {
          endpoint: goc + '/storage/v1/upload/resumable',
          retryDelays: [0, 1000, 3000, 5000, 10000, 20000],
          headers: { authorization: 'Bearer ' + CFG.anonKey, apikey: CFG.anonKey, 'x-upsert': 'false' },
          uploadDataDuringCreation: true, removeFingerprintOnSuccess: true, chunkSize: 6 * MB,
          metadata: { bucketName: 'sanpham', objectName: path, contentType: mime || 'application/octet-stream', cacheControl: '3600' },
          onProgress: tienDo, onSuccess: ok, onError: loi
        });
        u.findPreviousUploads().then(p => { if (p.length) u.resumeFromPreviousUpload(p[0]); u.start(); });
      });
    } catch (e) {
      // dự phòng: tải một lần (đủ cho file vừa và nhỏ) nếu cách tải từng phần không dùng được
      if (file.size > NEN) throw e;
      const up = await sb.storage.from('sanpham').upload(path, file, { contentType: mime || 'application/octet-stream', upsert: false, cacheControl: '3600' });
      if (up.error) throw up.error;
    }
    tienDo(1, 1);
  }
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
      if (!coBai() || !HOP.bai.some(b => b.id === BAI)) BAI = ''; veBai(); veLoai();
      veLop(); $('fNop').classList.remove('hidden'); taiDs();
    } catch (e) { $('dangTai').innerHTML = '😕 Chưa mở được hộp: ' + esc(loiDep(e)) + '<br><span class="nho">Em tải lại trang sau ít phút nhé.</span>'; }
  })();
})();
