// Thử hiệu ứng đúng / sai trên máy học sinh ClassLive, chế độ cô điều khiển (không gửi gì lên mạng): node tools/kiem_tra_dungsai.js [thư-mục-ảnh]
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const GOC = path.resolve(__dirname, '..'), OUT = process.argv[2] || path.join(os.tmpdir(), 'kiem_tra_dungsai');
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
  await Promise.all([['may-tinh', { width: 1280, height: 720 }, 'cao'], ['dien-thoai', { width: 390, height: 844 }, 'dau']].map(async ([ten, viewport, pet]) => {
    const ctx = await br.newContext({ viewport, deviceScaleFactor: 2 }), loi = [];
    await ctx.route(/^https?:\/\/(?!localhost)/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    const page = await ctx.newPage(); page.setDefaultTimeout(9000); page.on('pageerror', e => loi.push(e.message));
    const chup = t => page.screenshot({ path: path.join(OUT, `${ten}-${t}.png`) });
    const co = page.locator('.punch'), sau = ms => page.waitForTimeout(ms);
    try {
      await page.goto(base);
      const sid = await page.evaluate(async pet => {   // 10 câu: đúng 2 câu thì lên cấp 1
        const { Store, KV } = await import('./js/store.js');
        const qs = Array.from({ length: 10 }, (_, i) => ({ type: 'quiz', id: 'q' + (i + 1), q: `Câu ${i + 1}: Thiết bị nào dùng để gõ chữ vào máy tính?`, o: ['Bàn phím', 'Loa', 'Màn hình', 'Máy in'], a: 0, points: 10, time: 60, why: 'Bàn phím có các phím chữ.' }));
        const s = await Store.createSession({ title: 'Thử đúng sai', items: qs, questions: qs, settings: {} });
        const r = await Store.join(s.join_code, 'Bạn Thử', '3A1', null, pet);
        KV.setItem('classlive:me', JSON.stringify({ token: r.token, sid: r.session_id, pid: r.participant_id, code: s.join_code, name: 'Bạn Thử', lop: '3A1', pet }));
        return s.id;
      }, pet);
      await page.goto(base + '#/hs'); await page.waitForSelector('#hs');
      const mo = n => page.evaluate(async ([sid, n]) => {
        const { Store } = await import('./js/store.js'), q = (await Store.loadSession(sid)).questions.find(x => x.qid === 'q' + n);
        await Store.update(sid, { status: 'live', slide: { type: 'quiz', qid: 'q' + n, q: q.body.q, o: q.body.o, points: 10, time: 60 } }); await Store.openQuestion(sid, 'q' + n);
      }, [sid, n]);
      const dong = () => page.evaluate(async sid => { (await import('./js/store.js')).Store.closeQuestion(sid, true, true); }, sid);
      const traLoi = async (n, i) => { await mo(n); await page.waitForFunction(n => (document.querySelector('.qt') || {}).textContent?.startsWith(`Câu ${n}:`), n); if (i != null) { await page.click(`.ans[data-i="${i}"]`); await page.waitForSelector('.state.ok'); } };

      await traLoi(1, 0); await sau(300); bao(!await co.count(), ten + ': gửi xong, cô chưa công bố thì chưa lộ đúng / sai');
      await dong(); await page.waitForSelector('.punch.dung'); await sau(300); await chup('1-dung'); bao(true, ten + ': trả lời đúng → bạn đồng hành nhảy mừng');
      await co.waitFor({ state: 'detached', timeout: 3000 }); await sau(4500); bao(!await co.count(), ten + ': tự tắt, mỗi câu chỉ một lần');
      await page.reload(); await page.waitForSelector('.qpanel'); await sau(800); bao(!await co.count(), ten + ': mở lại trang thì không diễn lại');

      await traLoi(2, 1); await dong(); await page.waitForSelector('.punch.sai'); await sau(900); await chup('2-sai'); bao(true, ten + ': trả lời sai → rất tiếc');
      await traLoi(3); bao(!await co.count(), ten + ': cô sang câu mới thì hiệu ứng tắt ngay');
      await dong(); await page.waitForSelector('.state'); await sau(500); bao(!await co.count(), ten + ': em chưa trả lời thì không có hiệu ứng');

      await traLoi(4, 0); await dong(); await page.waitForSelector('.punch.dung');   // câu đúng thứ 2 → tiến hoá cấp 1
      await page.waitForSelector('.evocel', { timeout: 8000 }); bao(!await co.count(), ten + ': nhảy mừng xong mới tới màn tiến hoá');
      bao(/tiến hoá cấp 1/i.test(await page.textContent('.evocel')), ten + ': màn tiến hoá vẫn như cũ'); await sau(1500); await chup('3-tienhoa');
      await page.waitForSelector('.evocel', { state: 'detached', timeout: 5000 }); await sau(600); bao(!await co.count(), ten + ': sau tiến hoá không diễn lại');
    } catch (e) { bao(false, ten + ': ' + e.message.split('\n')[0]); await chup('loi'); }
    bao(!loi.length, `${ten}: trang không báo lỗi ${loi.join(' | ')}`); await ctx.close();
  }));
  await br.close(); server.close(); console.log(hong ? `✗ ${hong} chỗ chưa đạt` : '✓ Đạt hết'); process.exit(hong ? 1 : 0);
})();
