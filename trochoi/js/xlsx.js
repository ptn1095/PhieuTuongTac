// Ghi tệp Excel .xlsx nhỏ gọn (không cần thư viện): nhiều trang tính, ô chữ hoặc số, hàng đầu in đậm.
// taoXlsx([{ ten: 'Học sinh', hang: [['Họ tên', 'Điểm'], ['An', 9.5]], rong: [28, 8] }]) → Blob
const enc = new TextEncoder();
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
const x = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
const cot = n => { let s = ''; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };

function zip(tep) {   // [{ten, du: Uint8Array}] → Uint8Array (lưu, không nén)
  const phan = [], muc = []; let vt = 0;
  for (const t of tep) {
    const ten = enc.encode(t.ten), c = crc32(t.du), n = t.du.length;
    const dau = new DataView(new ArrayBuffer(30));
    [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, 0, 2], [12, 0x21, 2], [14, c, 4], [18, n, 4], [22, n, 4], [26, ten.length, 2], [28, 0, 2]]
      .forEach(([o, v, l]) => l === 4 ? dau.setUint32(o, v, true) : dau.setUint16(o, v, true));
    phan.push(new Uint8Array(dau.buffer), ten, t.du);
    const m = new DataView(new ArrayBuffer(46));
    [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, 0, 2], [14, 0x21, 2], [16, c, 4], [20, n, 4], [24, n, 4], [28, ten.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, vt, 4]]
      .forEach(([o, v, l]) => l === 4 ? m.setUint32(o, v, true) : m.setUint16(o, v, true));
    muc.push(new Uint8Array(m.buffer), ten);
    vt += 30 + ten.length + n;
  }
  const coMuc = muc.reduce((a, b) => a + b.length, 0), cuoi = new DataView(new ArrayBuffer(22));
  [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, tep.length, 2], [10, tep.length, 2], [12, coMuc, 4], [16, vt, 4], [20, 0, 2]]
    .forEach(([o, v, l]) => l === 4 ? cuoi.setUint32(o, v, true) : cuoi.setUint16(o, v, true));
  const tat = [...phan, ...muc, new Uint8Array(cuoi.buffer)], ra = new Uint8Array(tat.reduce((a, b) => a + b.length, 0));
  let o = 0; tat.forEach(b => { ra.set(b, o); o += b.length; });
  return ra;
}

export function taoXlsx(trang) {
  const trangXml = t => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">`
    + (t.rong ? '<cols>' + t.rong.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('') + '</cols>' : '')
    + '<sheetData>' + t.hang.map((h, r) => `<row r="${r + 1}">` + h.map((v, c) => {
      const o = cot(c) + (r + 1), s = r === 0 ? ' s="1"' : '';
      if (v === '' || v == null) return '';
      return typeof v === 'number' && isFinite(v) ? `<c r="${o}"${s}><v>${v}</v></c>` : `<c r="${o}" t="inlineStr"${s}><is><t xml:space="preserve">${x(v)}</t></is></c>`;
    }).join('') + '</row>').join('') + '</sheetData></worksheet>';
  const tep = [
    ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${trang.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${trang.map((t, i) => `<sheet name="${x(String(t.ten).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${trang.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${trang.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...trang.map((t, i) => [`xl/worksheets/sheet${i + 1}.xml`, trangXml(t)])
  ].map(([ten, s]) => ({ ten, du: enc.encode(s) }));
  return new Blob([zip(tep)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
export function taiXuong(blob, ten) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ten; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
