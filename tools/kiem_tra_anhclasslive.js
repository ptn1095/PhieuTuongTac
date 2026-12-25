// Thử câu có ảnh và nút phóng to ảnh trong ClassLive (chế độ thử, không gửi gì lên mạng): node tools/kiem_tra_anhclasslive.js [thư-mục-ảnh]
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const GOC = path.resolve(__dirname, '..'), OUT = process.argv[2] || path.join(os.tmpdir(), 'kiem_tra_anhclasslive');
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
  async function thu(ten, khung, f) {
    const ctx = await br.newContext({ viewport: khung, deviceScaleFactor: 2 }), loi = [], hut = [];
    await ctx.route(/^https?:\/\/(?!localhost)/, r => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    const page = await ctx.newPage(); page.setDefaultTimeout(9000);
    page.on('pageerror', e => loi.push(e.message)); page.on('response', r => { if (r.status() === 404 && !/favicon/.test(r.url())) hut.push(r.url()); });
    const chup = t => page.screenshot({ path: path.join(OUT, t + '.png') });
    try { await page.goto(base); await f({ page, chup }); } catch (e) { bao(false, ten + ': ' + e.message.split('\n')[0]); await chup('loi-' + ten.replace(/\W+/g, '-')); }
    bao(!loi.length && !hut.length, `${ten}: trang không báo lỗi ${loi.concat(hut).join(' | ')}`); await ctx.close();
  }
  // mở một phiên từ bộ câu có ảnh, một em vào phòng
  const vao = (page, tuChoi) => page.evaluate(async tuChoi => {
    const { Store, KV } = await import('./js/store.js');
    const d = await (await fetch('bocauhoi/scratch-co-anh.json')).json();
    const qs = d.items.filter(i => i.type === 'quiz').map((i, k) => ({ ...i, id: 'q' + (k + 1), time: 60, img: new URL(i.img, location.href.split('#')[0]).href }));
    const s = await Store.createSession({ title: 'Thử ảnh', items: qs, questions: qs, settings: tuChoi ? { mode: 'self' } : {} });
    const r = await Store.join(s.join_code, 'Bạn Thử', '3A1', null, '');
    KV.setItem('classlive:me', JSON.stringify({ token: r.token, sid: r.session_id, pid: r.participant_id, code: r.code || s.join_code, name: 'Bạn Thử', lop: '3A1', pet: '' }));
    if (tuChoi) await Store.update(s.id, { status: 'live' });
    return s.id;
  }, tuChoi);
  const thuPhong = async (page, chup, ten) => {
    await page.waitForFunction(() => { const i = document.querySelector('.qpanel .qimg'); return i && i.naturalWidth > 0; }); await page.waitForTimeout(700); await chup(ten + '-1-cau');
    const n = await page.$eval('.qpanel .qimg', i => i.getBoundingClientRect().width);
    await page.click('.qpanel .anhlup'); await page.waitForSelector('.xemanh'); await page.waitForTimeout(400); await chup(ten + '-2-phongto');
    const r = await page.$eval('.xacuon img', i => { const b = i.getBoundingClientRect(); return { w: b.width, x: b.left, y: b.top, r: b.right, b: b.bottom, W: innerWidth, H: innerHeight }; });
    bao(r.w > n && (n / r.w < .5 || r.x >= 0 && r.r <= r.W) && r.y >= 0 && r.b <= r.H, `${ten}: bấm nút ở góc, ảnh to ra (${Math.round(n)} → ${Math.round(r.w)}) và nằm gọn trong màn hình`);
    await page.click('.xacuon img'); await page.waitForTimeout(150);
    bao(await page.$eval('.xacuon img', i => i.getBoundingClientRect().width) !== r.w, ten + ': bấm vào ảnh thì đổi cỡ');
    await page.click('[data-dong]'); bao(!await page.$('.xemanh'), ten + ': nút Đóng');
    await page.click('.qpanel .qimg', { position: { x: 20, y: 5 } }); bao(!!await page.$('.xemanh'), ten + ': bấm thẳng vào ảnh cũng phóng to');
    await page.keyboard.press('Escape'); bao(!await page.$('.xemanh') && await page.$$eval('.ans:not([disabled])', a => a.length) === 4, ten + ': đóng xong vẫn trả lời được');
  };
  await Promise.all([
    thu('Tự chơi (điện thoại)', { width: 390, height: 844 }, async ({ page, chup }) => { await vao(page, true); await page.goto(base + '#/hs'); await thuPhong(page, chup, 'dien-thoai'); }),
    thu('Cô chiếu (máy tính)', { width: 1280, height: 720 }, async ({ page, chup }) => {
      const sid = await vao(page, false); await page.goto(base + '#/hs'); await page.waitForSelector('#hs');
      const mo = n => page.evaluate(async ([sid, n]) => {
        const { Store } = await import('./js/store.js'), q = (await Store.loadSession(sid)).questions.find(x => x.qid === 'q' + n);
        await Store.update(sid, { status: 'live', slide: { type: 'quiz', qid: 'q' + n, q: q.body.q, o: q.body.o, img: q.body.img, points: 10, time: 60 } }); await Store.openQuestion(sid, 'q' + n);
      }, [sid, n]);
      await mo(13); await thuPhong(page, chup, 'may-tinh');
      await page.click('.qpanel .anhlup'); await mo(4);
      bao(await page.waitForSelector('.xemanh', { state: 'detached', timeout: 9000 }).then(() => true, () => false), 'may-tinh: cô chuyển câu thì ảnh phóng to tự đóng');
    }),
    thu('Cô tạo bài từ bộ có sẵn', { width: 1366, height: 800 }, async ({ page, chup }) => {
      await page.goto(base + '#/gv'); await page.click('text=Vào chế độ thử'); await page.click('#nb'); await page.click('.zl:has-text("có ảnh")');
      await page.waitForSelector('.sitem'); bao(await page.$$eval('.sitem', a => a.length) === 17, 'Bài mới có trang tiêu đề + 16 câu');
      await page.click('.sitem[data-i="5"]'); await page.waitForSelector('.qslide .anhlup:not([hidden])'); await page.waitForTimeout(500); await chup('co-1-soan');
      bao(await page.evaluate(() => { const a = document.querySelector('.qslide .qim').getBoundingClientRect(), b = document.querySelector('.qslide .anhlup').getBoundingClientRect(); return b.right <= a.right + 2 && b.top >= a.top - 2 && b.left > a.left; }), 'Khung trình chiếu: nút phóng to nằm ở góc ảnh');
      await page.click('.qslide .anhlup'); bao(!!await page.$('.xemanh'), 'Khung trình chiếu: phóng to được'); await page.keyboard.press('Escape');
      await page.goto(base + '#/gv'); await page.click('#nnh'); await page.waitForSelector('#nhm option', { state: 'attached' }); await page.selectOption('#nhm', { index: await page.$$eval('#nhm option', a => a.findIndex(o => /Chuyên đề/.test(o.textContent))) });
      await page.waitForFunction(() => [...document.querySelectorAll('#nhb option')].some(o => /có ảnh/.test(o.textContent))); await page.selectOption('#nhb', 'Scratch – Giao diện, sự kiện và tin nhắn (có ảnh)'); await page.click('#nhall'); await page.click('#nhok');
      await page.waitForSelector('.sitem'); await page.waitForTimeout(400);
      bao(await page.$$eval('.sitem', a => a.filter(x => /🖼️/.test(x.textContent)).length) === 16, 'Chọn từ Ngân hàng câu hỏi: đủ 16 câu, câu nào cũng có ảnh');
    }),
  ]);
  await br.close(); server.close(); console.log(hong ? `✗ ${hong} chỗ chưa đạt` : '✓ Đạt hết'); process.exit(hong ? 1 : 0);
})();
