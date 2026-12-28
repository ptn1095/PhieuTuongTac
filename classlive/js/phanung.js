// Phản ứng của bạn đồng hành khi cô công bố đáp án (chế độ giáo viên điều khiển):
// đúng → nhảy tưng tưng, pháo giấy; sai → xìu xuống dưới đám mây mưa. Không chặn chạm, tự tắt sau MS.
import { esc, h } from './ui.js';
import { evoHTML } from './evo.js';

const MS = 2000;   // cô để tự chuyển câu thì 2 giây sau khi hiện đáp án là sang câu mới
const MAU = ['#FFD23F', '#FF7EB3', '#5CC8FF', '#45E0BC', '#B58BFF', '#FFA62B'];
const CHU = { dung: ['Chính xác!', 'Em giỏi quá!'], sai: ['Rất tiếc!', 'Lần sau cố lên nhé'] };
const MAY = `<svg viewBox="0 0 120 92" class="may"><g class="mua"><path d="M34 62v14M60 62v14M86 62v14"/><path d="M47 62v14M73 62v14"/></g>
  <path class="mm" d="M30 60a20 20 0 0 1-2-40 26 26 0 0 1 48-6 20 20 0 0 1 16 46z"/></svg>`;

export function phanUng(petId, cap, dung, onClose) {
  const size = Math.round(Math.min(230, innerWidth * .4, innerHeight * .3)), [to, nho] = CHU[dung ? 'dung' : 'sai'];
  const giay = dung ? `<div class="conf">${Array.from({ length: 30 }, (_, i) => `<i style="--x:${Math.random() * 100}%;--d:${(Math.random() * .5).toFixed(2)}s;--c:${MAU[i % 6]};--r:${Math.round(Math.random() * 360)}deg"></i>`).join('')}</div>` : '';
  const el = h(`<div class="punch ${dung ? 'dung' : 'sai'}" role="status" style="--ms:${MS}ms">${giay}
    <div class="pucot"><div class="puchu"><b>${esc(to)}</b><span>${esc(nho)}</span></div>
      <div class="punv">${dung ? '' : MAY}<div class="puthan">${evoHTML(petId, cap, size)}</div><i class="pubong"></i></div></div></div>`);
  document.body.append(el);
  let xong = false;
  const close = () => { if (xong) return; xong = true; clearTimeout(t); el.remove(); onClose && onClose(); };
  const t = setTimeout(close, MS);
  return { close };
}
