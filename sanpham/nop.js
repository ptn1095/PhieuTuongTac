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
  let sb = null, HOP = null, LOP = localStorage.getItem('sp_lop') || '', BAI = localStorage.getItem('sp_bai') || '';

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
  // bài cô giao cho lớp em đang chọn (bài không ghi lớp = giao cho mọi lớp)
  const baiLop = () => coBai() ? HOP.bai.filter(b => !b.lop || !b.lop.length || b.lop.includes(LOP)) : [];
  const tenBai = () => (coBai() && (baiLop().find(b => b.id === BAI) || {}).ten) || '';
  function veBai() {
    $('khoiBai').classList.toggle('hidden', !coBai() || !LOP);
    document.querySelectorAll('[data-so]').forEach((e, i) => { e.textContent = (coBai() ? 3 : 2) + i; });
    if (!coBai()) return;
    const ds = baiLop();
    if (!ds.some(b => b.id === BAI)) BAI = '';
    if (ds.length === 1) BAI = ds[0].id;
    const het = LOP && !ds.length;
    $('nutNop').disabled = !!het; document.querySelectorAll('.khoi-sau').forEach(e => e.classList.toggle('hidden', !!het || !LOP));
    if (het) { $('chonBai').innerHTML = `<div class="trong-bai">🎈 Lớp ${esc(LOP)} hiện chưa có bài nào cần nộp. Em chờ cô giao bài nhé!</div>`; return; }
    $('chonBai').innerHTML = ds.map(b => `<button type="button" aria-pressed="${b.id === BAI}" data-bai="${esc(b.id)}">${(b.loais && b.loais.length ? b.loais : [b.loai || 'scratch']).filter(k => SP.LOAI[k]).map(k => SP.LOAI[k].icon).join('')} ${esc(b.ten)}<small>${esc((b.loais && b.loais.length ? b.loais : [b.loai || 'scratch']).filter(k => SP.LOAI[k]).map(k => SP.LOAI[k].hop).join(' + '))}</small></button>`).join('');
  }
  $('chonBai').onclick = e => {
    const b = e.target.closest('[data-bai]'); if (!b) return;
    BAI = b.dataset.bai; localStorage.setItem('sp_bai', BAI); veBai(); veLoai(); taiDs();
  };
  $('chonLop').onclick = e => {
    const b = e.target.closest('[data-lop]'); if (!b) return;
    LOP = b.dataset.lop; localStorage.setItem('sp_lop', LOP); veLop(); veBai(); veLoai(); taiDs();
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

  // ---------- loại sản phẩm theo bài: mỗi loại một ô đính kèm (Scratch / Word / Excel / PDF / link Canva) ----------
  const loais = () => { const g = coBai() && baiLop().find(b => b.id === BAI); const a = g ? (g.loais && g.loais.length ? g.loais : [g.loai || 'scratch']) : ['scratch']; return a.filter(k => SP.LOAI[k]); };
  const duoiFile = n => (String(n).match(/\.([A-Za-z0-9]+)$/) || [])[1]?.toLowerCase() || '';
  const dsDuoi = l => Object.keys(l.duoi || {}).map(d => '.' + d).join(', ');
  let O = {};   // ô đính kèm theo loại: { file, link }
  const GOI_LINK = 'Trong Canva em bấm <b>Chia sẻ</b> → Quyền truy cập: <b>Bất kỳ ai có liên kết</b> → <b>Sao chép liên kết</b>, rồi dán vào ô trên.';
  function veLoai() {
    const ks = loais(), cu = O; O = {};
    ks.forEach(k => { O[k] = cu[k] || {}; });
    $('moTaHop').textContent = ks.length > 1 ? 'Bài này em nộp ' + ks.length + ' phần: ' + ks.map(k => SP.LOAI[k].ten).join(', ') + '. Mỗi phần một ô, rồi bấm Nộp một lần.' : SP.LOAI[ks[0]].mota;
    $('tdFile').textContent = ks.length > 1 ? 'Đính kèm bài làm (' + ks.length + ' phần)' : SP.LOAI[ks[0]].link ? 'Dán đường link Canva' : 'Chọn file ' + SP.LOAI[ks[0]].ten;
    $('oNop').innerHTML = ks.map(k => {
      const l = SP.LOAI[k], tde = ks.length > 1 ? `<div class="o-phan-td" style="--m:${l.mau}">${l.icon} ${l.link ? 'Link Canva' : 'File ' + l.ten}</div>` : '';
      if (l.link) return `<div class="o-phan" data-k="${k}">${tde}<input class="o-ten o-link" data-link="${k}" type="url" inputmode="url" autocomplete="off" placeholder="https://www.canva.com/design/..." value="${esc(O[k].link || '')}"><div class="nhac nho" data-nhac="${k}">${GOI_LINK}</div></div>`;
      return `<div class="o-phan" data-k="${k}">${tde}<label class="vung-file" data-vung="${k}"><span class="to">${l.icon}</span><b data-ten="${k}">Bấm vào đây để chọn file ${dsDuoi(l)}</b>
        <span class="nho" data-mota="${k}">hoặc kéo file thả vào ô này · tối đa ${MAX / MB} MB</span><input type="file" data-file="${k}" accept="${dsDuoi(l)}" hidden></label><div class="nhac" data-nhac="${k}"></div></div>`;
    }).join('');
    ks.forEach(k => { if (O[k].file) { const f = O[k].file; O[k].file = null; chonFile(k, f); } });
  }
  const q = (a, k) => $('oNop').querySelector(`[${a}="${k}"]`);
  $('oNop').addEventListener('input', e => {
    const k = e.target.dataset.link; if (!k) return;
    const v = e.target.value.trim(), ok = !v || SP.laLinkCanva(v), n = q('data-nhac', k);
    O[k].link = v; e.target.classList.toggle('sai', !ok); n.className = 'nhac ' + (ok ? 'nho' : 'sai');
    if (ok) n.innerHTML = GOI_LINK; else n.textContent = '⚠ Đây chưa phải đường link Canva. Link đúng bắt đầu bằng https://www.canva.com/… hoặc https://canva.link/…';
  });
  $('oNop').addEventListener('change', e => { const k = e.target.dataset.file; if (k) chonFile(k, e.target.files[0]); });
  $('oNop').addEventListener('dragover', e => { const v = e.target.closest('[data-vung]'); if (v) { e.preventDefault(); v.classList.add('tha'); } });
  $('oNop').addEventListener('dragleave', e => { const v = e.target.closest('[data-vung]'); if (v) v.classList.remove('tha'); });
  $('oNop').addEventListener('drop', e => { const v = e.target.closest('[data-vung]'); if (!v) return; e.preventDefault(); v.classList.remove('tha'); chonFile(v.dataset.vung, e.dataTransfer.files[0]); });

  // ---------- kiểm tra file ngay khi chọn ----------
  async function chonFile(k, f) {
    const l = SP.LOAI[k], n = q('data-nhac', k), v = q('data-vung', k); if (!n || !v) return;
    n.textContent = ''; n.className = 'nhac'; O[k].file = null; v.classList.remove('co');
    q('data-ten', k).textContent = 'Bấm vào đây để chọn file ' + dsDuoi(l); q('data-mota', k).textContent = 'hoặc kéo file thả vào ô này · tối đa ' + (MAX / MB) + ' MB';
    if (!f) return;
    const d = duoiFile(f.name), sai = t => { n.textContent = '⚠ ' + t; n.className = 'nhac sai'; };
    if (!(d in (l.duoi || {}))) return sai('Ô này chỉ nhận file ' + l.ten + ' (' + dsDuoi(l) + '). ' + (l.luu || ''));
    if (f.size > MAX) return sai('File quá lớn (' + coMB(f.size) + '). Cô chỉ nhận file tối đa ' + (MAX / MB) + ' MB. Em xoá bớt hình, âm thanh, video không dùng trong bài rồi lưu lại nhé.');
    if (f.size < 100) return sai('File trống, em lưu lại bài rồi chọn lại nhé.');
    const dau = [...new Uint8Array(await f.slice(0, 4).arrayBuffer())], ma = l.duoi[d];
    const dung = ma === 'PK' ? dau[0] === 0x50 && dau[1] === 0x4B : ma === 'D0CF' ? dau[0] === 0xD0 && dau[1] === 0xCF : String.fromCharCode(...dau) === '%PDF';
    if (!dung) return sai('File này không phải file ' + l.ten + ' thật (có thể chỉ bị đổi đuôi). ' + (l.luu || ''));
    O[k].file = f; v.classList.add('co');
    q('data-ten', k).textContent = '✅ ' + f.name; q('data-mota', k).textContent = coMB(f.size) + ' · bấm để chọn file khác';
    if (f.size > NEN) { n.textContent = '⚠ File có dung lượng lớn, vui lòng kiểm tra trước khi tải lên. (' + coMB(f.size) + ' – tải lên sẽ lâu hơn bình thường)'; n.className = 'nhac canh'; }
  }

  // ---------- nộp: gửi lần lượt từng phần, rồi ghi tên một lần cho cả bài ----------
  $('fNop').onsubmit = async e => {
    e.preventDefault(); $('kq').innerHTML = '';
    if (!LOP) { bao('Em chọn lớp của mình trước nhé.'); $('chonLop').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (coBai() && !tenBai()) { bao('Em chọn bài cần nộp nhé.'); $('chonBai').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (!kiemTen(true)) { $('ten').focus(); return bao('Em kiểm tra lại họ tên nhé.'); }
    const ks = loais();
    for (const k of ks) {
      const l = SP.LOAI[k];
      if (l.link && !SP.laLinkCanva(O[k].link)) { const i = q('data-link', k); i.focus(); i.dispatchEvent(new Event('input', { bubbles: true })); return bao(O[k].link ? 'Đường link Canva chưa đúng.' : 'Em dán đường link Canva vào ô nhé.'); }
      if (!l.link && !O[k].file) { const n = q('data-nhac', k); n.textContent = '⚠ Em chưa chọn file ' + l.ten + ' (' + dsDuoi(l) + ').'; n.className = 'nhac sai'; q('data-vung', k).scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    }
    const ten = SP.chuanTen($('ten').value); $('ten').value = ten; localStorage.setItem('sp_ten', ten);
    const nhom = crypto.randomUUID ? crypto.randomUUID() : null;
    const tep = ks.filter(k => !SP.LOAI[k].link), tong = tep.reduce((a, k) => a + O[k].file.size, 0) || 1;
    const nut = $('nutNop'); nut.disabled = true; nut.textContent = '⏳ Đang gửi bài…';
    const th = $('thanh'); th.classList.remove('hidden'); th.firstChild.style.width = '2%';
    let xongB = 0;
    const tienDo = (da) => { const p = (xongB + da) / tong; th.firstChild.style.width = Math.max(2, Math.round(p * 95)) + '%'; nut.textContent = '⏳ Đang gửi bài… ' + Math.min(100, Math.round(p * 100)) + '%'; };
    try {
      // 1. tải tất cả file lên trước (nếu hỏng giữa chừng thì chưa ghi tên, em bấm Nộp lại)
      const viec = [];
      for (const k of ks) {
        const l = SP.LOAI[k];
        if (l.link) { viec.push({ k, link: O[k].link }); continue; }
        const f = O[k].file, duoi = duoiFile(f.name);
        const path = `${HOP.hop}/${SP.slug(LOP)}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}-${SP.slug(ten)}.${duoi}`;
        await taiLen(path, f, (da) => tienDo(da), SP.MIME[duoi]); xongB += f.size;
        viec.push({ k, path, kb: Math.max(1, Math.round(f.size / 1024)), ten: f.name });
      }
      // 2. ghi tên cho từng phần (cùng một lần nộp)
      for (const v of viec) {
        const r = await sb.rpc('sp_nop', { p_ma: HOP.ma, p_lop: LOP, p_ten: ten, p_path: v.path || null, p_kb: v.kb || 0, p_bai: coBai() ? BAI : null, p_link: v.link || null, p_loai: v.k, p_nhom: nhom });
        if (r.error) throw r.error;
      }
      th.firstChild.style.width = '100%';
      $('xongChu').innerHTML = `Cô đã nhận ${viec.map(v => v.link ? '<b>link Canva</b>' : '<b>' + esc(v.ten) + '</b>').join(', ')} của <b>${esc(ten)}</b> – lớp <b>${esc(LOP)}</b>${tenBai() ? ' · ' + esc(tenBai()) : ''}.`;
      $('fNop').classList.add('hidden'); $('xong').classList.remove('hidden');
      const rc = $('xong').getBoundingClientRect(); SP.phao(rc.left + rc.width / 2, rc.top + 90);
      O = {}; veLoai(); taiDs();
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
      veBai(); veLoai();
      veLop(); $('fNop').classList.remove('hidden'); taiDs();
    } catch (e) { $('dangTai').innerHTML = '😕 Chưa mở được hộp: ' + esc(loiDep(e)) + '<br><span class="nho">Em tải lại trang sau ít phút nhé.</span>'; }
  })();
})();
