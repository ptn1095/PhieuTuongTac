// Thử Thùng rác chung ở mọi chức năng trong trình duyệt ẩn: node tools/kiem_tra_thungrac.js [thư-mục-ảnh-chụp] [lọc-tên]
// Không gửi gì lên mạng: Supabase và Google Sheet được giả lập (dữ liệu nằm trong localStorage của trình duyệt ẩn).
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const GOC = path.resolve(__dirname, '..'), OUT = process.argv[2] || path.join(require('os').tmpdir(), 'kiem_tra_thungrac'), LOC = process.argv[3] || '';
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(GOC, p); if (!f.startsWith(GOC) || !fs.existsSync(f)) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});

// Supabase giả: đủ các lệnh trang đang dùng
const SB = `
const doc=()=>JSON.parse(localStorage.getItem('__sb')||'{}'),ghi=d=>localStorage.setItem('__sb',JSON.stringify(d));
const uuid=()=>crypto.randomUUID(),U={id:'co-1',email:'co@thu.vn'},KHOA={sp_hop:'owner',sp_xem:'token'};
const lay=(r,c)=>{const p=c.split(/->>?/);let v=r[p[0]];for(const k of p.slice(1))v=v==null?undefined:v[k];return v===undefined?null:v;};
class Q{constructor(t){this.t=t;this.f=[];this.o=[];this.op='select';this.c='*';}
 select(c){this.c=c||'*';this.tra=1;return this;}insert(r){this.op='insert';this.r=[].concat(r);return this;}upsert(r){this.op='upsert';this.r=[].concat(r);return this;}
 update(g){this.op='update';this.g=g;return this;}delete(){this.op='delete';return this;}
 eq(c,v){this.f.push(r=>lay(r,c)===v);return this;}neq(c,v){this.f.push(r=>lay(r,c)!==v);return this;}is(c,v){this.f.push(r=>lay(r,c)===v);return this;}in(c,a){this.f.push(r=>a.includes(lay(r,c)));return this;}
 not(c,o,v){this.f.push(o==='is'?r=>lay(r,c)!==v:r=>!v.slice(1,-1).split(',').includes(lay(r,c)));return this;}
 order(c,o){this.o.push([c,o&&o.ascending===false?-1:1]);return this;}limit(n){this.n=n;return this;}range(a,b){this.rg=[a,b];return this;}single(){this.mot=1;return this;}maybeSingle(){this.mot=2;return this;}
 chay(){const hong=localStorage.getItem('__hong');if(hong&&this.op===hong.split(':')[0]&&this.t===hong.split(':')[1])return{data:null,error:{message:'mạng hỏng (thử)'}};
  const d=doc(),b=d[this.t]=d[this.t]||[],k=KHOA[this.t]||'id',gio=new Date().toISOString();let rs;
  if(this.op==='insert'||this.op==='upsert'){rs=this.r.map(r=>({owner:U.id,created_at:gio,updated_at:gio,...(k==='owner'?{}:{[k]:uuid()}),...(this.t==='ts_decks'?{nguon:'',cong_khai:false}:{}),...r}));
   for(const r of rs){const i=b.findIndex(x=>x[k]===r[k]);if(i>=0){if(this.op==='insert')return{data:null,error:{message:'trùng khoá'}};Object.assign(b[i],r);}else b.push(r);}ghi(d);}
  else{rs=b.filter(r=>this.f.every(f=>f(r)));if(this.op==='update'){rs.forEach(r=>Object.assign(r,this.g,{updated_at:gio}));ghi(d);}
   if(this.op==='delete'){d[this.t]=b.filter(r=>!rs.includes(r));if(this.t==='sessions')for(const t of['participants','answers','session_questions'])d[t]=(d[t]||[]).filter(x=>!rs.some(s=>s.id===x.session_id));ghi(d);}}
  rs=rs.slice().sort((x,y)=>{for(const[c,h]of this.o){const a=lay(x,c),z=lay(y,c);if(a<z)return-h;if(a>z)return h;}return 0;});
  if(this.rg)rs=rs.slice(this.rg[0],this.rg[1]+1);if(this.n)rs=rs.slice(0,this.n);
  if(this.c!=='*')rs=rs.map(r=>Object.fromEntries(this.c.split(',').map(c=>{const m=c.trim().match(/^(?:(\\w+):)?(.+)$/),p=m[2].split(/->>?/);return[m[1]||p[p.length-1],lay(r,m[2])];})));
  if(this.mot)return rs.length?{data:rs[0],error:null}:{data:null,error:this.mot===1?{message:'không có dòng'}:null};
  return{data:this.op==='select'||this.tra?rs:null,error:null};}
 then(a,b){return new Promise(r=>setTimeout(()=>r(JSON.parse(JSON.stringify(this.chay()))),4)).then(a,b);}}
export function createClient(){const s=()=>localStorage.getItem('sb-thu-auth-token')?{user:U,access_token:'t'}:null,nghe=[];return{
 from:t=>new Q(t),rpc:async(f,a)=>{const d=doc();if(f==='cl_end'||/end/.test(f)){const x=(d.sessions||[]).find(x=>x.id===a.p_session||x.id===Object.values(a)[0]);if(x){x.status='ended';ghi(d);}return{data:x||{},error:null};}return{data:f==='cl_version'?9:null,error:null};},
 auth:{getSession:async()=>({data:{session:s()}}),getUser:async()=>({data:{user:s()&&U}}),signInWithPassword:async()=>{localStorage.setItem('sb-thu-auth-token','1');return{data:{user:U,session:s()},error:null};},signOut:async()=>{localStorage.removeItem('sb-thu-auth-token');return{};},onAuthStateChange:f=>({data:{subscription:{unsubscribe(){}}}})},
 storage:{from:k=>({upload:async()=>({data:{},error:null}),remove:async ps=>{const d=doc();(d.__tepxoa=d.__tepxoa||[]).push(...ps.map(p=>k+'/'+p));ghi(d);return{data:[],error:null};},getPublicUrl:p=>({data:{publicUrl:'https://x.supabase.co/storage/v1/object/public/'+k+'/'+p}}),createSignedUrl:async p=>({data:{signedUrl:'about:blank'},error:null}),createSignedUrls:async ps=>({data:ps.map(()=>({signedUrl:'about:blank'})),error:null})})},
 channel:()=>{const c={on:()=>c,subscribe:f=>{f&&f('SUBSCRIBED');return c;},send(){},track(){},unsubscribe(){}};return c;},removeChannel(){}};}
`;
const luc = n => new Date(Date.now() - n * 864e5).toISOString(), KHO_URL = 'https://x.supabase.co/storage/v1/object/public/slides/co-1/';
const cauQ = (id, q) => ({ id, khoi: '3', mon: 'Tin học', bai: 'Bài 1', loai: 'tn', muc: 1, q, o: ['A', 'B', 'C', 'D'], a: 0 });
const PHIEU = { tieuDe: 'Phiếu', lop: '3', mon: 'Tin học', bai: [{ loai: 'tracnghiem', cau: [{ q: '1', o: ['a', 'b'], a: 0 }] }] };
const duLieu = () => ({
  sessions: ['Ôn tập chủ đề 1', 'Bài 5: Sử dụng bàn phím', 'Trò chơi khởi động'].map((t, i) => ({ id: 's' + i, owner: 'co-1', title: t, join_code: '12345' + i, status: i === 2 ? 'live' : 'ended', created_at: luc(i), lecture_id: 'l1', settings: {}, items: [] })),
  participants: [0, 1, 2, 3].map(i => ({ id: 'p' + i, session_id: 's' + (i % 2), name: 'Em ' + i, lop: '3A' + (1 + i % 2), pet: '', joined_at: luc(1), last_seen: luc(1) })),
  lectures: ['Bài giảng A', 'Bài giảng B', 'Bài giảng C'].map((t, i) => ({ id: 'l' + i, owner: 'co-1', title: t, items: [0, 1, 2].map(k => ({ id: 'q' + i + k, type: 'quiz', q: 'Câu ' + k + ' của ' + t, o: ['A', 'B', 'C', 'D'], a: 0, points: 10, time: 30, ...(k ? {} : { img: KHO_URL + 'anh/h' + i + '.webp' }) })), created_at: luc(i), updated_at: luc(i) })),
  ts_decks: [
    ...['Slide Tin 3', 'Slide Tin 4', 'Slide Tin 5'].map((t, i) => ({ id: 'd' + i, owner: 'co-1', title: t, so_slide: 1, theme: '', nguon: 'taoslide', cong_khai: false, deck: { slides: [{ loai: 'tieude', tieuDe: t }] }, created_at: luc(i), updated_at: luc(i) })),
    { id: 'ch', owner: 'co-1', title: 'ch', so_slide: 0, nguon: 'cauhinh-thumuc', cong_khai: false, created_at: luc(9), updated_at: luc(9), deck: { slides: [],
      ...Object.fromEntries([['daoscratch', 'sb3'], ['nacthang', 'py'], ['tailieu', 'pdf']].map(([k, d]) => [k, { sua: 5, thuMuc: [{ id: 'tm1', ten: 'Khối 3' }], claude: {}, tep: [0, 1, 2].map(i => ({ id: 't' + i, ten: k + ' ' + i, duoi: d, url: KHO_URL + k + '/' + i + '.' + d, kb: 5, tm: i === 2 ? 'tm1' : '', ngay: luc(i) })) }])) } }],
  sp_hop: [{ owner: 'co-1', ma: 'abc', mo: true, lop: ['3A1', '3A2'], thu_muc: [{ id: 'f1', ten: 'Dự án' }], bai: [{ id: 'g1', ten: 'Vẽ mèo', mo: true, loai: 'scratch' }] }],
  sp_bai: [0, 1, 2, 3].map(i => ({ id: 'b' + i, owner: 'co-1', lop: '3A1', ten: 'Học sinh ' + i, ten_sua: null, thu_muc: i === 3 ? 'f1' : null, path: 'co-1/b' + i + '.sb3', kb: 9, bai_id: 'g1', loai: 'scratch', link: null, nhom: null, muc: null, created_at: luc(i) }))
});
const sheet = () => ({
  'nganhang-cua-co': { tro: 'nganhang', nd: { t: 1, cau: [cauQ('nc1', 'Câu cô thêm số một?'), cauQ('nc2', 'Câu cô thêm số hai?')], sao: ['nc1'], an: [] } },
  'kehoach-cua-co': { tro: 'kehoach', nd: { t: 1, kh: ['Kế hoạch A', 'Kế hoạch B', 'Kế hoạch C'].map((t, i) => ({ id: 'k' + i, nhom: 'tin3', ten: t, lop: '3A1', ngay: '', tl: [], ghichu: '' })) } },
  'nganhang-phieu-ds': { tro: 'nganhang-phieu', nd: { ds: [0, 1].map(i => ({ slug: 'p' + i, khoi: '3', mon: 'Tin học', ten: 'Phiếu cô tạo ' + i, lop: ['3A1'], soCau: 1, phut: 5 })) } },
  'nganhang-phieu-p0': { tro: 'nganhang-phieu', nd: PHIEU }, 'nganhang-phieu-p1': { tro: 'nganhang-phieu', nd: PHIEU },
  'tc1': { tro: 'ailatrieuphu', ten: 'Bộ cô soạn', nd: { cau: [{ q: 'Chuột dùng để làm gì?', dap: ['Trỏ', 'Nghe'], dung: 0, o: ['Trỏ', 'Nghe'], a: 0 }] } }
});

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/', browser = await chromium.launch(); let loi = 0;
  const bao = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) loi++; };
  async function moi(truoc = {}) {   // một trình duyệt sạch, đã đăng nhập, có dữ liệu mẫu
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 }), GS = sheet(), loiTrang = [];
    await ctx.route(/^https?:\/\/(?!localhost)/, r => {
      const u = r.request().url();
      if (/supabase-js/.test(u)) return r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: SB });
      if (/script\.google\.com/.test(u)) {
        const p = Object.fromEntries([...new URL(u).searchParams, ...new URLSearchParams(r.request().postData() || '')]); let kq = { ok: true };
        if (p.action === 'nddoc') kq.bo = Object.entries(GS).filter(([id]) => p.id ? id === p.id : !id.startsWith('nganhang') && !id.startsWith('kehoach')).map(([id, x]) => ({ id, ...x }));
        if (p.action === 'ndluu') { GS[p.id || (p.id = 'moi' + Date.now())] = { tro: p.tro, ten: p.ten, nd: JSON.parse(p.nd) }; kq.id = p.id; }
        if (p.action === 'ndxoa') delete GS[p.id];
        return r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(kq) });
      }
      return process.env.PHONG && /fonts\./.test(u) ? r.continue() : r.fulfill({ status: 200, contentType: 'text/css', headers: { 'access-control-allow-origin': '*' }, body: '' });
    });
    await ctx.addInitScript(({ d, t }) => { if (localStorage.getItem('__co')) return; localStorage.setItem('__co', 1); localStorage.setItem('__sb', JSON.stringify(d)); localStorage.setItem('sb-thu-auth-token', '1'); localStorage.setItem('coThuyTin_gv', '{"url":"https://script.google.com/macros/s/THU/exec","mk":"x"}'); for (const k in t) t[k] === null ? localStorage.removeItem(k) : localStorage.setItem(k, t[k]); }, { d: truoc.sb || duLieu(), t: truoc.ls || {} });
    const page = await ctx.newPage(); page.on('pageerror', e => loiTrang.push(e.message)); page.on('dialog', d => d.accept());
    page.setDefaultTimeout(8000);
    return { ctx, page, GS, loiTrang, sb: () => page.evaluate(() => JSON.parse(localStorage.getItem('__sb'))), rac: async () => (await page.evaluate(() => ThungRac.ds())).ds };
  }
  const viec = async (ten, f, truoc) => {
    if (LOC && !ten.includes(LOC)) return; console.log(ten); const m = await moi(truoc);
    try { await f(m); bao(!m.loiTrang.length, 'Trang không báo lỗi' + (m.loiTrang.length ? ': ' + m.loiTrang.slice(0, 2).join(' | ') : '')); }
    catch (e) { bao(false, e.message.split('\n').slice(0, 3).join(' ') + m.loiTrang.join(' | ')); await m.page.screenshot({ path: path.join(OUT, 'loi-' + ten.replace(/\W+/g, '-') + '.png') }).catch(() => { }); }
    await m.ctx.close();
  };
  const cho = ms => new Promise(r => setTimeout(r, ms));
  // chọn n thẻ → xoá → vào trang Thùng rác lấy lại hết
  async function chonXoa({ page, rac }, ten, the, n, dem, daXoa, mong = n) {
    await page.waitForSelector(the); await page.click('[data-tr-nut]'); await page.waitForSelector('.tr-thanh');
    const els = await page.$$(the); let bam = 0; for (const e of els) { if (bam < n && await e.$('.tr-o')) { await e.scrollIntoViewIfNeeded(); await e.click({ position: { x: 40, y: 30 } }); bam++; } }
    await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, ten + '-chon.png') });
    bao((await page.textContent('.tr-thanh')).includes('Đã chọn ' + n), 'Chọn được ' + n + ' mục, thanh xoá hiện ở góc');
    await page.click('.tr-thanh [data-tr=xoa]'); await cho(200); const ok = await page.$('.modal .danger, .modal [data-ok], #ov .danger'); if (ok) await ok.click();
    await page.waitForSelector('.tr-thanh', { state: 'detached' }); await cho(700);
    const r = await rac(); bao(r.length === mong, 'Thùng rác có ' + r.length + ' mục: ' + r.map(x => x.ten).join(', '));
    bao(await daXoa(), 'Đã gỡ khỏi chỗ cũ');
  }
  async function layHet(m, nhom, sau) {
    const { page } = m; await page.goto(base + 'thungrac/?nhom=' + (nhom || '')); await page.waitForSelector('.dong'); await page.click('#het'); await page.click('[data-l=lay]');
    await page.waitForFunction(() => /Đã lấy lại|Chưa làm/.test(document.getElementById('bao').textContent)); const t = await page.textContent('#bao');
    bao(!/Chưa làm/.test(t) && await sau(), 'Lấy lại về đúng chỗ cũ: ' + t);
  }
  const ch = async (m, k) => (await m.sb()).ts_decks.find(x => x.id === 'ch').deck[k];

  await viec('ClassLive – phiên', async m => {
    const { page } = m; await page.goto(base + 'classlive/#/gv'); await page.waitForSelector('.lec, .glass'); await page.evaluate(() => { const b = [...document.querySelectorAll('button,a')].find(x => /Lịch sử phiên/.test(x.textContent)); b.click(); });
    await page.waitForSelector('[data-xp]'); await cho(500); await page.screenshot({ path: path.join(OUT, 'classlive-phien.png') });
    await page.click('[data-xp="s0"]'); await cho(300); await page.screenshot({ path: path.join(OUT, 'classlive-hoi.png') }); await page.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Xoá phiên').click());
    await page.waitForFunction(() => !document.querySelector('[data-s="s0"]')); bao((await m.rac()).length === 1 && (await m.sb()).sessions.length === 3, 'Nút thùng rác: phiên ẩn khỏi lịch sử, dữ liệu còn nguyên');
    await page.click('[data-tr-nut]'); for (const i of ['s1', 's2']) await page.click(`[data-s="${i}"]`, { position: { x: 120, y: 20 } }); await cho(200); await page.screenshot({ path: path.join(OUT, 'classlive-chon.png') });
    await page.click('.tr-thanh [data-tr=xoa]'); await cho(300); await page.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Xoá').click());
    await page.waitForFunction(() => !document.querySelector('[data-s]')); bao((await m.rac()).length === 3 && (await m.sb()).sessions.every(s => s.status === 'ended'), 'Chọn nhiều phiên rồi xoá; phiên đang mở tự kết thúc');
    await page.goto(base + 'thungrac/'); await page.waitForSelector('.dong'); await cho(300); await page.screenshot({ path: path.join(OUT, 'thungrac.png') }); await page.setViewportSize({ width: 390, height: 800 }); await cho(200); bao(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Trang Thùng rác vừa màn hình điện thoại'); await page.screenshot({ path: path.join(OUT, 'thungrac-dt.png') }); await page.setViewportSize({ width: 1280, height: 860 });
    await page.click('.dong:first-child [data-m=xoa]'); await page.waitForFunction(() => document.querySelectorAll('.dong').length === 2); bao((await m.sb()).sessions.length === 2, 'Xoá hẳn một phiên');
    await layHet(m, 'classlive', async () => !(await m.rac()).length); await page.goto(base + 'classlive/#/gv'); await cho(800); await page.evaluate(() => [...document.querySelectorAll('button,a')].find(x => /Lịch sử phiên/.test(x.textContent)).click()); await page.waitForSelector('[data-xp]'); bao((await page.$$('[data-xp]')).length === 2, 'Phiên lấy lại hiện đủ trong lịch sử');
  });
  await viec('ClassLive – bài giảng và slide', async m => {
    const { page } = m; await page.goto(base + 'classlive/#/gv'); await page.waitForSelector('.lec'); await cho(400); await page.click('[data-tr-nut]'); const l = await page.$$('.lec'); await l[0].click({ position: { x: 60, y: 60 } }); await l[1].click({ position: { x: 60, y: 60 } }); await cho(200); await page.screenshot({ path: path.join(OUT, 'classlive-bai-chon.png') });
    await page.click('.tr-thanh [data-tr=xoa]'); await cho(300); await page.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Xoá').click()); await page.waitForFunction(() => document.querySelectorAll('.lec').length === 1); bao((await m.rac()).length === 2, 'Hai bài giảng vào thùng rác');
    await page.goto(base + 'classlive/#/gv/bai/l2'); await page.waitForSelector('#rm'); await page.click('#rm'); await cho(2500); let s = await m.sb(); bao(s.lectures.find(x => x.id === 'l2').items.length === 2 && (await m.rac()).length === 3, 'Xoá một slide trong bài');
    await layHet(m, 'classlive', async () => { s = await m.sb(); return s.lectures.length === 3 && s.lectures.find(x => x.id === 'l2').items[0].id === 'q20' && !s.__tepxoa; });
  });
  for (const [k, t, u, ten] of [['daoscratch', 'tep', 'Đảo Scratch'], ['nacthang', 'tep', 'Nấc thang Python'], ['tailieu', 'tep', 'Tài liệu đọc']].map(x => [x[0], x[1], x[0] + '/', x[2]])) await viec(ten, async m => {
    const { page } = m; await page.goto(base + u); await page.waitForSelector('#ds .the[data-id="t0"]'); await cho(500);
    await chonXoa(m, k, '#ds .the:not([data-id^="cl:"])', 2, 2, async () => (await ch(m, k)).tep.length === 1 && !(await m.sb()).__tepxoa);
    await layHet(m, t, async () => (await ch(m, k)).tep.length === 3);
    await page.goto(base + u); await page.waitForSelector('#ds .the[data-id="t0"]'); bao(true, 'Mở lại trang thấy file cũ');
  });
  await viec('Sản phẩm học sinh', async m => {
    const { page } = m; await page.goto(base + 'sanpham/'); await page.click('[data-tai=sangthe]'); await page.waitForSelector('[data-chonthe]'); await cho(500); const c = await page.$$('[data-chonthe]'); await c[0].click(); await (await page.$$('[data-chonthe]'))[1].click(); await cho(200); await page.screenshot({ path: path.join(OUT, 'sanpham-chon.png') });
    await page.click('[data-tai=xoa]'); await cho(800); let s = await m.sb(); bao(s.sp_bai.length === 2 && (await m.rac()).length === 2 && !s.__tepxoa, 'Xoá 2 bài đã chọn, file vẫn giữ');
    await layHet(m, 'sanpham', async () => (await m.sb()).sp_bai.length === 4);
    await page.evaluate(async () => { const m = { loai: 'sanpham', ten: 'x', du: { bai: [{ id: 'zz', path: 'co-1/zz.sb3' }] } }; await ThungRac.them(m); const d = (await ThungRac.ds()).ds[0]; await ThungRac.xoaHan(d); }); s = await m.sb(); bao((s.__tepxoa || []).includes('sanpham/co-1/zz.sb3'), 'Xoá hẳn thì mới xoá file trên kho');
  });
  await viec('Tạo slide', async m => {
    const { page } = m; await page.goto(base + 'taoslide/'); await cho(900); await page.evaluate(() => { const e = document.querySelector('[data-tr-nut]'); e.scrollIntoView(); });
    await chonXoa(m, 'taoslide', '#khoNoi .bai', 2, 2, async () => (await m.sb()).ts_decks.filter(x => x.nguon === 'taoslide').length === 1);
    await layHet(m, 'slide', async () => (await m.sb()).ts_decks.filter(x => x.nguon === 'taoslide').length === 3);
  });
  await viec('SlideBox', async m => {
    const { page } = m; await page.goto(base + 'slidebox/'); await page.waitForSelector('#trangKho .bai'); await cho(700);
    await chonXoa(m, 'slidebox', '#trangKho .bai', 2, 2, async () => Object.keys((await ch(m, 'slidebox')).rac).length === 2);
    await layHet(m, 'slide', async () => !Object.keys((await ch(m, 'slidebox')).rac).length);
  });
  await viec('Phiếu tương tác', async m => {
    const { page } = m; await page.goto(base + 'taophieu/'); await page.waitForSelector('.mot-pt'); await chonXoa(m, 'taophieu', '.mot-pt', 2, 2, async () => !m.GS['nganhang-phieu-p0'] && !m.GS['nganhang-phieu-p1']);
    await layHet(m, 'cauhoi', async () => !!m.GS['nganhang-phieu-p0'] && !!m.GS['nganhang-phieu-p1']);
  });
  await viec('Ngân hàng câu hỏi', async m => {
    const { page } = m; await page.goto(base + 'nganhang/'); await page.waitForSelector('.cau'); await page.fill('#tim', 'cô thêm số'); await cho(700); for (const c of await page.$$('.cau input[type=checkbox]')) await c.click(); await cho(300); await page.screenshot({ path: path.join(OUT, 'nganhang-chon.png') });
    await page.evaluate(() => [...document.querySelectorAll('button')].find(x => /Xoá/.test(x.textContent) && x.offsetParent).click()); await cho(2500); bao((await m.rac()).length === 2 && !(await page.evaluate(() => JSON.parse(localStorage.getItem('nh_cua_co')).cau.length)), 'Xoá 2 câu cô thêm');
    await layHet(m, 'cauhoi', async () => m.GS['nganhang-cua-co'].nd.cau.length === 2 && m.GS['nganhang-cua-co'].nd.sao.includes('nc1'));
  });
  await viec('Góc trò chơi', async m => {
    const { page } = m; await page.goto(base + 'trochoi/'); await page.waitForSelector('[data-id]'); const id = process.env.TRO || await page.evaluate(() => document.querySelector('[data-id]').dataset.id); m.GS.tc1.tro = id; await page.goto(base + 'trochoi/?x=1#/tro/' + id); await page.waitForSelector('#dsBo .bo'); await cho(800);
    await chonXoa(m, 'trochoi', '#dsBo .bo', 1, 1, async () => !m.GS.tc1); await layHet(m, 'cauhoi', async () => !!m.GS.tc1);
  });
  await viec('Kế hoạch dạy học', async m => {
    const { page } = m; await page.goto(base + 'kehoach/'); await page.waitForSelector('.the-kh'); await cho(1200); await chonXoa(m, 'kehoach', '.the-kh', 2, 2, async () => (await page.evaluate(() => JSON.parse(localStorage.getItem('kh_cua_co')).kh.length)) === 1); await cho(2500);
    await layHet(m, 'khac', async () => m.GS['kehoach-cua-co'].nd.kh.length === 3);
  });
  await viec('CoThuyTools – việc cần làm, giấy nhớ', async m => {
    const { page } = m; await page.goto(base + 'cothuytools/'); await cho(800); await page.screenshot({ path: path.join(OUT, 'cothuytools.png'), fullPage: true }); await page.evaluate(() => { document.querySelector('#gBang [data-gx]').click(); }); await page.evaluate(() => document.querySelector('[data-xoa="7"]').click()); await cho(300); const r = await m.rac(); bao(r.length === 2 && r.every(x => x.rieng) && !(await m.sb()).ts_decks.some(x => x.nguon === 'thungrac'), 'Việc và giấy nhớ chỉ cất trên máy này');
    await layHet(m, 'khac', async () => page.evaluate(() => JSON.parse(localStorage.ctt_giay).length === 1 && JSON.parse(localStorage.ctt_viec).length === 1));
  }, { ls: { 'coThuyTools_dn': '1500a347ed91dec9b4b14947838706fdc9a8f5d1536177e81a48ccf9506c577b', ctt_viec: '[{"id":7,"t":"Chấm bài","x":true}]', ctt_giay: '[{"id":8,"t":"Nhớ mang loa","m":0}]' } });
  await viec('Khu vườn lớp học', async m => {
    const { page } = m; await page.goto(base + 'quanlylop/'); await cho(500); await page.evaluate(() => { const n = [...document.querySelectorAll('button,[data-tab]')].find(x => x.dataset.tab === 'lop' || /Danh sách lớp/.test(x.textContent)); n.click(); }); await page.click('[data-tr-nut]');
    await page.click('.olop[data-lop="nhom:0"]', { position: { x: 20, y: 20 } }); await cho(200); await page.screenshot({ path: path.join(OUT, 'quanlylop-chon.png') }); await page.click('.tr-thanh [data-tr=xoa]'); await cho(500);
    const con = () => page.evaluate(() => DSLop.nhom().map(n => n.ten).join()); bao(await con() === 'CLB' && !(await m.sb()).ts_decks.some(x => x.nguon === 'thungrac'), 'Xoá lớp tự tạo, danh sách chỉ nằm trên máy này');
    await layHet(m, 'khac', async () => (JSON.parse(await page.evaluate(() => localStorage.vuonlop_nhom))).length === 2);
  }, { ls: { vuonlop_nhom: '[{"ten":"Đội tuyển","ma":["a"]},{"ten":"CLB","ma":["b"]}]', vuonlop_dl: JSON.stringify({ capNhat: '1/1/2026', hs: [{ ma: 'a', ten: 'Em A', ns: { d: 1, m: 1, y: 2017 }, gt: 'Nam', khoi: '3', lop: '3A1' }, { ma: 'b', ten: 'Em B', ns: { d: 2, m: 1, y: 2017 }, gt: 'Nữ', khoi: '3', lop: '3A1' }], gv: [] }) } });
  // Môn – khối – bài cô tự thêm (assets/js/danhmuc.js): thêm ở một trang, mọi trang khác đều có; xoá vào Thùng rác
  const themMuc = async (page, { mon, khoi = [], khac, bai }) => {
    await page.waitForSelector('.dm-hop[open]'); if (mon) await page.fill('#dmTen', mon); for (const k of khoi) await page.click(`.dm-hop [data-k="${k}"]`); if (khac) await page.fill('#dmKhac', khac); if (bai) await page.fill('#dmBai', bai);
    await page.click('.dm-hop [type=submit]'); await page.waitForSelector('.dm-hop', { state: 'detached' }); await cho(700);
  };
  const chup = async (page, ten) => {
    await page.screenshot({ path: path.join(OUT, 'dm-' + ten + '.png') }); await page.setViewportSize({ width: 390, height: 800 }); await cho(300);
    bao(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), ten + ': vừa màn hình điện thoại'); await page.screenshot({ path: path.join(OUT, 'dm-' + ten + '-dt.png') }); await page.setViewportSize({ width: 1280, height: 860 }); await cho(200);
  };
  await viec('Môn khối bài cô tự thêm', async m => {
    const { page, GS } = m, NH = 'dm-Toán-3', dm = () => (GS['danhmuc-cua-co'] || { nd: { lop: [], bai: [] } }).nd, chu = s => page.textContent(s);
    await page.goto(base + 'nganhang/'); await page.waitForSelector('.cau'); await chup(page, 'nganhang-truoc');
    await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /＋ Thêm môn/.test(b.textContent)).click()); await page.waitForSelector('.dm-hop[open]'); await chup(page, 'hop-them');
    await themMuc(page, { mon: 'Toán', khoi: [3, 4], khac: 'Câu lạc bộ' }); bao(dm().lop.length === 3, 'Ngân hàng: thêm môn Toán, 3 khối, đã lên Google Sheet'); await page.screenshot({ path: path.join(OUT, 'dm-nganhang.png') });
    await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /＋ Thêm bài/.test(b.textContent)).click()); await themMuc(page, { bai: 'Bài 1. Cộng trong phạm vi 1000\nBài 2. Hình tròn' }); bao(dm().bai.length === 2 && dm().bai[0].mon === 'Toán', 'Ngân hàng: thêm 2 bài');

    await page.goto(base + 'slidebox/'); await page.waitForSelector('#dsNhom button'); await cho(900); await page.click('[data-mon="Toán"]'); await chup(page, 'slidebox-mon');
    await page.click(`#dsNhom [data-id="${NH}"]`); await cho(500); bao((await chu('.bai-cho')).includes('Bài 2. Hình tròn'), 'SlideBox: có Toán 3 và tên bài'); await chup(page, 'slidebox');
    await page.click('.bai-cho [data-cho]'); await cho(300); bao(await page.inputValue('#tlNhom') === NH && /^Bài 1/.test(await page.inputValue('#tlTen')), 'SlideBox: bấm tên bài thì hộp tải lên điền sẵn'); await chup(page, 'slidebox-tailen');
    await page.click('#tlThem-khoi'); await page.waitForSelector('.dm-hop[open]'); await themMuc(page, { khoi: [5] }); bao(await page.inputValue('#tlNhom') === 'dm-Toán-5', 'SlideBox: thêm khối ngay trong hộp tải lên');

    await page.goto(base + 'taoslide/'); await cho(900); bao(await page.evaluate(n => [...document.querySelectorAll('#sbNhom option')].some(o => o.value === n), NH), 'Tạo slide: ô Môn – lớp có Toán 3');
    await page.goto(base + 'kehoach/'); await page.waitForSelector('.the-kh'); await cho(500); await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /kế hoạch/i.test(b.textContent) && /＋|➕|Thêm|Tạo|mới/.test(b.textContent)).click()); await page.waitForSelector('#kNhom');
    await page.selectOption('#kNhom', NH); await page.click('#kThemBai'); await themMuc(page, { bai: 'Bài 3. Đo độ dài' }); bao(await page.inputValue('#kTen') === 'Bài 3. Đo độ dài' && await page.inputValue('#kNhom') === NH, 'Kế hoạch: chọn Toán 3, thêm bài'); await chup(page, 'kehoach');

    GS.tc1.nd._nhom = [NH]; await page.goto(base + 'trochoi/'); await page.waitForSelector('[data-id]'); const id = await page.evaluate(() => document.querySelector('[data-id]').dataset.id); GS.tc1.tro = id; await page.goto(base + 'trochoi/?x=1'); await page.click('[data-kieu=nd]'); await page.waitForSelector('[data-themmuc]'); await cho(900);
    await page.evaluate(() => [...document.querySelectorAll('.mo-cap')].find(b => /cô thêm/.test(b.textContent)).click()); await page.click(`.chon-nd [data-nhom="${NH}"]`); await cho(900); bao((await chu('#ndTro')).includes('1 bộ'), 'Góc trò chơi: lọc theo Toán 3 thấy bộ của cô'); await chup(page, 'trochoi');
    await page.goto(base + 'taophieu/'); await page.waitForSelector('#mon'); await cho(400); await page.selectOption('#mon', 'Toán'); bao(await page.$('#khoi option[value="Câu lạc bộ"]'), 'Tạo phiếu: chọn được Toán, Câu lạc bộ'); await chup(page, 'taophieu');

    // máy khác thêm trong lúc máy này đang mở: hai bên gộp lại, không mất
    GS['danhmuc-cua-co'].nd = { ...dm(), t: Date.now() + 5000, lop: dm().lop.concat({ mon: 'Âm nhạc', khoi: '4' }) };
    await page.click('#themMon'); await themMuc(page, { mon: 'Mĩ thuật', khoi: [2] }); bao(['Âm nhạc', 'Mĩ thuật', 'Toán'].every(x => dm().lop.some(l => l.mon === x)), 'Hai máy cùng thêm: gộp đủ');

    await page.click('#themMon'); await page.waitForSelector('.dm-hop[open]'); await page.click('.dm-co summary'); await cho(200); await page.screenshot({ path: path.join(OUT, 'dm-danhsach.png') });
    await page.click('.dm-ds [aria-label="Xoá môn Toán"]'); await cho(900); bao(!dm().lop.some(l => l.mon === 'Toán') && !dm().bai.length && (await m.rac()).length === 1, 'Xoá môn Toán: vào Thùng rác');
    await layHet(m, 'cauhoi', async () => { await cho(500); return dm().lop.filter(l => l.mon === 'Toán').length === 4 && dm().bai.length === 3; });
  });
  await viec('Môn khối mới – câu hỏi', async m => {
    const { page, GS } = m; await page.goto(base + 'nganhang/'); await page.waitForSelector('.cau');
    await page.evaluate(() => { const b = [...document.querySelectorAll('button,.chip')].find(x => /Toán/.test(x.textContent)); b.click(); }); await cho(600); bao((await page.textContent('body')).includes('Mấy cộng mấy bằng bốn?'), 'Ngân hàng: lọc môn Toán thấy câu của cô');
    const id = await page.evaluate(async b => { const k = await DanhMuc.gopKho((await fetch(b + 'nganhang/kho/danhsach.json').then(r => r.json())).kho); return k.find(x => x.mon === 'Toán'); }, base); bao(id && id.cau.length === 1 && id.ma === 'co:Toán|3', 'Trò chơi, ClassLive: kho Toán 3 có câu của cô');
    await page.goto(base + 'classlive/#/gv/bai/l2'); await page.waitForSelector('#rm'); await page.evaluate(() => document.querySelector('#anh').click()); await page.waitForSelector('#nhm'); await cho(600);
    const o = await page.evaluate(() => { const s = document.querySelector('#nhm'), i = [...s.options].findIndex(x => /Toán/.test(x.textContent)); if (i < 0) return ''; s.selectedIndex = i; s.dispatchEvent(new Event('change', { bubbles: true })); return s.options[i].textContent; }); await cho(500); bao(o && (await page.textContent('body')).includes('Mấy cộng mấy bằng bốn?'), 'ClassLive: chọn ' + o + ' thấy câu của cô'); await page.screenshot({ path: path.join(OUT, 'dm-classlive.png') });
  }, { ls: { ctt_danhmuc: '{"t":5,"lop":[{"mon":"Toán","khoi":"3"}],"bai":[]}', nh_cua_co: JSON.stringify({ t: Date.now(), cau: [{ ...cauQ('t1', 'Mấy cộng mấy bằng bốn?'), mon: 'Toán' }], sao: [], an: [] }) } });
  await viec('Xoá cả thư mục', async m => {
    const { page } = m; await page.goto(base + 'tailieu/'); await page.waitForSelector('#ds .the[data-id="t0"]'); await cho(500); await page.evaluate(() => [...document.querySelectorAll('button')].find(x => /Khối 3/.test(x.textContent)).click()); await cho(300); await page.evaluate(() => [...document.querySelectorAll('button')].find(x => /Xoá thư mục/.test(x.textContent)).click()); await page.click('[data-x="het"]'); await cho(700);
    let c = await ch(m, 'tailieu'); bao(!c.thuMuc.length && c.tep.length === 2, 'Thư mục và tệp bên trong vào thùng rác'); await layHet(m, 'tep', async () => { c = await ch(m, 'tailieu'); return c.thuMuc.length === 1 && c.tep.find(t => t.id === 't2').tm === 'tm1'; });
  });
  await viec('Tự dọn sau 90 ngày', async m => {
    const { page } = m; await page.goto(base + 'thungrac/'); await page.waitForSelector('.rong'); await page.evaluate(luc => { const d = JSON.parse(localStorage.__sb); [['s0', 91], ['s1', 89]].forEach(([i, n]) => d.ts_decks.push({ id: 'r' + i, owner: 'co-1', nguon: 'thungrac', created_at: luc[n], deck: { slides: [], rac: { loai: 'cl-phien', ten: 'Phiên ' + i, ids: [i], du: {} } } })); localStorage.__sb = JSON.stringify(d); }, { 91: luc(91), 89: luc(89) });
    await page.reload(); await page.waitForFunction(() => document.querySelectorAll('.dong').length === 1 && /89|còn 1/.test(document.body.textContent)); await cho(500); const s = await m.sb(); bao(!s.sessions.some(x => x.id === 's0') && s.sessions.some(x => x.id === 's1'), 'Quá 90 ngày tự xoá hẳn, 89 ngày vẫn còn');
  });
  await viec('Mạng hỏng khi xoá', async m => {
    const { page } = m; await page.goto(base + 'daoscratch/'); await page.waitForSelector('#ds .the[data-id="t0"]'); await cho(500); await page.evaluate(() => localStorage.setItem('__hong', 'insert:ts_decks')); await page.click('[data-tr-nut]'); await page.click('#ds .the[data-id="t0"]', { position: { x: 40, y: 30 } }); await page.click('.tr-thanh [data-tr=xoa]'); await cho(500);
    bao((await ch(m, 'daoscratch')).tep.length === 3 && !!await page.$('#ds .the[data-id="t0"]') && /Chưa xoá được/.test(await page.textContent('body')), 'Cất không được thì báo lỗi, không mất gì');
  });
  await viec('Chưa đăng nhập', async m => {
    const { page } = m; await page.goto(base + 'thungrac/'); await page.waitForSelector('#dn:not([hidden])'); await page.evaluate(() => ThungRac.them({ loai: 'kehoach', ten: 'KH cất tạm', du: { kh: { id: 'z' } } })); bao((await m.rac())[0].o === 'may', 'Chưa đăng nhập thì cất trên máy'); await page.fill('#em', 'a@b.c'); await page.fill('#mk', 'x'); await page.click('#fDN button'); await page.waitForSelector('.dong'); bao((await m.rac())[0].o === 'mang', 'Đăng nhập xong tự đưa lên mạng');
  }, { ls: { 'sb-thu-auth-token': null } });
  await browser.close(); server.close(); console.log(loi ? '\n' + loi + ' chỗ chưa đạt' : '\nTất cả đều đạt. Ảnh: ' + OUT); process.exit(loi ? 1 : 0);
})();
