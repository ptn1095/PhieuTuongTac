// THƯ VIỆN HÌNH MINH HOẠ – vẽ bằng SVG, tô theo màu theme, chọn tự động theo từ khoá trong nội dung (không cần AI).
(function () {
  'use strict';
  // p = {a,b,c: màu nhấn, l: sáng, d: đậm, k: da, s: màu viền, w: độ dày viền}
  const I = {
    maytinh: p => `<rect x="14" y="18" width="92" height="62" rx="8" fill="${p.a}"/><rect x="22" y="26" width="76" height="46" rx="3" fill="${p.l}"/><path d="M30 38h40M30 48h56M30 58h30" stroke="${p.b}" stroke-width="5" stroke-linecap="round"/><path d="M50 80h20l4 16H46Z" fill="${p.d}"/><rect x="32" y="94" width="56" height="8" rx="4" fill="${p.a}"/><rect x="74" y="50" width="16" height="16" rx="4" fill="${p.c}"/>`,
    laptop: p => `<rect x="22" y="22" width="76" height="52" rx="6" fill="${p.a}"/><rect x="29" y="29" width="62" height="38" rx="2" fill="${p.l}"/><path d="M8 78h104l-8 14H16Z" fill="${p.d}"/><path d="M50 84h20" stroke="${p.l}" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="48" r="10" fill="${p.b}"/><path d="M55 48l4 4l7-8" stroke="${p.l}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    dienthoai: p => `<rect x="36" y="10" width="48" height="100" rx="10" fill="${p.d}"/><rect x="41" y="20" width="38" height="76" rx="3" fill="${p.l}"/><circle cx="60" cy="103" r="3.5" fill="${p.l}"/><rect x="46" y="28" width="28" height="18" rx="4" fill="${p.a}"/><rect x="46" y="52" width="12" height="12" rx="3" fill="${p.b}"/><rect x="62" y="52" width="12" height="12" rx="3" fill="${p.c}"/><rect x="46" y="70" width="28" height="18" rx="4" fill="${p.b}" opacity=".6"/>`,
    internet: p => `<circle cx="60" cy="60" r="44" fill="${p.a}"/><path d="M16 60h88M60 16c-22 26-22 62 0 88M60 16c22 26 22 62 0 88M24 38h72M24 82h72" stroke="${p.l}" stroke-width="4" fill="none"/><circle cx="96" cy="26" r="15" fill="${p.c}"/><path d="M88 26a8 8 0 0 1 16 0M92 30a4 4 0 0 1 8 0" stroke="${p.l}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    traidat: p => `<circle cx="60" cy="60" r="46" fill="${p.b}"/><path d="M30 36c10-6 22 2 18 12s-16 6-14 18c2 8 10 10 8 20c-10-4-24-18-24-30c0-8 4-14 12-20ZM66 22c12 0 30 10 34 26c-8 2-12-6-20-2s-4 14-14 14s-10-12-4-18s2-14 4-20ZM70 80c8-6 20-2 24 4c-6 8-14 14-24 16c-4-6-6-14 0-20Z" fill="${p.c}"/><circle cx="60" cy="60" r="46" fill="none" stroke="${p.l}" stroke-width="3" opacity=".5"/>`,
    sach: p => `<path d="M60 30C46 20 28 20 12 24v68c16-4 34-4 48 6Z" fill="${p.a}"/><path d="M60 30c14-10 32-10 48-6v68c-16-4-34-4-48 6Z" fill="${p.b}"/><path d="M60 30v68" stroke="${p.d}" stroke-width="3"/><path d="M22 40c10-2 20-1 28 3M22 52c10-2 20-1 28 3M22 64c10-2 20-1 28 3M70 43c8-4 18-5 28-3M70 55c8-4 18-5 28-3M70 67c8-4 18-5 28-3" stroke="${p.l}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    butchi: p => `<g transform="rotate(40 60 60)"><rect x="50" y="8" width="20" height="78" rx="2" fill="${p.c}"/><rect x="50" y="8" width="20" height="12" rx="2" fill="${p.a}"/><rect x="50" y="20" width="20" height="6" fill="${p.l}"/><path d="M50 86h20l-10 22Z" fill="#F6D7A7"/><path d="M57 101h6l-3 7Z" fill="${p.d}"/></g><path d="M14 104c14-6 24 4 38-2" stroke="${p.b}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    bongden: p => `<circle cx="60" cy="50" r="32" fill="${p.c}"/><path d="M44 72c4 6 6 10 6 16h20c0-6 2-10 6-16Z" fill="${p.c}"/><rect x="48" y="88" width="24" height="8" rx="2" fill="${p.d}"/><rect x="50" y="98" width="20" height="7" rx="3" fill="${p.d}"/><path d="M52 66l8-18l8 18" stroke="${p.l}" stroke-width="4" fill="none" stroke-linejoin="round"/><circle cx="49" cy="38" r="6" fill="${p.l}" opacity=".7"/><path d="M60 6v6M20 22l5 4M100 22l-5 4M10 52h7M103 52h7" stroke="${p.a}" stroke-width="5" stroke-linecap="round"/>`,
    muctieu: p => `<circle cx="56" cy="64" r="44" fill="${p.a}"/><circle cx="56" cy="64" r="32" fill="${p.l}"/><circle cx="56" cy="64" r="20" fill="${p.a}"/><circle cx="56" cy="64" r="8" fill="${p.l}"/><path d="M56 64L100 20" stroke="${p.d}" stroke-width="5" stroke-linecap="round"/><path d="M92 14l2 14l14 2l-10 10l-14-2l-2-14Z" fill="${p.b}"/>`,
    nhom: p => `<circle cx="34" cy="44" r="13" fill="${p.k}"/><path d="M14 96c0-18 9-30 20-30s20 12 20 30Z" fill="${p.b}"/><circle cx="86" cy="44" r="13" fill="${p.k}"/><path d="M66 96c0-18 9-30 20-30s20 12 20 30Z" fill="${p.c}"/><circle cx="60" cy="38" r="15" fill="${p.k}"/><path d="M36 100c0-22 11-36 24-36s24 14 24 36Z" fill="${p.a}"/><path d="M45 34c4-10 26-10 30 0c-8-4-22-4-30 0Z" fill="${p.d}"/>`,
    hocsinh: p => `<circle cx="60" cy="46" r="20" fill="${p.k}"/><path d="M40 42c2-18 38-18 40 0c-10-8-30-8-40 0Z" fill="${p.d}"/><path d="M26 110c0-26 15-40 34-40s34 14 34 40Z" fill="${p.a}"/><path d="M50 70l10 14l10-14" fill="${p.l}"/><rect x="72" y="82" width="26" height="22" rx="3" fill="${p.c}"/><path d="M38 14l22-10l22 10l-22 10Z" fill="${p.d}"/><circle cx="53" cy="48" r="2.5" fill="${p.d}"/><circle cx="67" cy="48" r="2.5" fill="${p.d}"/><path d="M54 56q6 5 12 0" stroke="${p.d}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
    truonghoc: p => `<path d="M60 14L14 44h92Z" fill="${p.a}"/><rect x="22" y="44" width="76" height="58" fill="${p.l}"/><rect x="22" y="44" width="76" height="8" fill="${p.d}" opacity=".25"/><rect x="50" y="70" width="20" height="32" rx="2" fill="${p.b}"/><rect x="30" y="58" width="14" height="14" rx="2" fill="${p.c}"/><rect x="76" y="58" width="14" height="14" rx="2" fill="${p.c}"/><circle cx="60" cy="34" r="6" fill="${p.l}"/><path d="M60 14V2" stroke="${p.d}" stroke-width="3"/><path d="M60 2h14v8H60" fill="${p.a}"/><rect x="10" y="102" width="100" height="6" rx="3" fill="${p.d}"/>`,
    dongho: p => `<circle cx="60" cy="62" r="44" fill="${p.a}"/><circle cx="60" cy="62" r="35" fill="${p.l}"/><path d="M60 38v24l16 10" stroke="${p.d}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="60" cy="62" r="5" fill="${p.b}"/><path d="M60 30v4M60 90v4M28 62h4M88 62h4" stroke="${p.d}" stroke-width="4" stroke-linecap="round"/><rect x="50" y="8" width="20" height="10" rx="3" fill="${p.b}"/>`,
    lich: p => `<rect x="16" y="22" width="88" height="82" rx="10" fill="${p.l}"/><rect x="16" y="22" width="88" height="24" rx="10" fill="${p.a}"/><rect x="16" y="38" width="88" height="8" fill="${p.a}"/><rect x="34" y="12" width="8" height="20" rx="4" fill="${p.d}"/><rect x="78" y="12" width="8" height="20" rx="4" fill="${p.d}"/><g fill="${p.c}"><rect x="28" y="56" width="14" height="12" rx="2"/><rect x="53" y="56" width="14" height="12" rx="2"/><rect x="28" y="78" width="14" height="12" rx="2"/><rect x="78" y="78" width="14" height="12" rx="2"/></g><rect x="78" y="56" width="14" height="12" rx="2" fill="${p.b}"/><rect x="53" y="78" width="14" height="12" rx="2" fill="${p.b}"/>`,
    timkiem: p => `<circle cx="50" cy="50" r="32" fill="${p.l}"/><circle cx="50" cy="50" r="32" fill="none" stroke="${p.a}" stroke-width="10"/><path d="M74 74l26 26" stroke="${p.d}" stroke-width="14" stroke-linecap="round"/><path d="M34 44a16 16 0 0 1 16-14" stroke="${p.c}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    banhrang: p => `<g transform="translate(46 56)"><path d="${gear(30, 22, 8)}" fill="${p.a}"/><circle r="10" fill="${p.l}"/></g><g transform="translate(88 86)"><path d="${gear(20, 14, 6)}" fill="${p.b}"/><circle r="6" fill="${p.l}"/></g><g transform="translate(90 30)"><path d="${gear(15, 10, 6)}" fill="${p.c}"/><circle r="4" fill="${p.l}"/></g>`,
    bieudo: p => `<rect x="12" y="14" width="96" height="90" rx="8" fill="${p.l}"/><rect x="24" y="64" width="14" height="30" rx="3" fill="${p.a}"/><rect x="44" y="48" width="14" height="46" rx="3" fill="${p.b}"/><rect x="64" y="56" width="14" height="38" rx="3" fill="${p.c}"/><rect x="84" y="30" width="14" height="64" rx="3" fill="${p.a}"/><path d="M24 50l20-16l20 8l24-20" stroke="${p.d}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    caycon: p => `<path d="M30 92h60l-8 20H38Z" fill="${p.b}"/><rect x="26" y="84" width="68" height="10" rx="4" fill="${p.d}" opacity=".7"/><path d="M60 84V48" stroke="${p.a}" stroke-width="6" stroke-linecap="round"/><path d="M60 58C40 60 24 46 22 26c22 0 36 12 38 32Z" fill="${p.a}"/><path d="M60 50c4-22 20-32 40-30c-2 22-18 32-40 30Z" fill="${p.c}"/><path d="M60 58C46 50 36 40 30 32M60 50c10-10 20-18 32-24" stroke="${p.l}" stroke-width="2.5" fill="none" opacity=".7"/>`,
    caylon: p => `<rect x="54" y="70" width="12" height="40" rx="3" fill="${p.d}"/><circle cx="60" cy="44" r="30" fill="${p.a}"/><circle cx="38" cy="60" r="20" fill="${p.a}"/><circle cx="82" cy="60" r="20" fill="${p.a}"/><circle cx="48" cy="38" r="6" fill="${p.l}" opacity=".4"/><circle cx="72" cy="56" r="5" fill="${p.b}"/><circle cx="44" cy="62" r="5" fill="${p.b}"/><circle cx="64" cy="30" r="5" fill="${p.b}"/><rect x="20" y="108" width="80" height="5" rx="2.5" fill="${p.c}"/>`,
    mattroi: p => `<circle cx="60" cy="60" r="26" fill="${p.c}"/><g stroke="${p.b}" stroke-width="7" stroke-linecap="round">${[...Array(8)].map((_, i) => { const a = i * Math.PI / 4; return `<path d="M${60 + Math.cos(a) * 36} ${60 + Math.sin(a) * 36}L${60 + Math.cos(a) * 50} ${60 + Math.sin(a) * 50}"/>`; }).join('')}</g><circle cx="52" cy="56" r="3" fill="${p.d}"/><circle cx="68" cy="56" r="3" fill="${p.d}"/><path d="M52 66q8 7 16 0" stroke="${p.d}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    giotnuoc: p => `<path d="M60 10C44 36 28 56 28 76a32 32 0 0 0 64 0C92 56 76 36 60 10Z" fill="${p.b}"/><path d="M44 78a16 16 0 0 0 14 16" stroke="${p.l}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/><ellipse cx="60" cy="110" rx="30" ry="5" fill="${p.d}" opacity=".15"/>`,
    muamay: p => `<path d="M30 74a18 18 0 0 1 4-35a24 24 0 0 1 46-4a20 20 0 0 1 12 39Z" fill="${p.a}"/><path d="M36 88l-6 12M56 88l-6 12M76 88l-6 12" stroke="${p.b}" stroke-width="6" stroke-linecap="round"/><path d="M84 60l-8 14h10l-6 14" stroke="${p.c}" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`,
    nuinon: p => `<path d="M6 100L44 38l22 34l14-18l34 46Z" fill="${p.a}"/><path d="M44 38l10 16l-8-2l-8 8l-6-6Z" fill="${p.l}"/><path d="M80 54l8 11l-6-1l-5 4Z" fill="${p.l}"/><circle cx="92" cy="24" r="12" fill="${p.c}"/><path d="M6 100h108v8H6Z" fill="${p.b}"/>`,
    lua: p => `<path d="M60 8c6 22 30 34 30 62a30 30 0 0 1-60 0c0-14 8-22 12-30c2 10 6 14 10 16c-2-20 0-34 8-48Z" fill="${p.a}"/><path d="M60 54c4 12 16 18 16 32a16 16 0 0 1-32 0c0-10 8-16 16-32Z" fill="${p.c}"/><rect x="26" y="104" width="68" height="8" rx="4" fill="${p.d}"/>`,
    ngoinha: p => `<path d="M60 16L12 58h14v48h68V58h14Z" fill="${p.l}"/><path d="M60 12L6 60l8 6l46-40l46 40l8-6Z" fill="${p.a}"/><rect x="50" y="74" width="20" height="32" rx="2" fill="${p.b}"/><rect x="30" y="66" width="14" height="14" rx="2" fill="${p.c}"/><rect x="76" y="66" width="14" height="14" rx="2" fill="${p.c}"/><rect x="80" y="22" width="10" height="20" fill="${p.d}"/>`,
    traitim: p => `<path d="M60 102S14 74 14 44c0-16 12-28 26-28c10 0 16 6 20 12c4-6 10-12 20-12c14 0 26 12 26 28c0 30-46 58-46 58Z" fill="${p.a}"/><path d="M26 56h18l6-12l8 24l6-12h30" stroke="${p.l}" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`,
    taotrai: p => `<path d="M60 34c-10-8-38-8-42 18c-4 26 14 54 30 54c6 0 8-4 12-4s6 4 12 4c16 0 34-28 30-54c-4-26-32-26-42-18Z" fill="${p.a}"/><path d="M60 34c0-10 4-18 10-24" stroke="${p.d}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M64 22c10-10 26-8 30-2c-10 8-22 8-30 2Z" fill="${p.c}"/><ellipse cx="38" cy="56" rx="6" ry="12" fill="${p.l}" opacity=".5"/>`,
    thinghiem: p => `<path d="M46 12h28M50 12v34L22 96a10 10 0 0 0 9 14h58a10 10 0 0 0 9-14L70 46V12" fill="${p.l}" stroke="${p.d}" stroke-width="5" stroke-linejoin="round"/><path d="M34 76h52l12 20a10 10 0 0 1-9 14H31a10 10 0 0 1-9-14Z" fill="${p.b}"/><circle cx="52" cy="90" r="5" fill="${p.l}"/><circle cx="68" cy="96" r="3.5" fill="${p.l}"/><circle cx="62" cy="32" r="4" fill="${p.a}"/><circle cx="56" cy="20" r="2.5" fill="${p.a}"/>`,
    nguyentu: p => `<g fill="none" stroke="${p.a}" stroke-width="5"><ellipse cx="60" cy="60" rx="48" ry="18"/><ellipse cx="60" cy="60" rx="48" ry="18" transform="rotate(60 60 60)"/><ellipse cx="60" cy="60" rx="48" ry="18" transform="rotate(-60 60 60)"/></g><circle cx="60" cy="60" r="10" fill="${p.b}"/><circle cx="108" cy="60" r="6" fill="${p.c}"/><circle cx="36" cy="18" r="6" fill="${p.c}"/><circle cx="36" cy="102" r="6" fill="${p.c}"/>`,
    maytinhbt: p => `<rect x="24" y="10" width="72" height="100" rx="10" fill="${p.a}"/><rect x="32" y="20" width="56" height="22" rx="4" fill="${p.l}"/><text x="82" y="38" font-size="16" font-family="Arial" font-weight="bold" text-anchor="end" fill="${p.d}">123</text>${[0, 1, 2, 3].map(r => [0, 1, 2].map(c => `<rect x="${33 + c * 19}" y="${50 + r * 14}" width="15" height="10" rx="3" fill="${(r === 3 && c === 2) ? p.c : p.l}" opacity="${(r === 3 && c === 2) ? 1 : .85}"/>`).join('')).join('')}`,
    thuoc: p => `<g transform="rotate(-30 60 60)"><rect x="6" y="44" width="108" height="32" rx="4" fill="${p.c}"/>${[...Array(11)].map((_, i) => `<path d="M${14 + i * 9} 44v${i % 2 ? 8 : 14}" stroke="${p.d}" stroke-width="2.5"/>`).join('')}</g><path d="M20 100l30-30M70 100h30" stroke="${p.a}" stroke-width="5" stroke-linecap="round"/><path d="M86 88v24" stroke="${p.a}" stroke-width="5" stroke-linecap="round"/>`,
    amnhac: p => `<path d="M44 26l52-12v62" stroke="${p.d}" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M44 26v62" stroke="${p.d}" stroke-width="6"/><ellipse cx="34" cy="90" rx="14" ry="11" fill="${p.a}"/><ellipse cx="86" cy="78" rx="14" ry="11" fill="${p.b}"/><path d="M44 36l52-12v10l-52 12Z" fill="${p.d}"/><path d="M14 40q6-10 12 0t12 0" stroke="${p.c}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    baimau: p => `<path d="M60 12C30 12 10 34 10 60s20 48 46 48c8 0 10-6 8-12s0-12 8-12h14c18 0 26-12 26-26c0-26-24-46-52-46Z" fill="${p.l}"/><circle cx="34" cy="50" r="9" fill="${p.a}"/><circle cx="52" cy="30" r="9" fill="${p.b}"/><circle cx="78" cy="34" r="9" fill="${p.c}"/><circle cx="90" cy="58" r="8" fill="${p.d}"/><circle cx="34" cy="76" r="8" fill="${p.b}"/>`,
    covietnam: p => `<rect x="18" y="10" width="6" height="104" rx="3" fill="${p.d}"/><path d="M24 16h80l-8 28l8 28H24Z" fill="#DA251D"/>${starPath(62, 44, 15, '#FFDE00')}`,
    bando: p => `<path d="M10 28l30-12l40 12l30-12v76l-30 12l-40-12l-30 12Z" fill="${p.l}"/><path d="M40 16v76M80 28v76" stroke="${p.d}" stroke-width="3" opacity=".25"/><path d="M18 70c14-4 20-20 34-16s18 18 34 10" stroke="${p.b}" stroke-width="4" fill="none" stroke-dasharray="6 6" stroke-linecap="round"/><path d="M84 18a16 16 0 0 1 16 16c0 12-16 28-16 28S68 46 68 34a16 16 0 0 1 16-16Z" fill="${p.a}"/><circle cx="84" cy="34" r="6" fill="${p.l}"/>`,
    robot: p => `<rect x="26" y="30" width="68" height="52" rx="14" fill="${p.a}"/><rect x="36" y="42" width="48" height="26" rx="10" fill="${p.l}"/><circle cx="50" cy="55" r="6" fill="${p.d}"/><circle cx="70" cy="55" r="6" fill="${p.d}"/><path d="M60 30V16" stroke="${p.d}" stroke-width="4"/><circle cx="60" cy="13" r="6" fill="${p.c}"/><rect x="38" y="84" width="44" height="26" rx="8" fill="${p.b}"/><rect x="16" y="46" width="10" height="22" rx="5" fill="${p.d}"/><rect x="94" y="46" width="10" height="22" rx="5" fill="${p.d}"/><circle cx="60" cy="97" r="5" fill="${p.c}"/>`,
    laptrinh: p => `<rect x="10" y="16" width="100" height="84" rx="10" fill="${p.d}"/><rect x="10" y="16" width="100" height="16" rx="8" fill="${p.a}"/><circle cx="22" cy="24" r="3.5" fill="${p.l}"/><circle cx="33" cy="24" r="3.5" fill="${p.l}"/><path d="M40 52l-14 12l14 12M80 52l14 12l-14 12" stroke="${p.c}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 46l-12 40" stroke="${p.b}" stroke-width="6" stroke-linecap="round"/>`,
    khoalenh: p => `<path d="M14 22h22l4 6h8l4-6h54v26H52l-4 6h-8l-4-6H14Z" fill="${p.c}"/><path d="M24 54h22l4 6h8l4-6h44v26H62l-4 6h-8l-4-6H24Z" fill="${p.a}"/><path d="M14 86h22l4 6h8l4-6h48v22H14Z" fill="${p.b}"/><path d="M24 35h22M34 67h30M24 97h30" stroke="${p.l}" stroke-width="5" stroke-linecap="round"/>`,
    baomat: p => `<path d="M60 8l40 14v30c0 28-18 48-40 58C38 100 20 80 20 52V22Z" fill="${p.a}"/><rect x="42" y="52" width="36" height="30" rx="5" fill="${p.l}"/><path d="M48 52v-8a12 12 0 0 1 24 0v8" stroke="${p.l}" stroke-width="6" fill="none"/><circle cx="60" cy="64" r="5" fill="${p.d}"/><path d="M60 66v8" stroke="${p.d}" stroke-width="4" stroke-linecap="round"/>`,
    thu: p => `<rect x="10" y="26" width="100" height="70" rx="8" fill="${p.l}"/><path d="M10 34l50 34l50-34" stroke="${p.a}" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M10 92l36-30M110 92L74 62" stroke="${p.a}" stroke-width="4"/><circle cx="98" cy="28" r="15" fill="${p.c}"/><text x="98" y="34" font-size="17" font-family="Arial" font-weight="bold" text-anchor="middle" fill="${p.l}">@</text>`,
    mayanh: p => `<rect x="10" y="32" width="100" height="70" rx="12" fill="${p.a}"/><path d="M38 32l8-14h28l8 14" fill="${p.a}"/><circle cx="60" cy="66" r="24" fill="${p.l}"/><circle cx="60" cy="66" r="15" fill="${p.d}"/><circle cx="54" cy="60" r="5" fill="${p.l}" opacity=".7"/><rect x="88" y="42" width="12" height="8" rx="2" fill="${p.c}"/>`,
    taiche: p => `${[0, 120, 240].map((r, i) => `<g transform="rotate(${r} 60 62)"><path d="M60 18l20 32h-12l-14 22l-18-10Z" fill="${[p.a, p.b, p.c][i]}"/></g>`).join('')}<circle cx="60" cy="62" r="10" fill="${p.l}"/>`,
    giaothong: p => `<rect x="12" y="50" width="96" height="36" rx="10" fill="${p.a}"/><path d="M28 50l12-22h40l12 22" fill="${p.a}"/><path d="M36 50l8-16h14v16ZM64 50V34h14l8 16Z" fill="${p.l}"/><circle cx="34" cy="88" r="12" fill="${p.d}"/><circle cx="86" cy="88" r="12" fill="${p.d}"/><circle cx="34" cy="88" r="5" fill="${p.l}"/><circle cx="86" cy="88" r="5" fill="${p.l}"/><rect x="98" y="60" width="10" height="8" rx="2" fill="${p.c}"/>`,
    dentinhieu: p => `<rect x="40" y="6" width="40" height="94" rx="12" fill="${p.d}"/><circle cx="60" cy="26" r="11" fill="#EF4444"/><circle cx="60" cy="53" r="11" fill="#FACC15"/><circle cx="60" cy="80" r="11" fill="#22C55E"/><rect x="56" y="100" width="8" height="14" fill="${p.d}"/>`,
    tienxu: p => `<ellipse cx="60" cy="88" rx="40" ry="12" fill="${p.b}"/><rect x="20" y="76" width="80" height="12" fill="${p.b}"/><ellipse cx="60" cy="76" rx="40" ry="12" fill="${p.c}"/><circle cx="64" cy="44" r="30" fill="${p.c}"/><circle cx="64" cy="44" r="22" fill="none" stroke="${p.l}" stroke-width="3"/><text x="64" y="53" font-size="26" font-family="Arial" font-weight="bold" text-anchor="middle" fill="${p.l}">đ</text>`,
    cup: p => `<path d="M34 14h52v30a26 26 0 0 1-52 0Z" fill="${p.c}"/><path d="M34 22H18c0 16 8 24 18 24M86 22h16c0 16-8 24-18 24" stroke="${p.c}" stroke-width="6" fill="none"/><rect x="54" y="68" width="12" height="18" fill="${p.c}"/><rect x="38" y="86" width="44" height="22" rx="4" fill="${p.a}"/>${starPath(60, 38, 10, p.l)}`,
    ngoisao: p => `${starPath(60, 60, 50, p.c)}${starPath(60, 62, 26, p.l, 'opacity=".35"')}<circle cx="50" cy="56" r="3.5" fill="${p.d}"/><circle cx="70" cy="56" r="3.5" fill="${p.d}"/><path d="M53 66q7 6 14 0" stroke="${p.d}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    cauhoi: p => `<path d="M16 22a12 12 0 0 1 12-12h64a12 12 0 0 1 12 12v50a12 12 0 0 1-12 12H52l-22 20V84h-2a12 12 0 0 1-12-12Z" fill="${p.a}"/><path d="M48 38a12 12 0 1 1 16 11c-3 1-4 3-4 7" stroke="${p.l}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="60" cy="68" r="4.5" fill="${p.l}"/>`,
    dauTick: p => `<circle cx="60" cy="60" r="48" fill="${p.a}"/><path d="M36 62l16 16l32-34" stroke="${p.l}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    canhbao: p => `<path d="M60 10L112 102H8Z" fill="${p.c}" stroke="${p.c}" stroke-width="10" stroke-linejoin="round"/><path d="M60 42v30" stroke="${p.d}" stroke-width="10" stroke-linecap="round"/><circle cx="60" cy="88" r="6" fill="${p.d}"/>`,
    xephinh: p => `<path d="M14 14h36v10a8 8 0 1 0 16 0V14h0v36h-10a8 8 0 1 0 0 16h10v0H14Z" fill="${p.a}"/><path d="M66 14h40v36H66V40a8 8 0 1 1 0-16Z" fill="${p.b}"/><path d="M14 66h36v-10a8 8 0 1 1 16 0v10H14v40h36V66" fill="${p.c}"/><path d="M66 66h40v40H66V96a8 8 0 1 1 0-16Z" fill="${p.a}" opacity=".7"/>`,
    tenlua: p => `<path d="M60 8c18 14 26 36 22 64H38C34 44 42 22 60 8Z" fill="${p.l}"/><path d="M60 8c8 6 14 14 18 24H42c4-10 10-18 18-24Z" fill="${p.a}"/><circle cx="60" cy="48" r="10" fill="${p.b}"/><circle cx="60" cy="48" r="5" fill="${p.l}"/><path d="M38 60L22 82h18ZM82 60l16 22H80Z" fill="${p.a}"/><path d="M46 74h28l-6 18h-16Z" fill="${p.c}"/><path d="M52 92q8 22 16 0" fill="${p.c}" opacity=".7"/>`,
    tivi: p => `<rect x="10" y="26" width="100" height="70" rx="10" fill="${p.d}"/><rect x="18" y="34" width="70" height="54" rx="6" fill="${p.b}"/><circle cx="99" cy="46" r="5" fill="${p.c}"/><circle cx="99" cy="62" r="5" fill="${p.l}"/><path d="M46 26L32 10M62 26l16-16" stroke="${p.d}" stroke-width="4" stroke-linecap="round"/><path d="M42 50l18 11l-18 11Z" fill="${p.l}"/><rect x="28" y="96" width="10" height="10" fill="${p.d}"/><rect x="82" y="96" width="10" height="10" fill="${p.d}"/>`,
    radio: p => `<rect x="10" y="40" width="100" height="62" rx="12" fill="${p.a}"/><path d="M24 40L86 14" stroke="${p.d}" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="72" r="18" fill="${p.d}"/><circle cx="40" cy="72" r="8" fill="${p.l}" opacity=".4"/><rect x="66" y="56" width="32" height="14" rx="3" fill="${p.l}"/><path d="M72 56v14M80 56v14" stroke="${p.c}" stroke-width="2"/><circle cx="74" cy="86" r="5" fill="${p.c}"/><circle cx="90" cy="86" r="5" fill="${p.c}"/>`,
    tulanh: p => `<rect x="28" y="8" width="64" height="104" rx="10" fill="${p.l}" stroke="${p.a}" stroke-width="5"/><path d="M28 46h64" stroke="${p.a}" stroke-width="5"/><rect x="36" y="22" width="5" height="16" rx="2.5" fill="${p.d}"/><rect x="36" y="56" width="5" height="22" rx="2.5" fill="${p.d}"/><path d="M70 18l6 10M76 18l-6 10M66 23h14" stroke="${p.b}" stroke-width="3" stroke-linecap="round"/><circle cx="74" cy="90" r="7" fill="${p.c}"/>`,
    dungcu: p => `<g transform="rotate(45 60 60)"><rect x="54" y="30" width="12" height="78" rx="5" fill="${p.d}"/><path d="M38 14h44v22a6 6 0 0 1-6 6H44a6 6 0 0 1-6-6Z" fill="${p.a}"/></g><g transform="rotate(-45 60 60)"><rect x="54" y="40" width="12" height="70" rx="5" fill="${p.b}"/><path d="M48 8a16 16 0 1 0 24 0v16H48Z" fill="${p.c}"/></g>`,
    bongda: p => `<circle cx="60" cy="58" r="44" fill="${p.l}" stroke="${p.d}" stroke-width="4"/><path d="M60 40l16 12l-6 18H50l-6-18Z" fill="${p.d}"/><path d="M60 40V16M76 52l22-8M70 70l14 20M50 70L36 90M44 52l-22-8" stroke="${p.d}" stroke-width="4"/><rect x="16" y="104" width="88" height="6" rx="3" fill="${p.a}"/>`,
    meo: p => `<path d="M26 46L22 12l26 18ZM94 46l4-34l-26 18Z" fill="${p.a}"/><ellipse cx="60" cy="62" rx="40" ry="36" fill="${p.a}"/><ellipse cx="60" cy="74" rx="18" ry="12" fill="${p.l}"/><circle cx="45" cy="56" r="6" fill="${p.d}"/><circle cx="75" cy="56" r="6" fill="${p.d}"/><circle cx="47" cy="54" r="2" fill="${p.l}"/><circle cx="77" cy="54" r="2" fill="${p.l}"/><path d="M56 68h8l-4 5Z" fill="${p.b}"/><path d="M60 73v4M24 70l14 2M24 80l14-2M96 70l-14 2M96 80l-14-2" stroke="${p.d}" stroke-width="2.5" stroke-linecap="round"/>`,
    ca: p => `<path d="M14 60C30 30 74 26 92 60C74 94 30 90 14 60Z" fill="${p.a}"/><path d="M92 60l22-20v40Z" fill="${p.b}"/><circle cx="34" cy="54" r="6" fill="${p.l}"/><circle cx="34" cy="54" r="3" fill="${p.d}"/><path d="M52 42q8 18 0 36M66 42q8 18 0 36" stroke="${p.l}" stroke-width="3" fill="none" opacity=".6"/><circle cx="20" cy="24" r="5" fill="none" stroke="${p.c}" stroke-width="3"/><circle cx="12" cy="12" r="3" fill="none" stroke="${p.c}" stroke-width="2.5"/>`,
    chim: p => `<path d="M24 70c0-24 18-40 40-40c18 0 30 12 30 26c0 26-22 42-46 42c-14 0-24-10-24-28Z" fill="${p.a}"/><path d="M40 64c10-2 28 4 30 18c-14 4-28-2-30-18Z" fill="${p.b}"/><circle cx="76" cy="50" r="5" fill="${p.d}"/><path d="M92 54l16 4l-14 8Z" fill="${p.c}"/><path d="M48 96l-4 14M60 96l0 14" stroke="${p.c}" stroke-width="4" stroke-linecap="round"/>`,
    kinhhienvi: p => `<rect x="44" y="8" width="18" height="44" rx="5" fill="${p.a}" transform="rotate(-25 53 30)"/><path d="M54 56c14 4 22 16 22 30" stroke="${p.d}" stroke-width="8" fill="none"/><rect x="40" y="64" width="40" height="8" rx="3" fill="${p.d}"/><rect x="24" y="96" width="72" height="12" rx="5" fill="${p.b}"/><path d="M76 86v10" stroke="${p.d}" stroke-width="8"/><circle cx="56" cy="68" r="3" fill="${p.c}"/>`,
    dien: p => `<rect x="20" y="30" width="72" height="60" rx="10" fill="${p.a}"/><rect x="92" y="48" width="10" height="24" rx="3" fill="${p.a}"/><rect x="28" y="38" width="20" height="44" rx="4" fill="${p.c}"/><rect x="52" y="38" width="20" height="44" rx="4" fill="${p.c}"/><path d="M62 16L46 56h16l-8 48l28-56H64l10-32Z" fill="${p.b}" stroke="${p.l}" stroke-width="3" stroke-linejoin="round"/>`,
    thumuc: p => `<path d="M10 28a8 8 0 0 1 8-8h28l10 12h46a8 8 0 0 1 8 8v54a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8Z" fill="${p.c}"/><rect x="22" y="38" width="76" height="40" rx="3" fill="${p.l}"/><path d="M10 48h100v46a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8Z" fill="${p.a}"/><path d="M30 66h30" stroke="${p.l}" stroke-width="5" stroke-linecap="round"/>`,
    tronchuyen: p => `<path d="M10 22a10 10 0 0 1 10-10h50a10 10 0 0 1 10 10v30a10 10 0 0 1-10 10H34l-16 14V62a10 10 0 0 1-8-10Z" fill="${p.a}"/><path d="M110 56a10 10 0 0 0-10-10H56a10 10 0 0 0-10 10v26a10 10 0 0 0 10 10h28l16 14V92a10 10 0 0 0 10-10Z" fill="${p.b}"/><circle cx="30" cy="37" r="4" fill="${p.l}"/><circle cx="45" cy="37" r="4" fill="${p.l}"/><circle cx="60" cy="37" r="4" fill="${p.l}"/><path d="M60 68h36M60 78h24" stroke="${p.l}" stroke-width="4" stroke-linecap="round"/>`,
    giaovien: p => `<rect x="8" y="14" width="76" height="52" rx="4" fill="${p.d}"/><rect x="12" y="18" width="68" height="44" rx="2" fill="${p.b}"/><path d="M20 30h30M20 42h44M20 52h20" stroke="${p.l}" stroke-width="3" stroke-linecap="round"/><circle cx="92" cy="54" r="13" fill="${p.k}"/><path d="M80 50c0-14 24-14 24 0c-6-6-18-6-24 0Z" fill="${p.d}"/><path d="M72 110c0-22 9-36 20-36s20 14 20 36Z" fill="${p.a}"/><path d="M80 82L64 60" stroke="${p.k}" stroke-width="6" stroke-linecap="round"/>`,
  };
  function gear(R1, R2, n) {
    let d = '';
    for (let i = 0; i < n * 2; i++) {
      const a0 = i * Math.PI / n, a1 = (i + 1) * Math.PI / n, r = i % 2 ? R2 : R1, m = (a1 - a0) * .18;
      d += (i ? 'L' : 'M') + (Math.cos(a0 + m) * r).toFixed(1) + ' ' + (Math.sin(a0 + m) * r).toFixed(1) + 'L' + (Math.cos(a1 - m) * r).toFixed(1) + ' ' + (Math.sin(a1 - m) * r).toFixed(1);
    }
    return d + 'Z';
  }
  function starPath(cx, cy, r, fill, extra) {
    let d = '';
    for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); }
    return `<path d="${d}Z" fill="${fill}" ${extra || ''}/>`;
  }

  // Từ khoá (viết không dấu) → hình
  const KW = {
    maytinh: 'may tinh|may vi tinh|man hinh|chuot|ban phim|tin hoc|phan cung|phan mem|thiet bi so|cong nghe thong tin|desktop|cpu|thiet bi vao|thiet bi ra',
    laptop: 'laptop|xach tay|hoc truc tuyen',
    dienthoai: 'dien thoai|smartphone|may tinh bang|ung dung|app|tin nhan|goi dien',
    internet: 'internet|mang may tinh|website|trang web|truc tuyen|online|trinh duyet|wifi|ket noi mang|mang xa hoi|thu dien tu',
    traidat: 'trai dat|the gioi|dia cau|moi truong|hanh tinh|dia li|chau luc|quoc gia|toan cau',
    sach: 'sach|doc hieu|van ban|tai lieu|truyen|bai tho|van hoc|tieng viet|ngu van|tap doc|ke chuyen|thu vien|tu dien',
    butchi: 'viet|soan thao|chinh ta|bai tap|luyen tap|luyen viet|tap lam van|ghi chep|phieu hoc tap|lam bai',
    bongden: 'y tuong|sang tao|sang che|phat minh|ghi nho|kien thuc|ket luan|bai hoc|chot|meo|suy nghi|tu duy',
    muctieu: 'muc tieu|yeu cau can dat|nhiem vu|dich|dat duoc|nang luc|pham chat',
    nhom: 'nhom|hop tac|thao luan|ban be|cong dong|xa hoi|moi nguoi|tap the|doan ket|chia nhom|cap doi',
    hocsinh: 'hoc sinh|em|ban nho|thieu nhi|tre em|ca nhan|ban than',
    truonghoc: 'truong|lop hoc|nha truong|hoc duong|ngoi truong',
    giaovien: 'giao vien|thay co|bai giang|trinh chieu|bang lop|hoc tap',
    dongho: 'thoi gian|gio|phut|giay|dong ho|thoi khoa bieu|dung gio|lich trinh',
    lich: 'ngay|thang|lich|ngay le|ke hoach|thoi gian bieu|su kien',
    timkiem: 'tim kiem|kham pha|quan sat|tim hieu|nghien cuu|khao sat|tra cuu|phat hien|dieu tra',
    banhrang: 'cong nghe|ky thuat|ki thuat|may moc|co khi|cai dat|thiet ke|san pham|quy trinh|he thong|van hanh|cau tao',
    bieudo: 'thong ke|so lieu|bieu do|ti le|ty le|du lieu|bang tinh|excel|ket qua|diem so|phan tram|countif|sumif|ham',
    caycon: 'cay|thuc vat|la cay|hat|nay mam|trong cay|rau|hoa|vuon|nong nghiep|sinh truong',
    caylon: 'rung|cay xanh|cay co thu|cay xanh|bong mat|phu xanh',
    mattroi: 'mat troi|anh sang|nang|ban ngay|mua he|nhiet do|am ap|quang hop',
    giotnuoc: 'nuoc|giot|uong nuoc|tuoi|nuoc sach|tiet kiem nuoc|song ho|ao ho',
    muamay: 'mua|may|thoi tiet|khi hau|gio|bao|sam set|lu lut|thien tai',
    nuinon: 'nui|doi|dia hinh|phong canh|cao nguyen|thien nhien|danh lam',
    lua: 'lua|chay|dot|phong chay|chua chay|bep|soi',
    ngoinha: 'nha|gia dinh|ngoi nha|do dung|nha o|trong nha|bep an',
    traitim: 'suc khoe|yeu thuong|tinh cam|cam xuc|than the|co the|tim|quan tam|loi cam on|ve sinh',
    taotrai: 'an uong|thuc an|dinh duong|trai cay|qua|bua an|thuc pham|mon an|rau cu',
    thinghiem: 'thi nghiem|hoa hoc|khoa hoc|chat long|dung dich|hon hop|phan ung',
    nguyentu: 'vat li|nguyen tu|nang luong|phan tu|luc|chuyen dong',
    maytinhbt: 'toan|phep tinh|phep cong|phep tru|phep nhan|phep chia|tinh toan|con so|chu so|so hoc|cong thuc',
    thuoc: 'do dai|hinh hoc|do luong|thuoc ke|hinh vuong|hinh tron|tam giac|chu vi|dien tich|goc',
    amnhac: 'am nhac|bai hat|hat|nhac|giai dieu|nhac cu|am thanh',
    baimau: 'my thuat|mau sac|to mau|hoi hoa|nghe thuat|ve tranh|mau ve|trang tri|dinh dang',
    covietnam: 'viet nam|to quoc|lich su|chien thang|anh hung|bac ho|dan toc|que huong dat nuoc|tu hao',
    bando: 'ban do|dia diem|vi tri|dia phuong|duong di|tham quan|du lich|phuong huong',
    robot: 'robot|tri tue nhan tao|ai|tu dong hoa|may thong minh',
    laptrinh: 'lap trinh|code|python|thuat toan|chuong trinh|lenh|cau truc lap|cau truc re nhanh|bien|bieu thuc|cau truc tuan tu',
    khoalenh: 'scratch|khoi lenh|kich ban|nhan vat|san khau|su kien|events|motion',
    baomat: 'bao mat|mat khau|an toan|bao ve|thong tin ca nhan|rui ro|lua dao|virus|ban quyen|quyen rieng tu|an toan thong tin',
    thu: 'thu|email|gui thu|lien lac|tin nhan|hop thu',
    mayanh: 'anh|chup anh|hinh anh|video|quay phim|tranh anh|buc anh',
    taiche: 'tai che|rac|phan loai rac|rac thai|tai su dung|xanh sach|o nhiem',
    giaothong: 'giao thong|xe|phuong tien|o to|xe dap|xe may|di lai',
    dentinhieu: 'den tin hieu|an toan giao thong|luat giao thong|sang duong|bien bao',
    tienxu: 'tien|kinh te|mua ban|tiet kiem|chi tieu|gia ca|thanh toan|tai chinh',
    cup: 'thi dua|giai thuong|chien thang|thanh tich|khen thuong|vo dich|cuoc thi|tro choi',
    ngoisao: 'noi bat|dac biet|danh gia|xuat sac|tuyet voi|tuyen duong',
    cauhoi: 'cau hoi|vi sao|tai sao|the nao|khoi dong|doan|do vui|hoi dap',
    dauTick: 'dung|dat|hoan thanh|tong ket|cung co|on tap|kiem tra|danh gia',
    canhbao: 'chu y|luu y|nguy hiem|canh bao|khong nen|tranh|cam',
    xephinh: 'ket noi|giai do|van dung|lien he|ghep|xep hinh|mo rong|thu thach',
    tenlua: 'bat dau|phat trien|tuong lai|vu tru|bay|tien bo|mo dau|khoi dong',
    tivi: 'tivi|ti vi|truyen hinh|phim|xem',
    radio: 'may thu thanh|radio|dai|phat thanh|loa',
    tulanh: 'tu lanh|bao quan|ngan da|lam lanh|dong lanh',
    dungcu: 'dung cu|sua chua|lap rap|che tao|lam mo hinh|thu cong|lap dat|bo lap ghep',
    bongda: 'the duc|the thao|van dong|bong|tap luyen|choi',
    meo: 'dong vat|con vat|thu cung|meo|cho|vat nuoi',
    ca: 'ca|bien|dai duong|sinh vat bien|duoi nuoc',
    chim: 'chim|bay luon|to chim',
    kinhhienvi: 'te bao|vi khuan|sinh hoc|kinh hien vi|vi sinh vat',
    dien: 'dien|pin|nang luong dien|mach dien|tiet kiem dien|cong tac|o cam|bong den dien',
    thumuc: 'thu muc|tep|luu tru|file|quan li tep|cay thu muc|o dia|sap xep',
    tronchuyen: 'giao tiep|trinh bay|chia se|noi|bao cao|phat bieu|doi thoai|ung xu',
  };
  const KW_RE = {};
  Object.entries(KW).forEach(([k, v]) => KW_RE[k] = v.split('|'));
  const boDau = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  const FALLBACK = ['bongden', 'sach', 'ngoisao', 'muctieu', 'xephinh', 'tenlua', 'timkiem', 'tronchuyen'];

  // chấm điểm từng hình theo nội dung; tieuDe nặng gấp 3
  function chon(tieuDe, noiDung, daDung) {
    const t = ' ' + boDau(tieuDe) + ' ', b = ' ' + boDau(noiDung) + ' ';
    let best = null, bs = 0;
    for (const k in KW_RE) {
      let s = 0;
      for (const w of KW_RE[k]) {
        const ww = ' ' + w + ' ';
        if (t.includes(ww)) s += 3 * (1 + w.split(' ').length * .3);
        let i = b.indexOf(ww), n = 0; while (i >= 0 && n < 4) { n++; i = b.indexOf(ww, i + 1); }
        s += n * (1 + w.split(' ').length * .3);
      }
      if (daDung && daDung[k]) s *= .55; // tránh lặp hình
      if (s > bs) { bs = s; best = k; }
    }
    return { ten: best, diem: bs };
  }
  function tuDong(tieuDe, noiDung, daDung, idx) {
    const r = chon(tieuDe, noiDung, daDung);
    if (r.ten && r.diem >= 1) return r.ten;
    return FALLBACK[(idx || 0) % FALLBACK.length];
  }
  function palette(theme, shift) {
    const a = theme.icMau || theme.c.a, s = shift || 0, dark = /^#(0|1|2)/.test(theme.c.bg) && !theme.c.card.startsWith('#F');
    return {
      a: a[s % 5], b: a[(s + 1) % 5], c: a[(s + 2) % 5],
      l: '#FFFFFF', d: dark ? '#1E2238' : '#2F2A3A', k: '#F7C9A1',
      s: theme.ic.s, w: theme.ic.w,
    };
  }
  function svg(name, theme, shift, size) {
    const f = I[name] || I.bongden, p = palette(theme, shift);
    const st = p.w ? ` stroke="${p.s}" stroke-width="${p.w}" stroke-linejoin="round"` : '';
    return `<svg viewBox="0 0 120 120" width="${size || 120}" height="${size || 120}" xmlns="http://www.w3.org/2000/svg"${theme.rough ? ' filter="url(#tsRough)"' : ''}><g${st}>${f(p)}</g></svg>`;
  }
  const TEN = {
    maytinh: 'Máy tính', laptop: 'Máy tính xách tay', dienthoai: 'Điện thoại', internet: 'Internet', traidat: 'Trái Đất', sach: 'Sách', butchi: 'Bút chì', bongden: 'Bóng đèn ý tưởng', muctieu: 'Mục tiêu', nhom: 'Nhóm bạn', hocsinh: 'Học sinh', truonghoc: 'Trường học', giaovien: 'Giáo viên', dongho: 'Đồng hồ', lich: 'Lịch', timkiem: 'Kính lúp', banhrang: 'Bánh răng', bieudo: 'Biểu đồ', caycon: 'Cây non', caylon: 'Cây xanh', mattroi: 'Mặt trời', giotnuoc: 'Giọt nước', muamay: 'Mưa', nuinon: 'Núi', lua: 'Lửa', ngoinha: 'Ngôi nhà', traitim: 'Sức khoẻ', taotrai: 'Quả táo', thinghiem: 'Thí nghiệm', nguyentu: 'Nguyên tử', maytinhbt: 'Máy tính bỏ túi', thuoc: 'Thước kẻ', amnhac: 'Âm nhạc', baimau: 'Bảng màu', covietnam: 'Cờ Việt Nam', bando: 'Bản đồ', robot: 'Robot', laptrinh: 'Lập trình', khoalenh: 'Khối lệnh', baomat: 'Bảo mật', thu: 'Thư', mayanh: 'Máy ảnh', taiche: 'Tái chế', giaothong: 'Ô tô', dentinhieu: 'Đèn giao thông', tienxu: 'Tiền', cup: 'Cúp', ngoisao: 'Ngôi sao', cauhoi: 'Câu hỏi', dauTick: 'Dấu tích', canhbao: 'Cảnh báo', xephinh: 'Xếp hình', tenlua: 'Tên lửa', tivi: 'Ti vi', radio: 'Máy thu thanh', tulanh: 'Tủ lạnh', dungcu: 'Dụng cụ', bongda: 'Quả bóng', meo: 'Con mèo', ca: 'Con cá', chim: 'Con chim', kinhhienvi: 'Kính hiển vi', dien: 'Điện', thumuc: 'Thư mục', tronchuyen: 'Trò chuyện',
  };
  window.TS_ICONS = { list: Object.keys(I), TEN, svg, chon, tuDong, boDau };
})();
