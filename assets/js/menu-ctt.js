/* Menu xổ ra của nút "🧰 CoThuyTools" (dùng chung cho mọi trang).
   Gắn: <script src="../assets/js/menu-ctt.js" defer></script>
   Mọi liên kết tới cothuytools/ có chữ "CoThuyTools" (hoặc có data-menu-ctt) sẽ mở menu thay vì chuyển trang.
   Danh sách mục lấy từ cothuytools/congcu.json – thêm ứng dụng ở đó là menu tự có. */
(function () {
  if (window.__menuCTT) return; window.__menuCTT = 1;
  const SRC = (document.currentScript && document.currentScript.src) || location.href;
  const GOC = new URL('../../', SRC);                 // thư mục gốc trang web
  const HOP = new URL('cothuytools/', GOC);           // trang chủ CoThuyTools
  let DL = null, dangTai = null, menu = null, nutMo = null;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const taiDS = () => DL ? Promise.resolve(DL) : (dangTai = dangTai || fetch(new URL('congcu.json', HOP), { cache: 'no-cache' })
    .then(r => r.json()).then(d => (DL = d)).catch(() => (dangTai = null, { nhom: [], congcu: [] })));

  const CSS = `
.mctt-nen{position:fixed;inset:0;z-index:2147483000;background:rgba(30,20,60,.18)}
.mctt{position:fixed;z-index:2147483001;width:360px;max-width:calc(100vw - 16px);max-height:calc(100vh - 24px);overflow:auto;overscroll-behavior:contain;
  background:#fff;border-radius:22px;padding:10px;box-shadow:0 18px 50px rgba(40,20,90,.28),0 2px 0 rgba(255,255,255,.8) inset;border:2px solid #EFE8FF;
  font:600 15px/1.25 'Baloo 2','Nunito',system-ui,-apple-system,'Segoe UI',sans-serif;color:#2B2350;transform-origin:top right;animation:mcttMo .16s ease-out}
@keyframes mcttMo{from{opacity:0;transform:translateY(-6px) scale(.97)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.mctt{animation:none}}
.mctt a{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:14px;color:inherit;text-decoration:none;outline:none}
.mctt a:hover,.mctt a:focus-visible{background:#F4EFFF}
.mctt a:focus-visible{box-shadow:0 0 0 3px #B388FF}
.mctt .mctt-ic{flex:none;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;font-size:19px;line-height:1;
  background:color-mix(in srgb,var(--m,#B388FF) 18%,#fff);box-shadow:inset 0 -3px 0 color-mix(in srgb,var(--m,#B388FF) 30%,transparent)}
.mctt .mctt-ten{flex:1;min-width:0}
.mctt .mctt-ngoai{font-size:12px;opacity:.45}
.mctt .mctt-nha{background:linear-gradient(135deg,#FFE1EE,#E7DDFF);font-weight:800;font-size:16px;padding:9px 10px;margin-bottom:4px}
.mctt .mctt-nha:hover,.mctt .mctt-nha:focus-visible{background:linear-gradient(135deg,#FFD0E4,#DACBFF)}
.mctt .mctt-nha .mctt-ic{background:#fff}
.mctt h4{margin:10px 10px 3px;font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#8A80AE}
.mctt a.mctt-dang{background:color-mix(in srgb,var(--m,#B388FF) 16%,#fff);box-shadow:inset 4px 0 0 var(--m,#B388FF);font-weight:800}
.mctt a.mctt-dang::after{content:'Đang mở';font-size:11px;font-weight:800;color:#fff;background:var(--m,#8A5CE0);padding:2px 7px;border-radius:99px;white-space:nowrap}
.mctt .mctt-cho{padding:14px;text-align:center;color:#8A80AE}
@media (max-width:600px){.mctt{left:8px!important;right:8px!important;width:auto;max-height:calc(100vh - 80px)}}
`;

  const ganCSS = () => { if (document.getElementById('mcttCSS')) return; const s = document.createElement('style'); s.id = 'mcttCSS'; s.textContent = CSS; document.head.appendChild(s); };
  const thuMuc = u => { const p = u.pathname.replace(/index\.html?$/, ''); return p.endsWith('/') ? p : p + '/'; };

  function laMucDang(u) {
    if (u.origin !== location.origin) return false;
    const a = thuMuc(u), b = thuMuc(location);
    if (a === thuMuc(GOC)) return b === a;           // "Kho phiếu học sinh" = đúng trang gốc
    return b.startsWith(a);
  }

  function veMenu(dl) {
    const nhom = (dl.nhom || []);
    const theoNhom = nhom.map(n => ({ n, ds: (dl.congcu || []).filter(c => c.nhom === n.id && c.link) })).filter(x => x.ds.length);
    let h = `<a class="mctt-nha" href="${esc(HOP.href)}" style="--m:#FF7EB6"><span class="mctt-ic">🏠</span><span class="mctt-ten">Trang chủ CoThuyTools</span></a>`;
    if (!theoNhom.length) h += '<div class="mctt-cho">Chưa tải được danh sách. Cô bấm 🏠 để về trang chủ nhé.</div>';
    theoNhom.forEach(({ n, ds }) => {
      h += `<h4>${esc(n.icon || '')} ${esc(n.ten)}</h4>`;
      ds.forEach(c => {
        const u = new URL(c.link, HOP);
        const ngoai = u.origin !== location.origin || !u.pathname.startsWith(thuMuc(GOC));
        const dang = laMucDang(u);
        h += `<a href="${esc(u.href)}" title="${esc(c.mota || '')}" style="--m:${esc(c.mau || '#B388FF')}"${dang ? ' class="mctt-dang" aria-current="page"' : ''}>` +
          `<span class="mctt-ic">${esc(c.icon || '🧰')}</span><span class="mctt-ten">${esc(c.ten)}</span>${ngoai && !dang ? '<span class="mctt-ngoai" title="Trang ngoài">↗</span>' : ''}</a>`;
      });
    });
    return h;
  }

  function datViTri() {
    if (!menu || !nutMo) return;
    const r = nutMo.getBoundingClientRect(), w = menu.offsetWidth, vw = document.documentElement.clientWidth, vh = window.innerHeight;
    let top = r.bottom + 8;
    if (top + 220 > vh && r.top > vh / 2) top = Math.max(8, r.top - 8 - Math.min(menu.offsetHeight, vh - 24));   // nút ở cuối trang: mở lên trên
    menu.style.top = top + 'px';
    menu.style.maxHeight = (vh - top - 12) + 'px';
    menu.style.left = Math.max(8, Math.min(vw - w - 8, r.right - w)) + 'px';
  }

  function dong(traLaiNut) {
    if (!menu) return;
    menu.previousSibling && menu.previousSibling.remove(); menu.remove(); menu = null;
    window.removeEventListener('resize', datViTri); window.removeEventListener('scroll', datViTri, true);
    if (nutMo) { nutMo.setAttribute('aria-expanded', 'false'); if (traLaiNut) nutMo.focus(); }
  }

  function mo(nut) {
    ganCSS(); dong(); nutMo = nut;
    const nen = document.createElement('div'); nen.className = 'mctt-nen'; nen.onclick = () => dong();
    menu = document.createElement('nav'); menu.className = 'mctt'; menu.setAttribute('aria-label', 'Các mục CoThuyTools');
    menu.innerHTML = DL ? veMenu(DL) : '<a class="mctt-nha" href="' + esc(HOP.href) + '"><span class="mctt-ic">🏠</span><span class="mctt-ten">Trang chủ CoThuyTools</span></a><div class="mctt-cho">Đang mở danh sách…</div>';
    document.body.append(nen, menu);
    nut.setAttribute('aria-expanded', 'true');
    datViTri();
    window.addEventListener('resize', datViTri); window.addEventListener('scroll', datViTri, true);
    if (!DL) taiDS().then(d => { if (menu && nutMo === nut) { menu.innerHTML = veMenu(d); datViTri(); } });
    const dang = menu.querySelector('.mctt-dang'); if (dang) dang.scrollIntoView({ block: 'nearest' });
    (menu.querySelector('a') || menu).focus({ preventScroll: true });
  }

  const laNutCTT = a => a && (a.hasAttribute('data-menu-ctt') ||
    (/\bCoThuyTools\b/i.test(a.textContent || '') && thuMuc(new URL(a.getAttribute('href') || '', location.href)) === thuMuc(HOP)));

  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || (menu && menu.contains(a)) || !laNutCTT(a)) return;
    e.preventDefault();
    if (menu && nutMo === a) dong(); else mo(a);
  });
  document.addEventListener('keydown', e => {
    if (!menu) return;
    if (e.key === 'Escape') { e.preventDefault(); dong(true); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const ds = [...menu.querySelectorAll('a')], i = ds.indexOf(document.activeElement);
      e.preventDefault(); ds[(i + (e.key === 'ArrowDown' ? 1 : -1) + ds.length) % ds.length].focus();
    }
  });
  // Đánh dấu nút để máy đọc màn hình biết đây là menu; tải sẵn danh sách khi rảnh
  const danhDau = () => document.querySelectorAll('a[href]').forEach(a => { if (!a.hasAttribute('aria-haspopup') && laNutCTT(a)) { a.setAttribute('aria-haspopup', 'menu'); a.setAttribute('aria-expanded', 'false'); } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', danhDau); else danhDau();
  (window.requestIdleCallback || setTimeout)(() => taiDS());
})();
