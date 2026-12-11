// Thử trang Ngân hàng câu hỏi trong trình duyệt ẩn: node tools/kiem_tra_nganhang.js [thư-mục-ảnh-chụp]
// Không gửi gì lên Google: các yêu cầu tới Apps Script được giả lập.
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const GOC = path.resolve(__dirname, '..');
const OUT = process.argv[2] || path.join(require('os').tmpdir(), 'kiem_tra_nganhang');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(GOC, p);
  if (!f.startsWith(GOC) || !fs.existsSync(f)) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/';
  const browser = await chromium.launch();
  let loi = 0;
  const bao = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) loi++; };
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 950 }, acceptDownloads: true });
  const guiDi = [];
  await ctx.route(/script\.google\.com/, async route => {
    const u = new URL(route.request().url()), b = route.request().postData() || '';
    const a = u.searchParams.get('action') || new URLSearchParams(b).get('action');
    guiDi.push({ a, b });
    const json = a === 'nddoc' ? { ok: true, bo: [] } : a === 'ndluu' ? { ok: true, id: 'thu-' + guiDi.length, capnhat: '' } : { ok: true };
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(json) });
  });
  // thư viện đọc PDF: dùng bản trên máy nếu có (PDFJS_DIR = thư mục package của pdfjs-dist), ClassLive chạy chế độ thử
  const PDFJS = process.env.PDFJS_DIR;
  if (PDFJS) await ctx.route(/cdn\.jsdelivr\.net\/npm\/pdfjs-dist@[^/]+\//, route => {
    const f = path.join(PDFJS, new URL(route.request().url()).pathname.replace(/^\/npm\/pdfjs-dist@[^/]+\//, ''));
    fs.existsSync(f) ? route.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(f) }) : route.fulfill({ status: 404 });
  });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, route => route.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await ctx.route(/\/classlive\/cauhinh\.js/, route => route.fulfill({ status: 200, contentType: 'text/javascript', body: "window.CLASSLIVE = { url: '', anonKey: '' };" }));
  await ctx.addInitScript(() => { if (!sessionStorage.getItem('_da')) { localStorage.clear(); localStorage.setItem('coThuyTin_gv', '{"url":"https://script.google.com/macros/s/THU/exec","mk":"x"}'); sessionStorage.setItem('_da', '1'); } });
  const page = await ctx.newPage();
  const loiTrang = [];
  page.on('pageerror', e => loiTrang.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|fonts\.g/.test(m.text())) loiTrang.push(m.text()); });

  console.log('Trang chính');
  await page.goto(base + 'nganhang/');
  await page.waitForSelector('.cau', { timeout: 15000 });
  const dem = await page.textContent('#dem');
  bao(/Có [\d.]+ câu/.test(dem), 'Hiện danh sách câu: ' + dem.trim().split('\n')[0]);
  await page.screenshot({ path: path.join(OUT, '1-trang-chinh.png') });
  await page.click('[data-khoi="3"]'); await page.waitForTimeout(200);
  await page.click('[data-loai="ds"]'); await page.waitForTimeout(200);
  bao(await page.$$eval('.cau .nhan-nho.l', a => a.length > 0 && a.every(x => x.textContent === 'Đúng / Sai')), 'Lọc Khối 3 + Đúng / Sai');
  await page.screenshot({ path: path.join(OUT, '2-loc.png') });
  await page.click('[data-loai="ds"]');
  await page.fill('#tim', 'bàn phím'); await page.waitForTimeout(500);
  bao(await page.$$eval('.cau', a => a.length > 0 && a.every(x => /b[aà]n ph[ií]m/i.test(x.textContent))), 'Tìm theo từ khoá');
  await page.fill('#tim', ''); await page.waitForTimeout(400);

  console.log('Nhập từ tệp');
  for (const [tep, so] of [['mau-ngan-hang-cau-hoi.xlsx', 5], ['mau-ngan-hang-cau-hoi.docx', 9]]) {
    await page.click('#nhap');
    await page.setInputFiles('#tep', path.join(GOC, 'nganhang/mau', tep));
    await page.waitForSelector('#themVao', { timeout: 15000 });
    const t = await page.textContent('#xt');
    const n = +(t.match(/Đọc được (\d+)/) || [])[1];
    bao(n === so && !/cần sửa/.test(t), `${tep}: đọc ${n}/${so} câu, không lỗi`);
    if (tep.endsWith('docx')) {
      bao(/6<\/b> ảnh/.test(await page.innerHTML('#xt')) && await page.$$eval('#xt img.anh-cau', a => a.length === 2) && await page.$$eval('#xt img.anh-lc', a => a.length === 4), 'Word: đọc được ảnh câu hỏi (2) và ảnh lựa chọn (4)');
      await page.screenshot({ path: path.join(OUT, '3-nhap-word.png') });
      await page.evaluate(() => document.querySelector('#xt .mot:nth-child(8)').scrollIntoView());
      await page.screenshot({ path: path.join(OUT, '3b-nhap-word-anh.png') });
    }
    await page.click('#themVao'); await page.waitForTimeout(400);
  }
  // PDF: in mẫu chữ thành PDF rồi nhập
  {
    const p2 = await browser.newPage();
    await p2.setContent(`<pre style="font:16px serif">Môn: Công nghệ | Khối: 5 | Bài: Bài 9. Thử PDF
Câu 1. Tủ lạnh dùng để làm gì?
A. Nấu cơm
B. Bảo quản thực phẩm
C. Giặt quần áo
D. Sấy tóc
Đáp án: B
Câu 2 (Đúng/Sai). Không nên mở cửa tủ lạnh quá lâu.
Đáp án: Đúng</pre>`);
    const pdf = path.join(OUT, 'thu.pdf'); await p2.pdf({ path: pdf }); await p2.close();
    await page.click('#nhap');
    await page.setInputFiles('#tep', pdf);
    const ok = await page.waitForSelector('#themVao', { timeout: 20000 }).then(() => true, () => false);
    const t = await page.textContent('#xt');
    bao(ok && /Đọc được 2/.test(t), 'PDF: ' + (ok ? t.match(/Đọc được \d+ câu/)[0] : t.trim().slice(0, 120)));
    if (ok) await page.click('#themVao'); else await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }
  await page.waitForTimeout(1600);   // lưu lên Sheet sau 1,2 giây
  const luu = guiDi.filter(x => x.a === 'ndluu');
  bao(luu.length > 0 && /Câu|cau/.test(decodeURIComponent(luu[luu.length - 1].b)), 'Câu cô thêm được gửi lên Google Sheet (giả lập)');
  {
    const goi = luu.filter(x => /tro=nganhang-anh/.test(x.b)), chinh = luu.filter(x => /tro=nganhang&/.test(x.b) || /tro=nganhang$/.test(x.b));
    const nd = chinh.length ? JSON.parse(new URLSearchParams(chinh[chinh.length - 1].b).get('nd')) : {};
    bao(goi.length >= 1 && (nd.goi || []).length >= 1 && !/data:image/.test(JSON.stringify(nd.cau || [])), `Ảnh được gửi thành gói riêng (${goi.length} gói), dòng chính chỉ giữ mã ảnh`);
  }

  console.log('Thêm, sửa, đánh dấu');
  await page.click('#boLoc'); await page.waitForTimeout(200);
  await page.click('[data-nguon], #chonNguon').catch(() => {});
  await page.click('[data-mon="Tin học"]'); await page.selectOption('#chonNguon', 'co'); await page.waitForTimeout(300);
  const soCo = await page.$$eval('.cau', a => a.length);
  if (soCo < 7) console.log(await page.$$eval('.cau .hoi', a => a.map(x => '     · ' + x.textContent).join('\n')));
  bao(soCo >= 7, `Lọc "Cô thêm" (Tin học): ${soCo} câu – câu trùng được bỏ`);
  await page.click('.cau [data-sao]'); await page.waitForTimeout(200);
  bao(await page.$eval('.cau [data-sao]', b => b.textContent === '⭐'), 'Đánh dấu ⭐');
  await page.click('#them');
  await page.selectOption('#sLoai', 'ghep');
  await page.fill('#sQ', 'Ghép phím tắt với tác dụng');
  await page.fill('[data-cl="0"]', 'Ctrl + C'); await page.fill('[data-cr="0"]', 'Sao chép');
  await page.fill('[data-cl="1"]', 'Ctrl + V'); await page.fill('[data-cr="1"]', 'Dán');
  await page.click('#sLuu'); await page.waitForTimeout(300);
  bao(await page.$$eval('.cau', a => a.some(x => x.textContent.includes('Ghép phím tắt'))), 'Thêm câu ghép cặp bằng tay');
  {
    const anh = path.join(OUT, 'anh-thu.png');
    const pa = await browser.newPage({ viewport: { width: 200, height: 120 } }); await pa.setContent('<div style="width:200px;height:120px;background:linear-gradient(90deg,red,blue)"></div>'); await pa.screenshot({ path: anh }); await pa.close();
    await page.click('#them');
    await page.fill('#sQ', 'Câu thử có ảnh: màu bên trái là màu gì?');
    await page.click('#chonAnh'); await page.setInputFiles('#sTep', anh); await page.waitForSelector('#sAnh img');
    await page.fill('[data-o="0"]', 'Đỏ'); await page.fill('[data-o="1"]', 'Xanh');
    await page.click('[data-anh="1"]'); await page.setInputFiles('#sTep', anh); await page.waitForSelector('#sThan img');
    await page.click('[data-a="0"]'); await page.click('#sLuu'); await page.waitForTimeout(300);
    bao(await page.$$eval('.cau', a => a.some(x => x.textContent.includes('Câu thử có ảnh') && x.querySelectorAll('img').length === 2)), 'Thêm câu bằng tay có ảnh câu hỏi + ảnh lựa chọn');
    // Word các câu có ảnh: mở bằng LibreOffice (nếu có) để xem ảnh hiện được
    await page.selectOption('#chonNguon', 'co'); await page.waitForTimeout(300);
    await page.click('#chonHet');
    const [dw] = await Promise.all([page.waitForEvent('download'), page.click('#cWord')]);
    const fw = path.join(OUT, 'cau-co-anh.docx'); await dw.saveAs(fw);
    const w = fs.readFileSync(fw, 'latin1');
    bao(dw.suggestedFilename().endsWith('.docx') && w.startsWith('PK') && (w.match(/word\/media\/anh\d+\.(png|jpeg)/g) || []).length >= 8, 'Tải Word (.docx) câu có ảnh: ảnh gói kèm trong tệp');
    try {
      execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', OUT, fw], { stdio: 'pipe', timeout: 90000 });
      const anhPdf = (fs.readFileSync(fw.replace(/\.docx$/, '.pdf'), 'latin1').match(/\/Subtype\s*\/Image/g) || []).length;
      bao(anhPdf >= 4, `Mở tệp Word bằng phần mềm văn phòng: thấy ${anhPdf} ảnh`);
    } catch (e) { console.log('  (bỏ qua thử mở Word: máy không có LibreOffice)'); }
    await page.click('#cBo'); await page.selectOption('#chonNguon', '');
  }

  console.log('Tạo đề kiểm tra');
  await page.selectOption('#chonNguon', ''); await page.click('[data-mon="Tin học"]'); await page.click('[data-khoi="3"]'); await page.waitForTimeout(300);
  await page.click('#taoDe'); await page.waitForTimeout(300);
  await page.click('#boc'); await page.waitForSelector('#tWord', { timeout: 5000 });
  const xem = await page.textContent('.xem-de');
  bao(/Mã đề 101/.test(xem) && /PHẦN I/.test(xem) && /HẾT/.test(xem), 'Xem trước đề có mã đề, các phần');
  await page.screenshot({ path: path.join(OUT, '4-tao-de.png') });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#tWord')]);
  const fw = path.join(OUT, dl.suggestedFilename()); await dl.saveAs(fw);
  const w = fs.readFileSync(fw, 'utf8');
  bao(dl.suggestedFilename().endsWith('.docx') && ['101', '102', '103', '104'].every(m => w.includes('Mã đề ' + m)), 'Tải Word: đủ 4 mã đề (' + dl.suggestedFilename() + ')');
  try { execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', OUT, fw], { stdio: 'pipe', timeout: 90000 }); bao(fs.statSync(fw.replace(/\.docx$/, '.pdf')).size > 5000, 'Mở tệp đề .docx bằng phần mềm văn phòng được'); } catch (e) { console.log('  (bỏ qua thử mở đề Word)'); }
  const [dl2] = await Promise.all([page.waitForEvent('download'), page.click('#tDA')]);
  const fa = path.join(OUT, dl2.suggestedFilename()); await dl2.saveAs(fa);
  bao(/ĐÁP ÁN/.test(fs.readFileSync(fa, 'utf8')), 'Tải Word đáp án');
  await page.keyboard.press('Escape');

  console.log('Đưa câu sang nơi khác');
  await page.click('#chonHet'); await page.waitForTimeout(300);
  bao(await page.isVisible('.thanh-chon'), 'Thanh "Đã chọn" hiện khi chọn câu');
  await page.screenshot({ path: path.join(OUT, '5-da-chon.png') });
  const [dx] = await Promise.all([page.waitForEvent('download'), page.click('#cExcel')]);
  const fx = path.join(OUT, dx.suggestedFilename()); await dx.saveAs(fx);
  bao(fs.statSync(fx).size > 2000, 'Tải Excel các câu đã chọn');
  // phiếu bài tập: config phải qua được bộ kiểm tra của build_phieu.py
  await page.click('#cBo'); await page.waitForTimeout(200);
  await page.selectOption('#chonBai', { index: 3 }); await page.waitForTimeout(200);
  await page.click('#chonHet'); await page.click('#cPhieu'); await page.waitForSelector('#tai');
  const [dc] = await Promise.all([page.waitForEvent('download'), page.click('#tai')]);
  const fc = path.join(OUT, 'config.json'); await dc.saveAs(fc);
  try {
    execFileSync('python3', ['-c', `import json,sys;sys.path.insert(0,'${path.join(GOC, 'tools')}');import build_phieu as b;b.kiem_tra('thu',json.load(open('${fc}')))`], { stdio: 'pipe' });
    bao(true, 'Phiếu bài tập: config.json hợp lệ (' + JSON.parse(fs.readFileSync(fc, 'utf8')).bai.map(b => b.loai).join(', ') + ')');
  } catch (e) { bao(false, 'Phiếu bài tập: ' + String(e.stderr || e.message).trim().split('\n').pop()); }
  bao(/github\.com\/ptn1095\/PhieuTuongTac\/new\/main\?filename=phieu/.test(await page.getAttribute('#gh', 'href')), 'Nút Mở GitHub có link tạo phiếu');
  await page.keyboard.press('Escape');
  // Góc trò chơi
  await page.click('#cTroChoi'); await page.waitForSelector('#tao');
  const [tabTC] = await Promise.all([ctx.waitForEvent('page'), page.click('#tao')]);
  await tabTC.waitForLoadState(); await tabTC.waitForTimeout(1500);
  bao(guiDi.some(x => x.a === 'ndluu' && /tro=nghieng/.test(x.b)), 'Góc trò chơi: tạo bộ Nghiêng đầu');
  await tabTC.screenshot({ path: path.join(OUT, '6-goc-tro-choi.png') }); await tabTC.close();
  // ClassLive (chế độ thử trên một máy)
  await page.click('#cClassLive'); await page.waitForSelector('#mo');
  const [tabCL] = await Promise.all([ctx.waitForEvent('page'), page.click('#mo')]);
  await tabCL.waitForLoadState(); await tabCL.waitForTimeout(2500);
  const dangNhapCL = await tabCL.$('#lf');
  if (dangNhapCL) { await tabCL.click('#lf button').catch(() => {}); await tabCL.waitForTimeout(2500); }
  const hashCL = await tabCL.evaluate(() => location.hash);
  bao(/#\/gv\/bai\//.test(hashCL) && !(await tabCL.evaluate(() => localStorage.getItem('nganhang_classlive'))), 'ClassLive: tạo bài giảng từ câu đã chọn (' + hashCL + ')');
  await tabCL.screenshot({ path: path.join(OUT, '7-classlive.png') }); await tabCL.close();

  console.log('Xoá nhiều câu đã tích');
  await page.click('#cBo').catch(() => {}); await page.selectOption('#chonBai', '').catch(() => {});
  await page.selectOption('#chonNguon', 'co'); await page.waitForTimeout(300);
  const demSo = async () => +((await page.textContent('#dem')).replace(/\./g, '').match(/Có (\d+)/) || [])[1];
  const truoc = await demSo();
  const hop = await page.$$('.cau .o-chon'); await hop[0].check(); await hop[1].check();
  page.once('dialog', d => d.accept());
  await page.click('#cXoa'); await page.waitForTimeout(400);
  const sau = await demSo();
  bao(sau === truoc - 2 && !(await page.isVisible('.thanh-chon')), `Tích 2 câu rồi bấm Xoá: ${truoc} → ${sau} câu`);
  await page.selectOption('#chonNguon', '');

  console.log('Điện thoại');
  const dt = await ctx.newPage(); await dt.setViewportSize({ width: 390, height: 844 });
  await dt.goto(base + 'nganhang/'); await dt.waitForSelector('.cau', { timeout: 15000 });
  bao(await dt.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Không tràn ngang trên điện thoại');
  await dt.screenshot({ path: path.join(OUT, '8-dien-thoai.png') });

  bao(!loiTrang.length, 'Không có lỗi trên trang' + (loiTrang.length ? ': ' + loiTrang.slice(0, 3).join(' | ') : ''));
  await browser.close(); server.close();
  console.log(loi ? `\n✗ ${loi} lỗi` : '\n✓ Tất cả đều ổn'); console.log('Ảnh chụp: ' + OUT);
  process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
