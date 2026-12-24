// Thử phiếu khảo sát cuối giờ của ClassLive (chế độ thử trên một máy, không gửi gì lên mạng): node tools/kiem_tra_phieukhaosat.js [thư-mục-ảnh]
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const GOC = path.resolve(__dirname, '..'), OUT = process.argv[2] || path.join(os.tmpdir(), 'kiem_tra_phieukhaosat');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  if (p === '/classlive/cauhinh.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end('window.CLASSLIVE={url:"",anonKey:""};'); }
  const f = path.join(GOC, p); if (!f.startsWith(GOC) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/classlive/', br = await chromium.launch(); let hong = 0;
  const bao = (ok, t) => { console.log((ok ? '  ✓ ' : '  ✗ ') + t); if (!ok) hong++; };
  // mỗi lần thử: một em đang ở trong phòng thì cô kết thúc phiên
  async function moi(ten, khung, f) {
    console.log(ten);
    const ctx = await br.newContext({ viewport: khung, deviceScaleFactor: 2 }), loi = [];
    await ctx.route(/^https?:\/\/(?!localhost)/, r => process.env.PHONG && /fonts\./.test(r.request().url()) ? r.continue() : r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    const page = await ctx.newPage(); page.on('pageerror', e => loi.push(e.message)); page.setDefaultTimeout(8000);
    try {
      await page.goto(base);
      const sid = await page.evaluate(async () => {
        const { Store, KV } = await import('./js/store.js');
        const s = await Store.createSession({ title: 'Buổi thử', items: [{ id: 'q1', type: 'quiz', q: 'Câu 1', o: ['A', 'B', 'C', 'D'] }], questions: [{ id: 'q1', q: 'Câu 1', o: ['A', 'B', 'C', 'D'], a: 0 }], settings: {} });
        const r = await Store.join(s.join_code, 'Bạn Thử', '3A1', null, '');
        KV.setItem('classlive:me', JSON.stringify({ token: r.token, sid: r.session_id, pid: r.participant_id, code: r.code || s.join_code, name: 'Bạn Thử', lop: '3A1', pet: '' }));
        return s.id;
      });
      await page.goto(base + '#/hs'); await page.waitForSelector('#hs'); await page.waitForTimeout(600);
      await page.evaluate(async id => { await (await import('./js/store.js')).Store.endSession(id); }, sid); await page.waitForSelector('.svy');
      const chon = (q, v) => page.click(`.svq[data-q="${q}"] [data-v="${v}"]`), nop = () => page.click('#svgo');
      const luu = () => page.evaluate(async id => (await (await import('./js/store.js')).Store.loadSession(id)).participants[0], sid);
      await f({ page, chon, nop, luu, chuaNop: async () => await page.isVisible('.svy') && !(await luu()).sv_at, xong: () => page.waitForSelector('.svy', { state: 'detached' }) });
      bao(!loi.length, 'Trang không báo lỗi' + (loi.length ? ': ' + loi.join(' | ') : ''));
    } catch (e) { bao(false, e.message + ' ' + loi.join(' | ')); await page.screenshot({ path: path.join(OUT, 'loi.png') }).catch(() => {}); }
    await ctx.close();
  }
  const MAY = { width: 1280, height: 860 }, DT = { width: 390, height: 844 };
  await Promise.all([
    moi('Vui vẻ + Hứng thú', MAY, async m => { await m.chon('fun', 4); await m.chon('smooth', 3); bao(await m.page.isHidden('#svly'), 'Không hỏi lý do'); await m.nop(); await m.xong(); bao((await m.luu()).sv_note === null, 'Nộp được ngay, góp ý vẫn không bắt buộc'); }),
    moi('Thất vọng câu 1, Bình thường câu 2', DT, async m => {
      const { page } = m; await m.chon('fun', 1); await m.chon('smooth', 2); bao(/câu 1 \(Thất vọng\) và câu 2 \(Bình thường\)/.test(await page.textContent('#svlt')), 'Hiện ô lý do, nêu đúng câu');
      await m.nop(); bao(await m.chuaNop(), 'Bỏ trống: chưa nộp được'); await page.locator('#svly').scrollIntoViewIfNeeded(); await page.waitForTimeout(500); await page.screenshot({ path: path.join(OUT, 'dien-thoai.png') });
      for (const s of ['a', 'aaa aaa aaa', '. . . .', 'a b a b', 'hay hay hay']) { await page.fill('#svr', s); await page.fill('#svi', 'Cho thêm trò chơi'); await m.nop(); bao(await m.chuaNop(), 'Lý do gõ qua loa "' + s + '": chưa nộp được'); }
      await page.fill('#svr', 'Máy em bị lag'); await page.fill('#svi', 'máy em bị lag'); await m.nop(); bao(await m.chuaNop(), 'Chép lại lý do: chưa nộp được');
      await page.fill('#svi', 'Đổi máy khác ạ'); await page.fill('#svn', 'Em cảm ơn cô'); await m.nop(); await m.xong(); const p = await m.luu();
      bao(p.sv_fun === 1 && p.sv_smooth === 2 && p.sv_note === 'Lý do: Máy em bị lag\nCách cải thiện: Đổi máy khác ạ\nGóp ý thêm: Em cảm ơn cô', 'Đủ ý thì nộp được, lưu đủ lý do và cách cải thiện');
      bao(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Điện thoại: không bị tràn ngang'); }),
    moi('Chỉ câu 2 Bình thường, rồi đổi ý', MAY, async m => {
      const { page } = m; await m.chon('fun', 3); await m.chon('smooth', 2); await m.nop(); bao(await m.chuaNop(), 'Một câu Bình thường cũng phải nêu lý do'); await page.waitForTimeout(500); await page.screenshot({ path: path.join(OUT, 'may-tinh.png'), fullPage: true });
      await page.fill('#svr', 'Em lỡ tay bấm'); await m.chon('smooth', 4); bao(await page.isHidden('#svly'), 'Đổi sang Hứng thú: ô lý do ẩn đi'); await m.nop(); await m.xong(); bao((await m.luu()).sv_note === null, 'Nộp được, không lưu lý do đã bỏ'); }),
  ]);
  await br.close(); server.close(); console.log(hong ? `✗ ${hong} chỗ chưa đạt` : '✓ Đạt hết'); process.exit(hong ? 1 : 0);
})();
