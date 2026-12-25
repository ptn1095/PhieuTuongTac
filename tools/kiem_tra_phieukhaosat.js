// Thử phiếu khảo sát cuối giờ của ClassLive (chế độ thử trên một máy, không gửi gì lên mạng): node tools/kiem_tra_phieukhaosat.js [thư-mục-ảnh]
// Phiếu đang tạm tắt nên mặc định thử lúc tắt (hiện điểm ngay); thêm BAT=1 phía trước để thử lúc bật.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const GOC = path.resolve(__dirname, '..'), OUT = process.argv[2] || path.join(os.tmpdir(), 'kiem_tra_phieukhaosat');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  if (p === '/classlive/cauhinh.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end('window.CLASSLIVE={url:"",anonKey:""};'); }
  const f = path.join(GOC, p); if (!f.startsWith(GOC) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  if (process.env.BAT && p === '/classlive/js/demks.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end(fs.readFileSync(f, 'utf8').replace('BAT_KHAO_SAT = false', 'BAT_KHAO_SAT = true')); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/classlive/', br = await chromium.launch(); let hong = 0;
  const bao = (ok, t) => { console.log((ok ? '  ✓ ' : '  ✗ ') + t); if (!ok) hong++; };
  // mỗi lần thử: một em đang ở trong phòng thì cô kết thúc phiên
  async function moi(ten, khung, f, tuChoi) {
    console.log(ten);
    const ctx = await br.newContext({ viewport: khung, deviceScaleFactor: 2 }), loi = [];
    await ctx.route(/^https?:\/\/(?!localhost)/, r => process.env.PHONG && /fonts\./.test(r.request().url()) ? r.continue() : r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    const page = await ctx.newPage(); page.on('pageerror', e => loi.push(e.message)); page.setDefaultTimeout(8000);
    try {
      await page.goto(base);
      const sid = await page.evaluate(async tuChoi => {
        const { Store, KV } = await import('./js/store.js');
        const s = await Store.createSession({ title: 'Buổi thử', items: [{ id: 'q1', type: 'quiz', q: 'Câu 1', o: ['A', 'B', 'C', 'D'] }], questions: [{ id: 'q1', q: 'Câu 1', o: ['A', 'B', 'C', 'D'], a: 0 }], settings: tuChoi ? { mode: 'self' } : {} });
        const r = await Store.join(s.join_code, 'Bạn Thử', '3A1', null, '');
        KV.setItem('classlive:me', JSON.stringify({ token: r.token, sid: r.session_id, pid: r.participant_id, code: r.code || s.join_code, name: 'Bạn Thử', lop: '3A1', pet: '' }));
        if (tuChoi) await Store.update(s.id, { status: 'live' });
        return s.id;
      }, tuChoi);
      await page.goto(base + '#/hs'); await page.waitForSelector('#hs'); await page.waitForTimeout(600);
      const ket = () => page.evaluate(async id => { await (await import('./js/store.js')).Store.endSession(id); }, sid);
      if (!tuChoi) await ket();
      else { await page.waitForSelector('.ans:not([disabled])'); await page.click('.ans[data-i="0"]'); await page.click('#nq').catch(() => {}); }
      await page.waitForSelector(process.env.BAT ? '.svy' : '.res .sc, [data-again]', { timeout: 15000 });
      const chon = (q, v) => page.click(`.svq[data-q="${q}"] [data-v="${v}"]`), nop = () => page.click('#svgo');
      const luu = () => page.evaluate(async id => (await (await import('./js/store.js')).Store.loadSession(id)).participants[0], sid);
      await f({ page, sid, ket, chon, nop, luu, chuaNop: async () => await page.isVisible('.svy') && !(await luu()).sv_at, xong: () => page.waitForSelector('.svy', { state: 'detached' }) });
      bao(!loi.length, 'Trang không báo lỗi' + (loi.length ? ': ' + loi.join(' | ') : ''));
    } catch (e) { bao(false, e.message + ' ' + loi.join(' | ')); await page.screenshot({ path: path.join(OUT, 'loi.png') }).catch(() => {}); }
    await ctx.close();
  }
  const MAY = { width: 1280, height: 860 }, DT = { width: 390, height: 844 };
  if (!process.env.BAT) await Promise.all([
    moi('Phiếu tắt: cô kết thúc phiên', DT, async ({ page }) => { bao(/thang 10/.test(await page.textContent('#qp')), 'Hiện điểm ngay'); await page.waitForTimeout(5000); bao(await page.locator('.svy').count() === 0, 'Không hỏi khảo sát'); await page.screenshot({ path: path.join(OUT, 'tat-diem.png') }); }),
    moi('Phiếu tắt: tự chơi', DT, async ({ page, ket }) => { bao(/Đúng 1\/1/.test(await page.textContent('#qp')) && await page.locator('.svy').count() === 0, 'Xong câu cuối thấy số câu đúng ngay, không hỏi khảo sát'); await page.screenshot({ path: path.join(OUT, 'tat-tu-choi.png') }); await ket(); await page.waitForSelector('.res .sc', { timeout: 10000 }); bao(await page.locator('.svy').count() === 0, 'Cô kết thúc phiên: hiện điểm, không hỏi khảo sát'); }, true),
  ]);
  else await Promise.all([
    moi('Vui + Tuyệt vời', MAY, async m => { await m.chon('fun', 4); await m.chon('smooth', 3); bao(await m.page.isHidden('#svly') && await m.page.locator('[data-q=fun] button').count() === 3, 'Có 3 mức, không hỏi lý do'); bao(!/hạng|thang 10/.test(await m.page.textContent('#qp')), 'Chưa làm phiếu: chưa thấy điểm'); await m.nop(); await m.xong(); bao((await m.luu()).sv_note === null, 'Nộp được ngay, góp ý vẫn không bắt buộc'); bao(/thang 10/.test(await m.page.textContent('#qp')), 'Nộp xong mới hiện điểm'); }),
    moi('Thất vọng cả hai câu', DT, async m => {
      const { page } = m; await m.chon('fun', 1); await m.chon('smooth', 1); bao(/câu 1 \(Thất vọng\) và câu 2 \(Thất vọng\)/.test(await page.textContent('#svlt')), 'Hiện ô lý do, nêu đúng câu');
      await m.nop(); bao(await m.chuaNop(), 'Bỏ trống: chưa nộp được'); await page.locator('#svly').scrollIntoViewIfNeeded(); await page.waitForTimeout(500); await page.screenshot({ path: path.join(OUT, 'dien-thoai.png') });
      for (const s of ['a', 'aaa aaa aaa', '. . . .', 'a b a b', 'hay hay hay']) { await page.fill('#svr', s); await page.fill('#svi', 'Cho thêm trò chơi'); await m.nop(); bao(await m.chuaNop(), 'Lý do gõ qua loa "' + s + '": chưa nộp được'); }
      await page.fill('#svr', 'Máy em bị lag'); await page.fill('#svi', 'máy em bị lag'); await m.nop(); bao(await m.chuaNop(), 'Chép lại lý do: chưa nộp được');
      await page.fill('#svi', 'Đổi máy khác ạ'); await page.fill('#svn', 'Em cảm ơn cô'); await m.nop(); await m.xong(); const p = await m.luu();
      bao(p.sv_fun === 1 && p.sv_smooth === 1 && p.sv_note === 'Lý do: Máy em bị lag\nCách cải thiện: Đổi máy khác ạ\nGóp ý thêm: Em cảm ơn cô', 'Đủ ý thì nộp được, lưu đủ lý do và cách cải thiện');
      bao(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Điện thoại: không bị tràn ngang'); }),
    moi('Chỉ câu 2 Thất vọng, rồi đổi ý', MAY, async m => {
      const { page } = m; await m.chon('fun', 3); await m.chon('smooth', 1); await m.nop(); bao(await m.chuaNop(), 'Một câu Thất vọng cũng phải nêu lý do'); await page.waitForTimeout(500); await page.screenshot({ path: path.join(OUT, 'may-tinh.png'), fullPage: true });
      await page.fill('#svr', 'Em lỡ tay bấm'); await m.chon('smooth', 4); bao(await page.isHidden('#svly'), 'Đổi sang Tuyệt vời: ô lý do ẩn đi'); await m.nop(); await m.xong(); bao((await m.luu()).sv_note === null, 'Nộp được, không lưu lý do đã bỏ'); }),
    moi('Tự chơi: làm xong câu cuối', DT, async m => {
      const { page } = m; bao(!/Đúng|chứng nhận/.test(await page.textContent('#qp')), 'Phiếu hiện ngay, chưa thấy số câu đúng'); await page.waitForTimeout(1200); await page.click('text=Tiếp tục', { timeout: 2000 }).catch(() => {}); await page.waitForTimeout(600); await page.screenshot({ path: path.join(OUT, 'tu-choi.png') });
      await m.chon('fun', 1); await page.fill('#svr', 'Em đang viết dở'); await m.ket(); await page.waitForTimeout(5000);
      bao(await page.inputValue('#svr') === 'Em đang viết dở', 'Cô kết thúc phiên lúc em đang viết: chữ vẫn còn'); await m.chon('fun', 4); await m.chon('smooth', 4); await m.nop(); await m.xong(); await page.waitForSelector('.res .sc'); bao((await m.luu()).sv_fun === 4, 'Nộp xong hiện điểm tổng kết'); }, true),
    moi('Tự chơi: chơi lại', MAY, async m => {
      const { page } = m; await m.chon('fun', 3); await m.chon('smooth', 4); await m.nop(); await m.xong(); await page.waitForSelector('[data-again]'); bao(/Đúng 1\/1/.test(await page.textContent('#qp')), 'Nộp xong thấy số câu đúng');
      page.on('dialog', d => d.accept()); await page.click('[data-again]'); await page.waitForSelector('.ans:not([disabled])'); await page.click('.ans[data-i="0"]'); await page.click('#nq').catch(() => {}); await page.waitForSelector('[data-again]', { timeout: 15000 }); bao(await page.isHidden('.svy'), 'Chơi lại không bị hỏi khảo sát lần nữa');
      await m.ket(); await page.waitForSelector('.res .sc', { timeout: 10000 }); await page.goto(base + '#/gv'); await page.click('text=Vào chế độ thử'); await page.waitForTimeout(500); await page.goto(base + '#/gv/baocao/' + m.sid); await page.click('[data-t=ks]'); bao(/1\/1 em đã trả lời/.test(await page.textContent('#tb')), 'Báo cáo không tính lần chơi lại là em chưa trả lời'); await page.screenshot({ path: path.join(OUT, 'bao-cao.png') }); }, true),
  ]);
  await br.close(); server.close(); console.log(hong ? `✗ ${hong} chỗ chưa đạt` : '✓ Đạt hết'); process.exit(hong ? 1 : 0);
})();
