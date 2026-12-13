// Dựng thư viện SlideBox: mỗi bài Tin học 3–9, Công nghệ 3–5 (SGK Kết nối tri thức) thành một bộ slide.
//   node tools/build_slidebox.mjs
// Nội dung lấy từ bài giảng ClickLearn / Công nghệ vui của cô (baigiang/*/_nguon: tên hoạt động + phần Ghi nhớ),
// bài chưa có bài giảng thì lấy ở slidebox/noidung/soantay.mjs.
// Ghi chú (speaker note) ghi tài nguyên có sẵn trên web cô (slide zoom, phiếu, trò chơi, ngân hàng câu hỏi) và cái cô cần tự chuẩn bị.
// Kết quả: slidebox/kho/<nhóm>.json + slidebox/kho/ds.json (không sửa tay).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { SOAN_TAY } from '../slidebox/noidung/soantay.mjs';

const GOC = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const WEB = 'https://ptn1095.github.io/PhieuTuongTac/';
const rd = f => fs.readFileSync(path.join(GOC, f), 'utf8');
const json = f => JSON.parse(rd(f));
const boDau = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const strip = h => String(h || '').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

const NHOM = [
  { id: 'tin3', ten: 'Tin học 3', mon: 'Tin học', khoi: 3, cap: 'th', bg: 'clicklearn-tin3', nh: 'tin-3' },
  { id: 'tin4', ten: 'Tin học 4', mon: 'Tin học', khoi: 4, cap: 'th', bg: 'clicklearn-tin4', nh: 'tin-4' },
  { id: 'tin5', ten: 'Tin học 5', mon: 'Tin học', khoi: 5, cap: 'th', bg: 'clicklearn-tin5', nh: 'tin-5' },
  { id: 'tin6', ten: 'Tin học 6', mon: 'Tin học', khoi: 6, cap: 'thcs', bg: 'clicklearn-tin6', nh: 'tin-6' },
  { id: 'tin7', ten: 'Tin học 7', mon: 'Tin học', khoi: 7, cap: 'thcs', bg: 'clicklearn-tin7', nh: 'tin-7' },
  { id: 'tin8', ten: 'Tin học 8', mon: 'Tin học', khoi: 8, cap: 'thcs', bg: 'clicklearn-tin8', nh: 'tin-8' },
  { id: 'tin9', ten: 'Tin học 9', mon: 'Tin học', khoi: 9, cap: 'thcs', bg: 'clicklearn-tin9', nh: 'tin-9' },
  { id: 'cn3', ten: 'Công nghệ 3', mon: 'Công nghệ', khoi: 3, cap: 'th', bg: 'congnghevui', nh: 'cn-3' },
  { id: 'cn4', ten: 'Công nghệ 4', mon: 'Công nghệ', khoi: 4, cap: 'th', bg: 'congnghevui4', nh: 'cn-4' },
  { id: 'cn5', ten: 'Công nghệ 5', mon: 'Công nghệ', khoi: 5, cap: 'th', bg: 'congnghevui5', nh: 'cn-5' },
  // chuyên đề: không theo SGK, lấy theo bài giảng zoom của cô
  { id: 'scratch', ten: 'Lập trình Scratch', mon: 'Chuyên đề', khoi: 0, cap: 'th', bg: ['clicklearning', 'clicklearn-da3'], nh: 'tin-cd', tenCo: 'Scratch' },
  { id: 'minecraft', ten: 'MakeCode Minecraft', mon: 'Chuyên đề', khoi: 0, cap: 'th', bg: ['minecraft3d'], nh: 'tin-cd', tenCo: 'Minecraft' },
  // PowerPoint gốc của cô (slidebox/goc/*.pptx, danh sách + chữ trích ở slidebox/noidung/goc.json): xem đúng bản gốc qua Office
  { id: 'scratch-tht', ten: 'Scratch – Tin học trẻ', mon: 'Chuyên đề', khoi: 0, cap: 'th', bg: [], nh: 'tin-cd', tenCo: 'Scratch – Tin học trẻ' },
  { id: 'scratch-bvh', ten: 'Scratch – Thiết kế phần mềm (Bùi Việt Hà)', mon: 'Chuyên đề', khoi: 0, cap: 'th', bg: [], nh: 'tin-cd', tenCo: 'Scratch – Bùi Việt Hà' },
  { id: 'khac', ten: 'Chuyên đề khác', mon: 'Chuyên đề', khoi: 0, cap: 'thcs', bg: ['bangtinh'], nh: '', tenCo: 'Chuyên đề khác' },
];
const TEN_TRO = { nghieng: 'Nghiêng đầu chọn đáp án', timtu: 'Tìm từ khoá', ochu: 'Ô chữ bí mật', duoihinh: 'Đuổi hình bắt chữ', latthe: 'Lật thẻ tìm cặp', sapxep: 'Sắp xếp các bước', matthu: 'Giải mật thư', bienmat: 'Hình nào biến mất?' };

// "Bài 12a. …" → '12a'
const maBai = t => { const m = boDau(t).match(/\bbai\s*(\d{1,2})\s*([ab])?\b/); return m ? m[1] + (m[2] || '') : ''; };
const soCua = t => { const m = maBai(t); return m ? parseInt(m) : 0; };
// cùng bài: cùng số; bài có chữ a/b thì phải cùng chữ (thiếu chữ coi như hợp)
const cungBai = (a, b) => { const x = maBai(a), y = maBai(b); if (!x || !y || parseInt(x) !== parseInt(y)) return false; const cx = x.replace(/\d/g, ''), cy = y.replace(/\d/g, ''); return !cx || !cy || cx === cy; };

// ---------- 1. đọc bài giảng ClickLearn / Công nghệ vui ----------
function docBaiGiang(dir) {
  const d = path.join(GOC, 'baigiang', dir, '_nguon'), out = [];
  if (!fs.existsSync(d)) return out;
  const ten = fs.readdirSync(path.join(GOC, 'baigiang', dir)).filter(f => fs.existsSync(path.join(GOC, 'baigiang', dir, f, 'index.html')));
  for (const f of fs.readdirSync(d).filter(f => /\.js$/.test(f) && !/^(build|hinh)\.js$/.test(f))) {
    const src = fs.readFileSync(path.join(d, f), 'utf8');
    const mm = src.match(/const META = (\{[\s\S]*?\});/); if (!mm) continue;
    const M = vm.runInNewContext('(' + mm[1] + ')');
    const i = src.indexOf('const TOPICS = ['); if (i < 0) continue;
    let j = src.indexOf('[', i), dep = 0, k = j, q = null;
    for (; k < src.length; k++) {
      const c = src[k];
      if (q) { if (c === '\\') { k++; continue; } if (c === q) q = null; continue; }
      if (c === '"' || c === "'" || c === '`') { q = c; continue; }
      if (c === '[') dep++; else if (c === ']') { dep--; if (!dep) break; }
    }
    const stub = new Proxy(function () { return ''; }, { get: (t, p) => p === Symbol.toPrimitive ? () => '' : stub, apply: () => '' });
    const sb = new Proxy({ S4Q: (a, b, c, g) => ({ gn: g }), KT: (items, nho) => ({ items, nho }), Array, Math, JSON, String, Object, Number },
      { has: () => true, get: (t, p) => p in t ? t[p] : (p === Symbol.unscopables ? undefined : stub) });
    let T;
    try { T = new Function('sb', 'with(sb){return ' + src.slice(j, k + 1) + '}')(sb); } catch (e) { console.warn('  ! bỏ qua', dir, f, e.message); continue; }
    const tenBai = strip(M.title || M.ten || M.key);
    out.push({
      key: M.key, num: M.num, ten: tenBai, link: `baigiang/${dir}/${ten.includes(M.key) ? M.key + '/' : ''}`,
      muc: T.map((t, n) => {
        const h = t.html || {};
        let nho = h.gn ? h.gn.map(strip).filter(Boolean) : h.items ? h.items.map(strip).filter(Boolean).slice(0, 3) : [];
        if (!nho.length && typeof h === 'string') nho = [...h.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(x => strip(x[1])).filter(Boolean).slice(0, 4);
        if (!nho.length && t.key) nho = String(t.key).split(/<br\s*\/?>/).map(strip).filter(Boolean);
        return { ten: strip(t.name || t.title), nho, chot: h.nho ? strip(h.nho) : '', hd: n + 1, quiz: (t.quiz || []).slice(0, 2).map(z => ({ q: strip(z.q), d: strip(z.o[z.a]), o: z.o.map(strip), a: z.a })) };
      }).filter(m => m.ten && m.nho.length),
    });
  }
  return out.sort((a, b) => a.num - b.num || a.key.localeCompare(b.key, 'vi', { numeric: true }));
}

// ---------- 2. tài nguyên có sẵn ----------
const PHIEU = json('phieu.json');
const TRO = {};
for (const f of fs.readdirSync(path.join(GOC, 'trochoi/kho')).filter(f => f.endsWith('.json') && f !== 'muc.json')) TRO[f.replace('.json', '')] = json('trochoi/kho/' + f);
const NH = {};
for (const n of NHOM) { try { NH[n.id] = json(`nganhang/kho/${n.nh}.json`); } catch (e) { NH[n.id] = []; } }

function taiNguyen(n, ten) {
  const phieu = PHIEU.filter(p => { const k = boDau(p.mon); return k.includes(boDau(n.mon)) && k.includes(String(n.khoi)) && !k.includes('scratch') && cungBai(p.ten, ten); })
    .map(p => ({ ten: p.ten, link: WEB + p.link }));
  const tro = [];
  for (const [id, ds] of Object.entries(TRO)) for (const b of ds) if ((b.nhom || []).includes(n.id) && cungBai(b.ten, ten)) tro.push({ tro: TEN_TRO[id] || id, ten: b.ten, link: `${WEB}trochoi/#/tro/${id}/${b.id}` });
  const cau = NH[n.id].filter(c => cungBai(c.bai || '', ten)).length;
  return { phieu, tro, cau };
}

// ---------- 3. dựng bộ slide ----------
const NGAY = 'Thứ ………… ngày ……… tháng ……… năm 20………';
const KET = {
  th: { title: 'Trước khi ra về', cards: [['🖥️ Tắt máy', 'Tắt máy tính đúng cách'], ['🪑 Đẩy ghế', 'Đẩy ghế vào gầm bàn ngay ngắn'], ['🚶 Xếp hàng', 'Xếp hàng trật tự'], ['🙋 Chào cô', 'Chào cô rồi ra về']] },
  thcs: { title: 'Kết thúc giờ học', cards: [['🖥️ Tắt máy', 'Tắt máy tính đúng quy trình'], ['🎧 Cất máy', 'Cất chuột, tai nghe, thiết bị đúng nơi quy định'], ['📖 Đọc lại bài cũ', 'Về nhà đọc lại bài vừa học']] },
};
const dong = a => a.filter(Boolean).join('\n');

function boSlide(n, bai, nguon) {
  const tn = taiNguyen(n, bai.ten);
  const coSan = [], chuaCo = [];
  if (nguon === 'bg') coSan.push(`Slide zoom ${n.mon === 'Công nghệ' ? 'Công nghệ vui' : 'ClickLearn'} ${n.ten} – ${bai.ten}: ${WEB}${bai.link} (mỗi mục là 1 hoạt động, có câu đố + giấy chứng nhận)`);
  else chuaCo.push(`Chưa có slide zoom cho bài này → cô có thể dùng 🪐 Prezi ngay trong SlideBox hoặc tạo slide zoom ở "Tạo slide từ giáo án".`);
  tn.phieu.forEach(p => coSan.push(`Phiếu tương tác "${p.ten}": ${p.link}`));
  if (!tn.phieu.length) chuaCo.push('Chưa có phiếu tương tác → gửi Claude file Word phiếu bài tập để tạo.');
  tn.tro.slice(0, 4).forEach(t => coSan.push(`Góc trò chơi – ${t.tro} (${t.ten}): ${t.link}`));
  if (!tn.tro.length) chuaCo.push('Chưa có bộ trò chơi riêng → Góc trò chơi › 📚 Lấy từ Ngân hàng câu hỏi.');
  if (tn.cau) coSan.push(`Ngân hàng câu hỏi: ${tn.cau} câu của bài (lọc ${n.ten} › ${bai.ten}) → đưa sang ClassLive để kiểm tra nhanh.`);
  else chuaCo.push('Ngân hàng câu hỏi chưa có câu của bài này.');
  if (bai.can) chuaCo.push('Cô tự chuẩn bị: ' + bai.can);
  const ghiBia = dong(['TÀI NGUYÊN CHO BÀI NÀY', '✅ Có sẵn trên web cô:', ...coSan.map(x => '• ' + x), ...(chuaCo.length ? ['⚠️ Chưa có sẵn / cô tự chuẩn bị:', ...chuaCo.map(x => '• ' + x)] : ['⚠️ Chưa có sẵn: (bài này đã đủ tài nguyên)'])]);

  const slides = [{ type: 'cover', ngay: NGAY, kicker: n.ten, title: bai.ten, icon: { scratch: 'meo', minecraft: 'xephinh', khac: 'bieudo' }[n.id] || (n.mon === 'Tin học' ? 'maytinh' : 'banhrang'), note: ghiBia, ghiChuDong: 1 }];
  slides.push({ type: 'agenda', title: 'Nội dung chính', items: bai.muc.map(m => m.ten), note: dong(['Giới thiệu nhanh các mục của bài.', tn.tro[0] ? `Khởi động gợi ý (có sẵn): ${tn.tro[0].tro} – ${tn.tro[0].link}` : 'Khởi động gợi ý: Góc trò chơi › Cô bảo / Màu hay chữ? (dùng cho mọi bài, có sẵn).']), ghiChuDong: 1 });
  bai.muc.forEach((m, i) => {
    const nt = [];
    if (nguon === 'bg') nt.push(`✅ Có sẵn: hoạt động ${m.hd} "${m.ten}" trong slide zoom – ${WEB}${bai.link}`);
    m.quiz && m.quiz.forEach(z => nt.push(`❓ Hỏi nhanh: ${z.q} → ${z.d}`));
    if (m.chot && !m.nho.includes(m.chot)) nt.push('📌 Chốt: ' + m.chot);
    if (nguon !== 'bg') nt.push('⚠️ Chưa có hoạt động zoom có sẵn cho mục này' + (bai.can ? ' – cô dùng: ' + bai.can : '.'));
    slides.push({ cau: (m.quiz || []).filter(z => z.o && z.o.length > 1).map(z => ({ q: z.q, o: z.o, a: z.a })), type: 'bullets', title: `${i + 1}. ${m.ten}`, lead: m.chot && !m.nho.includes(m.chot) ? '📌 ' + m.chot : '', items: m.nho.map(t => ({ t, d: 0 })), note: dong(nt), ghiChuDong: 1 });
  });
  const k = KET[n.cap];
  slides.push({ type: 'cards', title: k.title, cards: k.cards.map(([t, s]) => ({ t, s, icon: '' })), note: dong([tn.phieu[0] ? `Bài tập về nhà (có sẵn): phiếu "${tn.phieu[0].ten}" – ${tn.phieu[0].link}` : 'Bài tập về nhà: chưa có phiếu tương tác cho bài này.', n.cap === 'th' ? 'Nhắc học sinh: tắt máy, đẩy ghế, xếp hàng, chào cô.' : 'Nhắc học sinh: tắt máy, cất máy đúng nơi quy định, về đọc lại bài cũ.']), ghiChuDong: 1 });
  return {
    id: n.id + '-' + (maBai(bai.ten) || bai.key), nhom: n.id, mon: n.ten, so: soCua(bai.ten), ma: maBai(bai.ten), title: bai.ten, nguon,
    cauNH: NH[n.id].filter(c => cungBai(c.bai || '', bai.ten) && c.loai === 'tn' && Array.isArray(c.o) && c.o.length > 1 && c.a >= 0 && c.a < 4).slice(0, 8).map(c => ({ q: c.q, o: c.o.slice(0, 4), a: c.a })),
    co: { zoom: nguon === 'bg' ? WEB + bai.link : '', phieu: tn.phieu.length, tro: tn.tro.length, cau: tn.cau },
    slides,
  };
}

// ---------- PowerPoint gốc của cô ----------
const GOCPP = fs.existsSync(path.join(GOC, 'slidebox/noidung/goc.json')) ? json('slidebox/noidung/goc.json') : [];
function boGoc(n, g) {
  const url = WEB + 'slidebox/goc/' + g.file, ds = g.slides.slice(1).filter(x => x.title || x.items.length);
  const note = dong(['TÀI NGUYÊN CHO BÀI NÀY', '📊 Bài PowerPoint của cô: ' + g.mota, '• File gốc: ' + url, '• Bấm 📊 Xem đúng bản gốc để chiếu nguyên hình, chữ, hiệu ứng.']);
  const slides = [{ type: 'cover', ngay: NGAY, kicker: n.ten, title: g.title, icon: 'meo', note, ghiChuDong: 1 }];
  if (ds.length > 1) slides.push({ type: 'agenda', title: 'Nội dung chính', items: [...new Set(ds.map(x => x.title).filter(Boolean))].slice(0, 8), note: 'Giới thiệu nhanh các mục của bài.', ghiChuDong: 1 });
  ds.forEach(x => slides.push({ type: 'bullets', title: x.title || g.title, lead: '', items: x.items.map(t => ({ t, d: 0 })), note: '', ghiChuDong: 1 }));
  return { id: n.id + '-pp-' + g.file.replace(/\.pptx$/i, ''), nhom: n.id, mon: n.ten, so: 0, ma: '', title: g.title, nguon: 'pptx', cauNH: [], co: { zoom: '', phieu: 0, tro: 0, cau: 0 }, gocFile: { url, ten: g.file }, slides };
}

const outDir = path.join(GOC, 'slidebox/kho');
fs.mkdirSync(outDir, { recursive: true });
const ds = [], bam = crypto.createHash('md5');
for (const n of NHOM) {
  const bg = [].concat(n.bg).flatMap(docBaiGiang);
  const decks = bg.map(b => boSlide(n, b, 'bg'));
  for (const b of SOAN_TAY[n.id] || []) {
    if (decks.some(d => d.ma && d.ma === maBai(b.ten))) continue;
    decks.push(boSlide(n, Object.assign({ key: 'bai' + maBai(b.ten) }, b), 'tay'));
  }
  for (const g of GOCPP.filter(g => g.nhom === n.id)) decks.push(boGoc(n, g));
  if (n.khoi) decks.sort((a, b) => a.so - b.so || a.ma.localeCompare(b.ma));
  const txt = JSON.stringify(decks); bam.update(txt);
  fs.writeFileSync(path.join(outDir, n.id + '.json'), txt);
  ds.push({ id: n.id, ten: n.ten, tenCo: n.tenCo || '', mon: n.mon, khoi: n.khoi, cap: n.cap, bai: decks.map(d => ({ id: d.id, title: d.title, so: d.slides.length, muc: d.slides.length - 3, co: d.co, nguon: d.nguon, ...(d.gocFile ? { pp: 1 } : {}) })) });
  console.log(`${n.ten}: ${decks.length} bài (${decks.filter(d => d.nguon === 'tay').length} soạn tay)`);
}
fs.writeFileSync(path.join(outDir, 'ds.json'), JSON.stringify({ _ghi: 'Tự sinh bởi tools/build_slidebox.mjs – không sửa tay', phienBan: bam.digest('hex').slice(0, 10), nhom: ds }, null, 1));
console.log('Tổng:', ds.reduce((t, n) => t + n.bai.length, 0), 'bài');
