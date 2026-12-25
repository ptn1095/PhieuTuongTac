// Khảo sát sau khi học sinh tải giấy chứng nhận (bài ClickLearn, slide zoom): Thất vọng – Vui – Tuyệt vời.
// Chọn Thất vọng thì phải nêu lý do và cách cải thiện mới gửi được, như phiếu cuối giờ của ClassLive.
//   KhaoSatCN.mo({ ten, lop, bai, tenbai, bo, zoom })   zoom: mã bài cô tự tạo ở Tạo slide (nếu có)
// Phiếu gửi về Supabase (hàm ks_gui, xem khaosat/supabase.sql); chưa gửi được thì giữ trên máy, lần mở bài sau tự gửi lại.
(function () {
  'use strict';
  const BAT_KHAO_SAT = false;   // Cô đang tạm tắt (25/12/2026): tải giấy xong không hỏi gì. Bật lại: đổi thành true.
  const GOC = new URL('../../', document.currentScript.src).href, CHO = 'khaosatCNcho', XONG = 'khaosatCNxong';
  const doc = (k, kho) => { try { return JSON.parse(kho.getItem(k) || '[]'); } catch (e) { return []; } };
  const ghi = (k, v, kho) => { try { kho.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const maMoi = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));

  let cauHinh;
  const layCauHinh = () => window.CLASSLIVE ? Promise.resolve(window.CLASSLIVE) : cauHinh || (cauHinh = new Promise((ok, hong) => {
    const s = document.createElement('script'); s.src = GOC + 'classlive/cauhinh.js';
    s.onload = () => ok(window.CLASSLIVE); s.onerror = () => { cauHinh = null; hong(new Error('mạng')); }; document.head.appendChild(s);
  }));
  async function gui(x) {
    const C = await layCauHinh();
    const r = await fetch(C.url + '/rest/v1/rpc/ks_gui', { method: 'POST', headers: { apikey: C.anonKey, Authorization: 'Bearer ' + C.anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify(x), signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined });
    if (!r.ok) throw new Error('Máy chủ báo ' + r.status);
  }
  let dangGui = false;
  async function guiLai() {
    if (dangGui) return; dangGui = true;
    try { for (const x of doc(CHO, localStorage)) { await gui(x); ghi(CHO, doc(CHO, localStorage).filter(y => y.p_id !== x.p_id), localStorage); } } catch (e) {}
    dangGui = false;
  }

  const CSS = `
.kscn{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:14px;background:rgba(20,12,50,.66);cursor:default;font:600 16px/1.45 'Baloo 2','Be Vietnam Pro',system-ui,sans-serif;color:#3B2A55;overflow:auto}
.kscn *{box-sizing:border-box}.kscn [hidden]{display:none!important}
.kscn form{width:min(560px,100%);background:#fff;border-radius:26px;padding:22px;box-shadow:0 24px 70px rgba(0,0,0,.45);text-align:center;display:flex;flex-direction:column;gap:14px}
.kscn h2{margin:0;font-size:25px;line-height:1.25;color:#5B2FC0}.kscn p{margin:0}
.kscn-m{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;border:2px solid transparent;border-radius:20px;padding:4px}.kscn-m.can{border-color:#E0457B}
.kscn-m button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 4px 10px;border:3px solid #EBE1FF;border-radius:20px;background:#fff;font:inherit;font-weight:800;color:inherit;cursor:pointer;transition:transform .15s}
.kscn-m button:hover{transform:translateY(-2px)}.kscn-m button.on{border-color:#8B5CF6;background:#F3EDFF;transform:translateY(-3px)}
.kscn-l{display:flex;flex-direction:column;gap:10px;background:#FFFBE6;border:2px solid #F5D35A;border-radius:18px;padding:12px}
.kscn label{display:flex;flex-direction:column;gap:5px;text-align:left;font-weight:800}
.kscn textarea{width:100%;border:2px solid #DCCFF5;border-radius:14px;padding:9px 12px;font:500 16px/1.4 inherit;font-family:inherit;color:inherit;background:#fff;resize:vertical;min-height:58px}.kscn textarea.sai{border-color:#E0457B}
.kscn small{color:#B3261E;font-size:14px;font-weight:700}.kscn small:empty{display:none}
.kscn-g{border:0;border-radius:999px;padding:13px 20px;font:inherit;font-weight:800;font-size:19px;color:#fff;background:#7C3AED;box-shadow:0 5px 0 #5421B5;cursor:pointer}.kscn-g:disabled{opacity:.6;cursor:wait}
.kscn :focus-visible{outline:3px solid #FFB938;outline-offset:2px}
@media (max-width:480px){.kscn form{padding:16px 14px}.kscn h2{font-size:21px}.kscn-m svg{width:58px;height:58px}.kscn-m button{font-size:14px}}`;

  async function mo(tt) {
    if (!BAT_KHAO_SAT) return;
    const khoa = [tt.bai, tt.ten, tt.lop].join('|').toLowerCase();
    if (document.querySelector('.kscn') || doc(XONG, sessionStorage).includes(khoa)) return;   // tải lại ảnh lần nữa thì không hỏi lại
    let F, D;
    try { [F, D] = await Promise.all([import(GOC + 'classlive/js/faces.js'), import(GOC + 'classlive/js/demks.js')]); } catch (e) { return; }
    if (document.querySelector('.kscn')) return;
    if (!document.getElementById('kscnCss')) { const s = document.createElement('style'); s.id = 'kscnCss'; s.textContent = CSS; document.head.appendChild(s); }
    const o = document.createElement('div'); o.className = 'kscn';
    o.innerHTML = `<form role="dialog" aria-modal="true" aria-labelledby="kscnT" novalidate>
      <h2 id="kscnT">Em thấy bài học này thế nào?</h2>
      <div class="kscn-m">${F.LEVELS.map(l => `<button type="button" data-v="${l.k}" aria-pressed="false">${F.faceSVG(l.k, 76)}<span>${l.n}</span></button>`).join('')}</div><small role="alert" data-chon></small>
      <div class="kscn-l" hidden><p><b>Em kể rõ hơn cho cô nhé</b></p>
        <label>Lý do của em<textarea name="lydo" maxlength="300" rows="2" placeholder="Ví dụ: Câu hỏi khó quá, em chưa hiểu bài"></textarea><small role="alert"></small></label>
        <label>Theo em nên cải thiện thế nào?<textarea name="cach" maxlength="300" rows="2" placeholder="Ví dụ: Cho thêm hình minh hoạ"></textarea><small role="alert"></small></label></div>
      <label data-gy>Em muốn góp ý gì cho cô? (không bắt buộc)<textarea name="gopy" maxlength="350" rows="2"></textarea></label>
      <button class="kscn-g">Gửi cho cô</button></form>`;
    // phím bấm trong phiếu không được làm slide phía sau chạy
    ['keydown', 'keyup', 'click', 'touchstart', 'touchend', 'pointerdown', 'wheel'].forEach(k => o.addEventListener(k, e => e.stopPropagation(), { passive: true }));
    document.body.appendChild(o);
    const f = o.querySelector('form'), nut = [...o.querySelectorAll('.kscn-m button')], ly = o.querySelector('.kscn-l'), nhac = o.querySelector('[data-chon]');
    let muc = null;
    nut.forEach(b => b.onclick = () => {
      muc = +b.dataset.v; nut.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      ly.hidden = muc !== 1; nhac.textContent = ''; o.querySelector('.kscn-m').classList.remove('can');
    });
    nut[0].focus();
    o.addEventListener('keydown', e => {   // giữ con trỏ trong phiếu
      if (e.key !== 'Tab') return;
      const a = [...f.querySelectorAll('button,textarea')].filter(x => x.offsetParent), i = a.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === a.length - 1) { e.preventDefault(); a[e.shiftKey ? a.length - 1 : 0].focus(); }
    });
    const loiO = (t, m) => { t.classList.toggle('sai', !!m); t.nextElementSibling.textContent = m; };
    [f.lydo, f.cach].forEach(t => { t.oninput = () => loiO(t, ''); });
    f.onsubmit = async e => {
      e.preventDefault(); if (f.dataset.gui) return;
      if (!muc) { nhac.textContent = 'Em chọn một khuôn mặt nhé'; o.querySelector('.kscn-m').classList.add('can'); return; }
      const them = f.gopy.value.trim(); let note = them;
      if (muc === 1) {
        const lyDo = f.lydo.value.trim(), cach = f.cach.value.trim();
        loiO(f.lydo, D.duY(lyDo) ? '' : lyDo ? 'Em viết rõ hơn nhé, ít nhất 3 từ' : 'Em viết lý do nhé');
        loiO(f.cach, !cach ? 'Em viết cách cải thiện nhé' : !D.duY(cach) ? 'Em viết rõ hơn nhé, ít nhất 3 từ' : cach.toLowerCase() === lyDo.toLowerCase() ? 'Em viết cách cải thiện, đừng chép lại lý do nhé' : '');
        const sai = f.querySelector('.sai'); if (sai) { sai.focus(); return; }
        note = `Lý do: ${lyDo}\nCách cải thiện: ${cach}` + (them ? `\nGóp ý thêm: ${them}` : '');
      }
      f.dataset.gui = 1; const g = f.querySelector('.kscn-g'); g.disabled = true; g.textContent = 'Đang gửi…';
      const x = { p_id: maMoi(), p_bai: tt.bai, p_ten_bai: tt.tenbai || '', p_bo: tt.bo || '', p_ten: tt.ten, p_lop: tt.lop || '', p_muc: muc, p_ghi_chu: note || null, p_zoom: tt.zoom || null };
      try { await gui(x); } catch (er) { ghi(CHO, [...doc(CHO, localStorage), x].slice(-100), localStorage); }
      ghi(XONG, [...doc(XONG, sessionStorage), khoa], sessionStorage);
      f.innerHTML = `<div>${F.faceSVG(4, 96)}</div><h2>Cảm ơn em đã góp ý!</h2>`;
      setTimeout(() => o.remove(), 1600);
    };
  }
  window.KhaoSatCN = { mo, guiLai };
  setTimeout(guiLai, 5000);
})();
