// Thử giấy chứng nhận (mỗi lần làm bài một tên) và phiếu khảo sát sau khi tải: node tools/kiem_tra_chungnhan.js [thư-mục-ảnh]
// Phiếu khảo sát đang tạm tắt nên mặc định thử: tải xong không hỏi gì. Thêm BAT=1 phía trước để thử lúc bật.
// Không gửi gì lên mạng: Google Sheet và Supabase được giả lập.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const GOC = path.resolve(__dirname, '..'), OUT = process.argv[2] || path.join(os.tmpdir(), 'kiem_tra_chungnhan');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(GOC, p); if (!f.startsWith(GOC) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  if (process.env.BAT && p === '/assets/js/khaosat-cn.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end(fs.readFileSync(f, 'utf8').replace('BAT_KHAO_SAT = false', 'BAT_KHAO_SAT = true')); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
const ZID = '11111111-2222-4333-8444-555555555555';
const ZOOM = { theme: 'hocduong', mau: 0, info: { ten: 'Bài zoom thử', mon: 'Tin học 5', cert: true, pass: 50, cau: 1 }, deck: { title: 'Bài zoom thử', slides: [{ type: 'cover', title: 'Bài zoom thử' }, { type: 'quiz', title: 'Câu hỏi', quiz: { q: '1 + 1 = ?', opts: ['1', '2', '3', '4'], ans: 1 } }, { type: 'end', title: 'Hết' }] } };
let hong = 0;
(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/baigiang/', br = await chromium.launch({ env: { ...process.env, LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8' } });   // tên tệp có dấu tiếng Việt
  async function moi(ten, url, khung, f) {
    const ctx = await br.newContext({ viewport: khung, deviceScaleFactor: 2, acceptDownloads: true }), loi = [], S = { sheet: [], phieu: [], hong: false, cham: 0 }, ra = [ten];
    const bao = (ok, t) => { ra.push((ok ? '  ✓ ' : '  ✗ ') + t); if (!ok) hong++; };
    await ctx.route(/^https?:\/\/(?!localhost)/, async r => {
      const u = new URL(r.request().url()), h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
      if (/script\.google/.test(u.host)) { S.sheet.push(u.searchParams.get('ten')); await new Promise(k => setTimeout(k, S.cham)); return r.fulfill({ contentType: 'text/javascript', body: u.searchParams.get('cb') + '({"ok":true})' }).catch(() => {}); }
      if (/ks_gui/.test(u.pathname)) { if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 200, headers: h }); if (S.hong) return r.fulfill({ status: 404, headers: h, body: '{}' }); S.phieu.push(r.request().postDataJSON()); return r.fulfill({ status: 204, headers: h }); }
      if (/ts_decks/.test(u.pathname)) return r.fulfill({ contentType: 'application/json', headers: h, body: JSON.stringify([{ zoom: ZOOM }]) });
      return process.env.PHONG && /fonts\./.test(u.host) ? r.continue() : r.fulfill({ status: 200, contentType: 'text/css', headers: h, body: '' });
    });
    const page = await ctx.newPage(); page.on('pageerror', e => loi.push(e.message)); page.setDefaultTimeout(8000);
    try { await page.goto(base + url); await f(page, S, bao); bao(!loi.length, 'Trang không báo lỗi' + (loi.length ? ': ' + loi.join(' | ') : '')); }
    catch (e) { bao(false, e.message + ' ' + loi.join(' | ')); await page.screenshot({ path: path.join(OUT, 'loi.png') }).catch(() => {}); }
    await ctx.close(); console.log(ra.join('\n'));
  }
  const lamHet = async p => { await p.evaluate(() => { document.getElementById('start').style.display = 'none'; Object.keys(QUIZ).forEach(id => { ans[id] = QUIZ[id].q.a; }); go(PATH.length - 1); openCalc(); }); await p.waitForFunction(() => document.activeElement.id === 'cName'); };
  const layGiay = async (p, ten) => { await lamHet(p); await p.fill('#cName', ten); await p.fill('#cClass', '5a1'); await p.click('#cMake'); await p.click('#kqCert'); await p.waitForSelector('#certImg[src^=data]'); };
  const tai = async p => { const [d] = await Promise.all([p.waitForEvent('download'), p.click('#cSave')]); return d.suggestedFilename(); };
  const BAT = !!process.env.BAT, khongHoi = async (p, S, bao) => { await p.waitForTimeout(900); bao(await p.locator('.kscn').count() === 0 && !S.phieu.length, 'Tải xong: không hỏi khảo sát'); };
  const gui = p => p.click('.kscn-g'), MAY = { width: 1366, height: 768 }, DT = { width: 390, height: 844 };
  await Promise.all([
    moi('ClickLearn: Thất vọng phải nêu lý do', 'clicklearn-tin5/bai4/', MAY, async (p, S, bao) => {
      S.cham = 900; await lamHet(p); await p.fill('#cName', 'Nguyễn Văn An'); await p.fill('#cClass', '5a1'); await p.press('#cName', 'Enter');
      await p.fill('#cName', 'Trần Thị Bình'); await p.press('#cName', 'Enter'); await p.click('#kqCert'); await p.waitForSelector('#certImg[src^=data]');
      bao(S.sheet.join() === 'Nguyễn Văn An' && await p.evaluate(() => daNop.ten) === 'Nguyễn Văn An', 'Đổi tên lúc đang gửi: vẫn chỉ một tên, gửi một lần');
      bao(await p.isHidden('#cForm') && await p.evaluate(() => { openCalc(); return document.getElementById('cForm').style.display; }) === 'none', 'Có giấy rồi thì không mở lại được ô điền tên');
      await p.waitForSelector('#certImg[src^=data]'); bao(await p.locator('.kscn').count() === 0, 'Chưa tải: chưa hỏi khảo sát'); bao(/Nguyễn_Văn_An/.test(await tai(p)), 'Tải được giấy đúng tên');
      if (BAT) {
      await p.waitForSelector('.kscn'); await p.waitForTimeout(400); await p.screenshot({ path: path.join(OUT, 'khao-sat.png') });
      await gui(p); bao(/chọn một khuôn mặt/.test(await p.textContent('.kscn')), 'Chưa chọn mức: chưa gửi được'); await p.click('.kscn [data-v="1"]'); await gui(p); bao(!S.phieu.length && await p.isVisible('.kscn-l'), 'Thất vọng, bỏ trống lý do: chưa gửi được');
      await p.fill('[name=lydo]', 'aaa aaa'); await p.fill('[name=cach]', 'Cho thêm hình ảnh'); await gui(p); bao(!S.phieu.length, 'Lý do gõ qua loa: chưa gửi được'); await p.waitForTimeout(200); await p.screenshot({ path: path.join(OUT, 'khao-sat-that-vong.png') });
      const b = await p.evaluate(() => step); await p.locator('[name=lydo]').fill(''); await p.locator('[name=lydo]').pressSequentially('Câu hỏi khó quá'); bao(await p.inputValue('[name=lydo]') === 'Câu hỏi khó quá' && await p.evaluate(() => step) === b, 'Gõ chữ, dấu cách bình thường, slide phía sau đứng yên');
      await gui(p); await p.waitForSelector('.kscn', { state: 'detached' }); const x = S.phieu[0];
      bao(S.phieu.length === 1 && x.p_muc === 1 && x.p_ten === 'Nguyễn Văn An' && x.p_lop === '5A1' && x.p_bai === 'tin5-bai4' && x.p_ghi_chu === 'Lý do: Câu hỏi khó quá\nCách cải thiện: Cho thêm hình ảnh', 'Gửi đủ tên, lớp, bài, lý do');
      await tai(p); await p.waitForTimeout(600); bao(await p.locator('.kscn').count() === 0, 'Tải lại ảnh: không hỏi lần nữa');
      } else await khongHoi(p, S, bao);
      await p.click('#cClose2'); await p.evaluate(() => reset()); bao(await p.evaluate(() => Object.keys(ans).length === 0 && !daNop), 'Làm lại: phải trả lời lại từ đầu mới có giấy tên khác'); }),
    BAT && moi('Điện thoại: Tuyệt vời, mạng hỏng', 'congnghevui5/bai1/', DT, async (p, S, bao) => {
      S.hong = true; await layGiay(p, 'Lê Minh Châu'); await tai(p); await p.waitForSelector('.kscn'); await p.click('.kscn [data-v="1"]'); await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, 'dien-thoai.png') });
      bao(await p.evaluate(() => document.querySelector('.kscn').scrollWidth <= innerWidth), 'Không tràn ngang'); await p.click('.kscn [data-v="4"]'); bao(await p.isHidden('.kscn-l'), 'Đổi sang Tuyệt vời: không hỏi lý do'); await gui(p); await p.waitForSelector('.kscn', { state: 'detached' });
      const c = () => p.evaluate(() => JSON.parse(localStorage.khaosatCNcho || '[]').length); bao(await c() === 1, 'Chưa gửi được: phiếu giữ trên máy'); S.hong = false; await p.reload(); await p.evaluate(() => KhaoSatCN.guiLai()); bao(await c() === 0 && S.phieu.length === 1 && S.phieu[0].p_muc === 4, 'Mở bài lần sau: tự gửi lại đúng một phiếu'); }),
    moi('Slide zoom cô tự tạo', 'zoomslide/?id=' + ZID, MAY, async (p, S, bao) => {
      await p.click('#nutBD'); await p.waitForTimeout(1500); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1500); await p.keyboard.press('b'); await p.waitForTimeout(300); await p.keyboard.press('ArrowRight'); await p.click('[data-a=cert]');
      await p.locator('[name=ten]').pressSequentially('nguyễn văn an'); await p.locator('[name=lop]').pressSequentially('5a1'); bao(await p.inputValue('[name=ten]') === 'nguyễn văn an', 'Gõ được dấu cách, chữ a b c d trong ô tên'); await p.click('.cert-f button'); await p.waitForSelector('.cert-anh img');
      bao(await p.locator('[data-a=cert]').count() === 0 && await p.isHidden('.cert-f'), 'Có giấy rồi: mất nút Nhận chứng nhận và ô điền tên'); await p.waitForTimeout(400); await p.screenshot({ path: path.join(OUT, 'zoom-da-khoa-ten.png') });
      await p.click('[data-a=xem]'); await p.waitForTimeout(500); await p.keyboard.press('End'); await p.waitForSelector('.pz-kq'); bao(await p.locator('[data-a=cert]').count() === 0 && await p.isVisible('.cert-anh img'), 'Xem lại bài rồi quay ra: vẫn giấy cũ, không đổi được tên');
      const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-tai]')]); bao(/Nguyễn-Văn-An/.test(d.suggestedFilename()), 'Tải đúng tên'); if (!BAT) return khongHoi(p, S, bao); await p.waitForSelector('.kscn'); await p.click('.kscn [data-v="3"]'); await p.locator('[name=gopy]').pressSequentially('Em thích bài'); await gui(p); await p.waitForSelector('.kscn', { state: 'detached' });
      bao(S.phieu[0].p_zoom === ZID && S.phieu[0].p_muc === 3 && S.phieu[0].p_ghi_chu === 'Em thích bài' && S.phieu[0].p_ten_bai === 'Bài zoom thử', 'Phiếu gửi kèm đúng bài'); }),
    // mỗi bộ bài mở thử một bài: khảo sát hiện sau khi tải
    ...['bang-tinh-thcs', 'scratch-nhom-lenh-motion', 'bangtinh/b4-ham', 'clicklearning/motion', 'minecraft3d/player', 'clicklearn-tin6/bai5', 'clicklearn-tin7/bai1', 'clicklearn-tin8/bai1', 'clicklearn-tin9/bai1', 'congnghevui/bai1', 'congnghevui4/bai1', 'clicklearn-da3/bai1', 'clicklearn-tin3/bai1', 'clicklearn-tin4/bai1'].map(b => () =>
      moi(b, b + '/', MAY, async (p, S, bao) => { await layGiay(p, 'Lê Minh Châu'); await tai(p); if (!BAT) { bao(S.sheet.length === 1, 'Giấy tải được, gửi một lần'); return khongHoi(p, S, bao); } await p.waitForSelector('.kscn'); await p.click('.kscn [data-v="4"]'); await gui(p); await p.waitForSelector('.kscn', { state: 'detached' }); const x = S.phieu[0]; bao(x && x.p_bai && x.p_ten_bai && S.sheet.length === 1, 'Tải giấy → khảo sát → gửi: ' + x.p_bo + ' / ' + x.p_ten_bai); }))
      .reduce((n, f, i) => { n[i % 3] = n[i % 3].then(f); return n; }, [Promise.resolve(), Promise.resolve(), Promise.resolve()]),
  ]);
  await br.close(); server.close(); console.log(hong ? `✗ ${hong} chỗ chưa đạt` : '✓ Đạt hết'); process.exit(hong ? 1 : 0);
})();
