// Tạo tệp Word thật (.docx) ngay trên trình duyệt từ đoạn HTML đơn giản của Ngân hàng câu hỏi
// (p, b/i/u, span.dung, span có viền, br, br ngắt trang, table, img dataURL). Mở được bằng Word, WPS, LibreOffice, Google Tài liệu.
const X = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const RONG = 9638;   // bề rộng vùng chữ khổ A4 (lề trái 2,2 cm, phải 1,8 cm), đơn vị 1/20 pt

export function taoDocx(html) {
  const dom = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html').body;
  const media = [], theoSrc = {};
  let soHinh = 0;
  const kieu = n => (n.getAttribute && n.getAttribute('style')) || '';
  const ngatTrang = n => n.tagName === 'BR' && /page-break/.test(kieu(n));

  function anh(n) {
    const src = n.getAttribute('src') || '', m = src.match(/^data:image\/(png|jpe?g|gif);base64,(.+)$/);
    if (!m) return '';
    if (!theoSrc[src]) { const duoi = m[1] === 'jpg' ? 'jpeg' : m[1]; theoSrc[src] = { rid: 'rIdA' + (media.length + 1), ten: `anh${media.length + 1}.${duoi}`, b64: m[2] }; media.push(theoSrc[src]); }
    const a = theoSrc[src], w = +n.getAttribute('width') || 300, h = +n.getAttribute('height') || 200, cx = Math.round(w * 9525), cy = Math.round(h * 9525), id = ++soHinh;
    return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Anh ${id}"/>`
      + `<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">`
      + `<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="${a.ten}"/><pic:cNvPicPr/></pic:nvPicPr>`
      + `<pic:blipFill><a:blip r:embed="${a.rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>`
      + `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>`
      + `</a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  }
  const run = (t, rp) => `<w:r><w:rPr>${rp.b ? '<w:b/>' : ''}${rp.i ? '<w:i/>' : ''}${rp.u ? '<w:u w:val="single"/>' : ''}${rp.bdr ? '<w:bdr w:val="single" w:sz="6" w:space="1" w:color="000000"/>' : ''}</w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
  function rpCua(n, rp) {
    const r = { ...rp }, t = n.tagName;
    if (t === 'B' || t === 'STRONG' || t === 'TH') r.b = 1;
    if (t === 'I' || t === 'EM') r.i = 1;
    if (t === 'U') r.u = 1;
    if (n.classList && n.classList.contains('dung')) { r.b = 1; r.u = 1; }
    if (n.classList && n.classList.contains('phan')) r.b = 1;
    if (/border/.test(kieu(n))) r.bdr = 1;
    return r;
  }
  function trongDong(n, rp, out) {
    if (n.nodeType === 3) { const t = n.nodeValue.replace(/\s+/g, ' '); if (t) out.push(run(t, rp)); return; }
    if (n.nodeType !== 1) return;
    if (n.tagName === 'BR') return out.push(ngatTrang(n) ? '<w:r><w:br w:type="page"/></w:r>' : '<w:r><w:br/></w:r>');
    if (n.tagName === 'IMG') return out.push(anh(n));
    const r = rpCua(n, rp);
    n.childNodes.forEach(c => trongDong(c, r, out));
  }
  function ppCua(n, pp) {
    const p = { ...pp }, k = kieu(n), c = n.classList || { contains: () => false };
    if (c.contains('giua') || /text-align:\s*center/.test(k) || n.tagName === 'TH') p.jc = 'center';
    const ml = k.match(/margin-left:\s*([\d.]+)pt/); if (ml) p.ind = Math.round(ml[1] * 20);
    if (c.contains('phan')) { p.truoc = 200; p.sau = 80; } else if (c.contains('cau')) { p.truoc = 120; p.sau = 40; }
    return p;
  }
  const doan = (runs, pp) => `<w:p><w:pPr><w:spacing w:before="${pp.truoc || 0}" w:after="${pp.sau == null ? 60 : pp.sau}"/>${pp.ind ? `<w:ind w:left="${pp.ind}"/>` : ''}${pp.jc ? `<w:jc w:val="${pp.jc}"/>` : ''}</w:pPr>${runs.join('')}</w:p>`;
  function khoi(node, pp, rp) {
    const out = []; let cur = [];
    const xa = () => { if (cur.length) { out.push(doan(cur, pp)); cur = []; } };
    node.childNodes.forEach(n => {
      if (n.nodeType === 1 && /^(P|H\d|LI)$/.test(n.tagName)) { xa(); const r = []; trongDong(n, rpCua(n, rp), r); out.push(doan(r, ppCua(n, pp))); }
      else if (n.nodeType === 1 && /^(DIV|UL|OL|SECTION)$/.test(n.tagName)) { xa(); out.push(...khoi(n, ppCua(n, pp), rp)); }
      else if (n.nodeType === 1 && n.tagName === 'TABLE') { xa(); out.push(bang(n, pp)); }
      else if (n.nodeType === 1 && ngatTrang(n)) { xa(); out.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>'); }
      else if (n.nodeType === 3 && !cur.length && !n.nodeValue.trim()) { /* khoảng trắng giữa các khối */ }
      else trongDong(n, rp, cur);
    });
    xa();
    return out;
  }
  function bang(t, pp) {
    const vien = t.classList.contains('vien'), hang = [...t.querySelectorAll(':scope > tbody > tr, :scope > tr')];
    const soCot = Math.max(1, ...hang.map(r => r.children.length));
    const wBang = /width:\s*([\d.]+)%/.exec(kieu(t)), pct = wBang ? Math.round(wBang[1] * 50) : 5000;
    const mlB = kieu(t).match(/margin-left:\s*([\d.]+)pt/);
    const tong = Math.round(RONG * pct / 5000);
    const doRong = o => { const k = kieu(o), p = k.match(/width:\s*([\d.]+)%/), d = k.match(/width:\s*([\d.]+)pt/); return p ? Math.round(tong * p[1] / 100) : d ? Math.round(d[1] * 20) : 0; };
    const dau = hang[0] ? [...hang[0].children].map(doRong) : [];
    const daDat = dau.reduce((a, b) => a + b, 0), conLai = dau.filter(x => !x).length;
    const cot = Array.from({ length: soCot }, (_, i) => dau[i] || Math.max(400, Math.round((tong - daDat) / Math.max(1, conLai || soCot))));
    const B = vien ? '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="000000"/>`).join('') + '</w:tblBorders>' : '';
    let x = `<w:tbl><w:tblPr><w:tblW w:w="${cot.reduce((a, b) => a + b, 0)}" w:type="dxa"/>${mlB ? `<w:tblInd w:w="${Math.round(mlB[1] * 20)}" w:type="dxa"/>` : ''}${B}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${cot.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`;
    hang.forEach(r => {
      x += '<w:tr>';
      [...r.children].forEach((o, i) => {
        const nd = khoi(o, { ...ppCua(o, {}), sau: 20 }, rpCua(o, {}));
        if (!nd.length || !/<\/w:p>$/.test(nd[nd.length - 1])) nd.push('<w:p/>');
        x += `<w:tc><w:tcPr><w:tcW w:w="${cot[i] || cot[cot.length - 1]}" w:type="dxa"/></w:tcPr>${nd.join('')}</w:tc>`;
      });
      x += '</w:tr>';
    });
    return x + '</w:tbl>';
  }

  const than = khoi(dom, {}, {}).join('');
  const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
  const document = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${NS}><w:body>${than}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1021" w:right="1021" w:bottom="1021" w:left="1247" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="26"/><w:szCs w:val="26"/><w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="60" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`;
  const types = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="gif" ContentType="image/gif"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`;
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;
  const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${media.map(a => `<Relationship Id="${a.rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${a.ten}"/>`).join('')}</Relationships>`;
  const enc = new TextEncoder(), tuB64 = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
  return nen([
    ['[Content_Types].xml', enc.encode(types)], ['_rels/.rels', enc.encode(rels)], ['word/document.xml', enc.encode(document)],
    ['word/styles.xml', enc.encode(styles)], ['word/_rels/document.xml.rels', enc.encode(docRels)],
    ...media.map(a => ['word/media/' + a.ten, tuB64(a.b64)])
  ]);
}

/* ----- Đóng gói zip (không nén, đủ cho Word) ----- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function nen(tep) {
  const phan = [], tt = [], enc = new TextEncoder(); let vt = 0;
  for (const [ten, du] of tep) {
    const tn = enc.encode(ten), c = crc32(du), h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, 0, true); h.setUint16(12, 0x21, true);
    h.setUint32(14, c, true); h.setUint32(18, du.length, true); h.setUint32(22, du.length, true); h.setUint16(26, tn.length, true); h.setUint16(28, 0, true);
    phan.push(new Uint8Array(h.buffer), tn, du);
    const g = new DataView(new ArrayBuffer(46));
    g.setUint32(0, 0x02014b50, true); g.setUint16(4, 20, true); g.setUint16(6, 20, true); g.setUint16(8, 0x0800, true); g.setUint16(10, 0, true); g.setUint16(12, 0, true); g.setUint16(14, 0x21, true);
    g.setUint32(16, c, true); g.setUint32(20, du.length, true); g.setUint32(24, du.length, true); g.setUint16(28, tn.length, true); g.setUint32(42, vt, true);
    tt.push(new Uint8Array(g.buffer), tn);
    vt += 30 + tn.length + du.length;
  }
  const coTT = tt.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, tep.length, true); e.setUint16(10, tep.length, true); e.setUint32(12, coTT, true); e.setUint32(16, vt, true);
  return new Blob([...phan, ...tt, new Uint8Array(e.buffer)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
