// Phóng to ảnh trong câu hỏi / trang chữ: bấm vào ảnh hoặc nút kính lúp ở góc ảnh
import { $, h } from './ui.js';

const CHON = '.qpanel .qimg, .qslide .qim, .tslide .tbody img';
const LUP = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/></svg>';
export const NUT = `<button type="button" class="anhlup" title="Phóng to ảnh" aria-label="Phóng to ảnh">${LUP}</button>`;
/** Ảnh câu hỏi trên máy học sinh, có sẵn nút phóng to ở góc (src đã được esc) */
export const anhCauHoi = src => `<div class="qimgw"><img class="qimg" src="${src}" alt="Ảnh câu hỏi">${NUT}</div>`;

/** Khung trình chiếu (đang thu nhỏ theo tỉ lệ): đặt nút phóng to đúng góc ảnh, không đổi bố cục slide */
export function ganNutLup(sl) {
  const im = sl && sl.querySelector('.qim, .tbody img'); if (!im) return;
  const nut = h(NUT); nut.classList.add('to'); nut.hidden = true; sl.appendChild(nut);
  const dat = () => {
    if (!im.offsetWidth) return;
    let x = 0, y = 0; for (let e = im; e && e !== sl; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    nut.style.left = x + im.offsetWidth - 76 + 'px'; nut.style.top = y + 12 + 'px'; nut.hidden = false;
  };
  im.complete ? dat() : im.addEventListener('load', dat, { once: true });
  requestAnimationFrame(dat);
}

// ảnh trên máy học sinh quá nhỏ: để nút cạnh ảnh cho khỏi che
document.addEventListener('load', e => { const i = e.target; if (i.matches && i.matches('.qimg')) i.parentElement.classList.toggle('thap', i.offsetHeight < 64 || i.offsetWidth < 260); }, true);

let tat = null;
export function phongTo(src, veLai) {
  if (tat) tat();
  const m = h(`<div class="xemanh" role="dialog" aria-modal="true" aria-label="Ảnh phóng to">
    <div class="xacuon"><img src="" alt="Ảnh câu hỏi phóng to"></div>
    <span class="xagio" hidden></span>
    <div class="xanut"><button type="button" data-z="-1" aria-label="Thu nhỏ">－</button><button type="button" data-z="1" aria-label="Phóng to thêm">＋</button><button type="button" data-dong>✕ Đóng</button></div></div>`);
  const im = $('img', m), cuon = $('.xacuon', m), gio = $('.xagio', m); let z = 1, zMax = 4;
  const ve = () => {   // z = 1: vừa khung; giữ nguyên chỗ đang nhìn khi đổi cỡ
    if (!im.naturalWidth) return;
    const W = cuon.clientWidth, H = cuon.clientHeight, k = Math.min((W - 24) / im.naturalWidth, (H - 24) / im.naturalHeight, 4) * z;
    const tx = (cuon.scrollLeft + W / 2) / cuon.scrollWidth, ty = (cuon.scrollTop + H / 2) / cuon.scrollHeight;
    im.style.width = Math.round(im.naturalWidth * k) + 'px';
    cuon.scrollLeft = tx * cuon.scrollWidth - W / 2; cuon.scrollTop = ty * cuon.scrollHeight - H / 2;
    im.classList.toggle('to', z > 1); $('[data-z="-1"]', m).disabled = z <= 1; $('[data-z="1"]', m).disabled = z >= zMax;
  };
  const doi = v => { z = Math.max(1, Math.min(zMax, v)); ve(); };
  const phim = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); dong(); } };
  // cô chuyển câu / hết câu: ảnh không còn trên màn hình thì tự đóng, để em không bỏ lỡ câu mới
  const canh = setInterval(() => {
    if (![...document.querySelectorAll(CHON)].some(i => i.src === src)) return dong();
    const tm = document.getElementById('tm'), con = tm && !tm.classList.contains('hide') && tm.textContent.trim();
    gio.hidden = !con; if (con) { gio.textContent = con; gio.classList.toggle('low', tm.classList.contains('low')); }
  }, 250);
  function dong() { clearInterval(canh); removeEventListener('keydown', phim, true); removeEventListener('resize', ve); m.remove(); tat = null; if (veLai && veLai.isConnected) veLai.focus({ preventScroll: true }); }
  tat = dong;
  im.onload = () => {   // ảnh dài và thấp (thanh công cụ): mở ra đã phóng sẵn cho dễ đọc, em kéo ngang để xem
    const cao = im.naturalHeight * Math.min((cuon.clientWidth - 24) / im.naturalWidth, 4);
    if (cao < 70) { zMax = 8; z = Math.min(4, Math.max(1, Math.round(140 / cao) / 2)); }
    ve(); cuon.scrollLeft = 0;
  };
  im.src = src;
  im.onclick = () => doi(z > 1 ? 1 : 2);
  cuon.onclick = e => { if (e.target === cuon) dong(); };
  m.querySelectorAll('[data-z]').forEach(b => b.onclick = () => doi(z + .5 * +b.dataset.z));
  $('[data-dong]', m).onclick = dong;
  addEventListener('keydown', phim, true); addEventListener('resize', ve);
  (document.fullscreenElement || document.body).appendChild(m); ve();
  $('[data-dong]', m).focus({ preventScroll: true });
}

document.addEventListener('click', e => {
  const nut = e.target.closest && e.target.closest('.anhlup');
  const im = nut ? nut.parentElement.querySelector('.qimg, .qim, .tbody img') : e.target.matches && e.target.matches(CHON) ? e.target : null;
  if (im && im.src) { e.preventDefault(); phongTo(im.src, nut); }
});
