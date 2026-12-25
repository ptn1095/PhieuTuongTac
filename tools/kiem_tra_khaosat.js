// Thử trang Khảo sát học sinh trong trình duyệt ẩn: node tools/kiem_tra_khaosat.js [thư-mục-ảnh-chụp]
// Không gửi gì lên mạng: Supabase được giả lập bằng dữ liệu bịa.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const GOC = path.resolve(__dirname, '..'), OUT = process.argv[2] || path.join(os.tmpdir(), 'kiem_tra_khaosat');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(GOC, p); if (!f.startsWith(GOC) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
const LOP = ['3A1', '3A2', '4A1', '10A1'], GY = ['Em thích trò đua xe lắm ạ', 'Máy em bị giật lúc trả lời câu 5', 'Cô cho thêm nhiều trò chơi nữa nhé', '<img src=x onerror=window.__hong=1>'];
const luc = n => new Date(Date.now() - n * 864e5).toISOString();
const sessions = Array.from({ length: 16 }, (_, i) => ({ id: 's' + i, owner: 'co-1', title: 'Buổi ' + (i + 1) + ': Ôn tập', created_at: luc(i * 4) }));
const participants = [];
// s14 nằm trong thùng rác; s15 chưa em nào trả lời → cả hai không được tính
sessions.forEach((s, i) => { for (let k = 0; k < 80; k++) { const tl = i !== 15 && k % 8 !== 7; participants.push({ id: 'p' + String(i * 80 + k).padStart(5, '0'), session_id: s.id, name: 'Học sinh ' + k, lop: k === 0 ? '' : LOP[i % 4], sv_fun: tl ? 1 + (k * 7 + i) % 4 : null, sv_smooth: tl ? 2 + (k + i) % 3 : null, sv_note: tl && k % 20 === 1 ? GY[(i + k) % 4] : null, sv_at: tl ? s.created_at : null }); } });
// chơi lại: "Học sinh 1 2" chưa trả lời, "Học sinh 7 2" cũng vậy → không tính thêm; "Lan 2" không có "Lan" → vẫn là một em
participants.push(...[['a', 'Học sinh 1 2', LOP[0]], ['b', 'Học sinh 7 2', LOP[0]], ['c', 'Lan 2', LOP[0]]].map(([i, name, lop]) => ({ id: 'z' + i, session_id: 's0', name, lop, sv_fun: null, sv_smooth: null, sv_note: null, sv_at: null })));
// buổi 9A6 ngày 25/12/2026 (giờ Việt Nam) đã loại sẵn; 9A6 ngày hôm trước và lớp khác cùng ngày vẫn tính
const THU_LOAI = [['x1', '9A6', '2026-12-25T01:20:00Z'], ['x2', '9A6', '2026-12-24T16:59:00Z'], ['x3', '9A5', '2026-12-25T02:00:00Z']];
const phienLoai = THU_LOAI.map(([id, , t]) => ({ id, owner: 'co-1', title: 'Buổi thử loại ' + id, created_at: t }));
const emLoai = THU_LOAI.flatMap(([id, lop, t]) => Array.from({ length: 6 }, (_, k) => ({ id: 'y' + id + k, session_id: id, name: 'Bạn ' + k, lop: k === 5 ? 'abc' : k ? lop : lop.toLowerCase(), sv_fun: [1, 3, 4][k % 3], sv_smooth: 4, sv_note: k ? null : 'Góp ý ' + id, sv_at: t })));
const ts_decks = [{ id: 'r1', owner: 'co-1', nguon: 'thungrac', created_at: luc(1), updated_at: luc(1), deck: { slides: [], rac: { loai: 'cl-phien', ten: 'x', ids: ['s14'] } } }];
// phiếu sau khi tải chứng nhận ở bài tự học
const khaosat_cn = Array.from({ length: 30 }, (_, i) => ({ id: 'k' + String(i).padStart(3, '0'), owner: 'co-1', bai: 'tin5-bai' + i % 3, ten_bai: 'Bài ' + (i % 3 + 1) + '. Bài thử', bo: 'Tin học 5', ten: 'Em ' + i % 25, lop: i % 2 ? '5A1' : '5A2', muc: [1, 3, 4][i % 3], ghi_chu: i % 3 ? null : 'Lý do: Câu hỏi khó quá\nCách cải thiện: Cho thêm hình ảnh', created_at: luc(i) }));
const SB = `const D=${JSON.stringify({ sessions, participants, ts_decks, khaosat_cn })};if(localStorage.thuLoai){D.sessions=${JSON.stringify(phienLoai)};D.participants=${JSON.stringify(emLoai)};if(localStorage.ch)D.ts_decks.push(JSON.parse(localStorage.ch));}const LUU=x=>{localStorage.ch=JSON.stringify({id:'ch',owner:'co-1',nguon:'cauhinh-thumuc',created_at:'2026',...x});return Promise.resolve({data:null,error:null});};const Z=0,U={id:'co-1',email:'co@thu.vn'};
const lay=(r,c)=>c.split(/->>?/).reduce((v,k)=>v==null?null:v[k]??null,r);
class Q{constructor(t){this.t=t;this.f=[];}select(c){this.c=c;return this;}eq(c,v){this.f.push(r=>lay(r,c)===v);return this;}in(){return this;}not(){return this;}lt(){return this;}gte(){return this;}order(c,o){this.o=c;this.h=o&&o.ascending===false?-1:1;return this;}limit(n){this.n=n;return this;}range(a,b){this.r=[a,b];return this;}
delete(){throw Error('trang này không được xoá');}update(x){if(this.t!=='ts_decks')throw Error('trang này không được ghi');D.ts_decks=D.ts_decks.filter(r=>r.id!=='ch');D.ts_decks.push({id:'ch',owner:'co-1',nguon:'cauhinh-thumuc',created_at:'2026',...x});return{eq:()=>LUU(x)};}insert(x){if(this.t!=='ts_decks')throw Error('trang này không được ghi');D.ts_decks.push({id:'ch',owner:'co-1',created_at:'2026',...x});return LUU(x);}
then(a,b){if(this.t==='khaosat_cn'&&window.__chuaBat)return Promise.resolve({data:null,error:{message:"Could not find the table 'public.khaosat_cn' in the schema cache"}}).then(a,b);let x=(D[this.t]||[]).filter(r=>this.f.every(f=>f(r)));if(this.o)x=x.slice().sort((p,q)=>(p[this.o]<q[this.o]?-1:1)*this.h);x=this.r?x.slice(this.r[0],Math.min(this.r[1]+1,this.r[0]+1000)):x.slice(0,this.n||1000);
x=x.map(r=>Object.fromEntries(this.c.split(',').map(c=>{const m=c.match(/^(?:(\\w+):)?(.+)$/);return[m[1]||m[2].split(/->>?/).pop(),lay(r,m[2])];})));return Promise.resolve({data:x,error:null}).then(a,b);}}
export function createClient(){const s=()=>localStorage.getItem('sb-thu-auth-token')?{user:U,access_token:'t'}:null;return{from:t=>new Q(t),auth:{getSession:async()=>({data:{session:s()}}),signInWithPassword:async()=>{localStorage.setItem('sb-thu-auth-token','1');return{data:{user:U},error:null};}}};}`;
(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/', br = await chromium.launch(); let hong = 0;
  const bao = (ok, t) => { console.log((ok ? '  ✓ ' : '  ✗ ') + t); if (!ok) hong++; };
  const ctx = await br.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2, acceptDownloads: true }), loi = [];
  await ctx.route(/^https?:\/\/(?!localhost)/, r => {
    const u = r.request().url(), h = { 'access-control-allow-origin': '*' };
    if (/supabase-js/.test(u)) return r.fulfill({ contentType: 'text/javascript', headers: h, body: SB });
    if (/sheetjs/.test(u)) return r.fulfill({ contentType: 'text/javascript', headers: h, body: 'const B={};export const utils={book_new:()=>({s:{}}),aoa_to_sheet:a=>({a}),book_append_sheet:(w,s,n)=>{w.s[n]=s.a;}};export const writeFile=(w,f)=>{window.__xl={f,s:w.s};};' });
    return process.env.PHONG && /fonts\./.test(u) ? r.continue() : r.fulfill({ status: 200, contentType: 'text/css', headers: h, body: '' });
  });
  const page = await ctx.newPage(); page.on('pageerror', e => loi.push(e.message)); page.setDefaultTimeout(8000);
  const tt = () => page.textContent('.tomtat');
  try {
    await page.goto(base + 'khaosat/'); await page.waitForSelector('#dn:not([hidden])');
    bao(await page.isHidden('#loc'), 'Chưa đăng nhập: chỉ thấy ô đăng nhập');
    await page.fill('#em', 'co@thu.vn'); await page.fill('#mk', 'x'); await page.click('#fDN button'); await page.waitForSelector('.tomtat');
    const dung = participants.filter(p => !['s14', 's15'].includes(p.session_id) && !['za', 'zb'].includes(p.id)), tl = dung.filter(p => p.sv_at);
    bao((await tt()).includes(`${tl.length}/${dung.length} lượt đã trả lời`) && (await tt()).includes('từ 14 buổi'), 'Đọc đủ dữ liệu hơn 1000 dòng, bỏ phiên ở Thùng rác, phiên chưa khảo sát, lần chơi lại: ' + await tt());
    const tb = Math.round(100 * tl.filter(p => p.sv_fun >= 2).length / tl.length) + '%';
    bao((await page.textContent('.cau .so')).startsWith(tb), 'Tỉ lệ đúng, Bình thường tính vào Vui: ' + tb);
    const ks = await page.textContent('.cau'); bao(ks.includes(tl.filter(p => p.sv_fun === 2 || p.sv_fun === 3).length + ' lượt') && !/Bình thường|phiếu cũ/.test(await page.textContent('#nd')) && ks.includes('Chưa trả lời'), 'Đủ 3 mức và dòng Chưa trả lời');
    bao((await page.$$eval('[data-lop]', b => b.map(x => x.textContent))).join() === '3A1,3A2,4A1,10A1,Chưa ghi lớp', 'Lớp xếp đúng thứ tự, 10A1 đứng sau 4A1');
    bao(!await page.evaluate(() => window.__hong), 'Góp ý có mã lạ chỉ hiện thành chữ');
    await page.waitForTimeout(400); await page.screenshot({ path: path.join(OUT, 'khaosat.png') }); await page.screenshot({ path: path.join(OUT, 'khaosat-ca-trang.png'), fullPage: true });
    await page.locator('#bd svg').hover({ position: { x: 300, y: 80 } }); bao(await page.isVisible('.meo'), 'Rê chuột vào biểu đồ thấy số từng tuần'); await page.locator('.bd').screenshot({ path: path.join(OUT, 'bieu-do.png') });
    await page.click('[data-lop="3A2"]'); const l = tl.filter(p => p.lop === '3A2').length; bao((await tt()).startsWith(l + '/'), 'Bấm lớp 3A2: chỉ còn ' + l + ' lượt');
    const tenO = k => page.$$eval(`[data-muc="${k}"] + .tenhs li`, a => a.map(x => x.textContent.replace(/ \d+ buổi$/, '')).sort());
    const mong = v => [...new Set(tl.filter(p => p.lop === '3A2' && (p.sv_fun === 2 ? 3 : p.sv_fun) === v).map(p => p.name))].sort();
    for (const [v, t] of [[1, 'Thất vọng'], [3, 'Vui'], [4, 'Tuyệt vời']]) { const a = await tenO('sv_fun' + v); bao(a.length && a.join() === mong(v).join(), `Bấm lớp: mức ${t} hiện sẵn đúng tên ${a.length} em`); }
    await page.waitForTimeout(700); await page.screenshot({ path: path.join(OUT, 'ten-theo-muc.png') });
    await page.click('[data-muc="sv_fun3"]'); bao(!(await tenO('sv_fun3')).length && (await tenO('sv_fun1')).length > 0, 'Bấm khuôn mặt: đóng riêng danh sách đó');
    await page.click('[data-muc="sv_funchua"]'); bao((await tenO('sv_funchua')).length > 0, 'Xem được tên em chưa trả lời');
    await page.check('#anTen'); bao(await page.locator('.tenhs').count() === 0 && await page.isDisabled('[data-muc="sv_fun1"]'), 'Ẩn tên: danh sách tên cũng ẩn'); await page.uncheck('#anTen');
    await page.selectOption('#tg', '7'); const h = new Date(); h.setHours(0, 0, 0, 0);
    const s7 = sessions.filter(s => Date.parse(s.created_at) >= h - 6 * 864e5).map(s => s.id), l7 = tl.filter(p => p.lop === '3A2' && s7.includes(p.session_id)).length;
    bao((await tt()).startsWith(l7 + '/'), '7 ngày qua: ' + l7 + ' lượt');
    await page.selectOption('#lop', ''); await page.selectOption('#tg', ''); bao(await page.locator('.tenhs').count() === 0, 'Tất cả các lớp: danh sách tên đóng'); await page.click('[data-muc="sv_fun1"]'); bao(/ (3A|4A|10A)\d/.test(await page.textContent('.tenhs li')), 'Bấm khuôn mặt: hiện tên kèm lớp'); await page.check('#anTen');
    bao(!/Học sinh \d/.test(await page.textContent('#nd')), 'Ẩn tên: không còn tên em nào trên trang');
    await page.click('#xl'); await page.waitForFunction(() => window.__xl); const x = await page.evaluate(() => window.__xl);
    bao(Object.keys(x.s).join() === 'Theo lớp,Theo buổi,Từng em' && x.s['Từng em'].length === dung.length + 1 && x.s['Từng em'].filter(d => d.includes('Chưa trả lời')).length === dung.length - tl.length && !JSON.stringify(x.s).includes('"Học sinh '), 'Excel đủ 3 trang, đang ẩn tên thì Excel cũng không có tên');
    await page.uncheck('#anTen'); await page.check('#chuaVui'); await page.fill('#tim', 'CO CHO them'); await page.waitForTimeout(100);
    const gy = tl.filter(p => p.sv_note === GY[2] && (p.sv_fun === 1 || p.sv_smooth === 1)).length; bao(+(await page.textContent('#gySo')) === gy && gy > 0, 'Tìm góp ý không dấu + chỉ em thất vọng: ' + gy);
    await page.selectOption('#tg', 'tu'); await page.fill('#tu', '2001-01-01'); await page.fill('#den', '2001-01-02'); await page.locator('#den').blur(); bao((await page.textContent('#nd')).includes('Không có kết quả'), 'Khoảng ngày trống: báo rõ');
    // nguồn thứ hai: bài tự học có chứng nhận
    await page.selectOption('#tg', ''); await page.click('[data-ng=bai]'); await page.selectOption('#lop', '');
    bao(/30 phiếu từ 3 bài học/.test(await tt()) && await page.locator('.cau').count() === 1 && !/Chưa trả lời|Báo cáo/.test(await page.textContent('#nd')), 'Bài tự học: ' + await tt());
    bao((await page.textContent('.cau .so')).startsWith('67%'), 'Bài tự học: đúng tỉ lệ vui hoặc tuyệt vời'); await page.click('[data-muc="sv_fun1"]'); bao((await tenO('sv_fun1')).length === 10, 'Bài tự học: thấy tên em chọn Thất vọng');
    bao(await page.locator('.gy').count() === 10 && (await page.textContent('.gy')).includes('Tin học 5 – Bài 1'), 'Bài tự học: thấy lý do kèm tên bài');
    await page.waitForTimeout(300); await page.screenshot({ path: path.join(OUT, 'bai-tu-hoc.png'), fullPage: true });
    await page.evaluate(() => { window.__xl = null; }); await page.click('#xl'); await page.waitForFunction(() => window.__xl); const y = await page.evaluate(() => window.__xl); bao(Object.keys(y.s).join() === 'Theo lớp,Theo bài,Từng em' && y.s['Từng em'].length === 31, 'Bài tự học: Excel đủ 30 phiếu');
    await page.selectOption('#lop', '5A1'); await page.click('[data-ng=cl]'); bao((await tt()).startsWith(tl.length + '/'), 'Quay lại ClassLive: số cũ không đổi');
    await page.addInitScript(() => { window.__chuaBat = 1; }); await page.reload(); await page.waitForSelector('.tomtat'); await page.click('[data-ng=bai]'); bao(/Cần bật chỗ lưu phiếu/.test(await page.textContent('#nd')), 'Máy chủ chưa có bảng: ClassLive vẫn xem được, bài tự học có hướng dẫn');
    await page.setViewportSize({ width: 390, height: 844 }); await page.reload(); await page.waitForSelector('.tomtat'); await page.selectOption('#lop', '3A2'); await page.waitForTimeout(400);
    bao(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Điện thoại: không bị tràn ngang'); await page.screenshot({ path: path.join(OUT, 'khaosat-dien-thoai.png'), fullPage: true });
    await page.setViewportSize({ width: 1280, height: 860 });
    await page.click('a[href="../cothuytools/"]'); await page.waitForSelector('.mctt .mctt-dang'); bao((await page.textContent('.mctt-dang')).includes('Khảo sát học sinh'), 'Có trong menu CoThuyTools');
    // loại / lấy lại một buổi
    await page.evaluate(() => { localStorage.thuLoai = 1; }); await page.goto(base + 'khaosat/'); await page.waitForSelector('#daLoai');
    bao((await tt()).startsWith('12/12') && /Buổi đã loại \(1\)[^]*thử loại x1/.test(await page.textContent('#daLoai')) && !/Góp ý x1/.test(await page.textContent('#nd')) && await page.locator('[data-loai]').count() === 2, 'Buổi 9A6 ngày 25/12 loại sẵn cả buổi, buổi khác vẫn tính');
    await page.evaluate(() => { window.__xl = null; }); await page.click('#xl'); await page.waitForFunction(() => window.__xl); bao(!(await page.evaluate(() => JSON.stringify(window.__xl.s))).includes('thử loại x1'), 'Excel cũng không có buổi đã loại');
    await page.waitForTimeout(400); await page.screenshot({ path: path.join(OUT, 'da-loai.png'), fullPage: true });
    await page.click('[data-laylai=x1]'); await page.waitForSelector('#daLoai', { state: 'detached' }); bao((await tt()).startsWith('18/18'), 'Lấy lại: tính lại đủ 18 phiếu');
    await page.reload(); await page.waitForSelector('.tomtat'); bao((await tt()).startsWith('18/18'), 'Tải lại trang vẫn nhớ buổi đã lấy lại');
    for (const i of ['x1', 'x2', 'x3']) { await page.click(`[data-loai=${i}]`); await page.waitForSelector(`[data-laylai=${i}]`); }
    bao(await page.locator('[data-laylai]').count() === 3 && await page.locator('.tomtat').count() === 1, 'Loại hết: vẫn thấy danh sách để lấy lại');
    await page.setViewportSize({ width: 390, height: 844 }); bao(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Điện thoại: danh sách buổi đã loại không tràn ngang');
    bao(!loi.length, 'Trang không báo lỗi' + (loi.length ? ': ' + loi.join(' | ') : ''));
  } catch (e) { bao(false, e.message + ' ' + loi.join(' | ')); await page.screenshot({ path: path.join(OUT, 'loi.png') }); }
  await br.close(); server.close(); console.log(hong ? `✗ ${hong} chỗ chưa đạt` : '✓ Đạt hết'); process.exit(hong ? 1 : 0);
})();
