// Dựng tấm khiên 3D (tiến hoá cấp 1 trong ClassLive) thành một tấm ảnh 8×8 khung hình xoay tròn: classlive/img/khien.webp
// Cách chạy: npm i three@0.170 (ở thư mục tạm) rồi  node tools/tao_khien.js <thư-mục-tạm>/node_modules/three
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const THREE_DIR = path.resolve(process.argv[2] || 'node_modules/three'), OUT = path.join(__dirname, '../classlive/img/khien.webp');
const N = 64, COT = 8, KH = 160;   // số khung, số cột, cạnh một khung (px)
const page = `<!doctype html><script type="importmap">{"imports":{"three":"/build/three.module.js"}}</script><script type="module">
import * as T from 'three'; import { RoomEnvironment } from '/examples/jsm/environments/RoomEnvironment.js';
const S = ${KH * 2}, r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(S, S);
r.toneMapping = T.NoToneMapping;
const sc = new T.Scene(); sc.environment = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture; sc.environmentIntensity = .55;
const cam = new T.PerspectiveCamera(26, 1, .1, 50); cam.position.set(0, 1.15, 6.6); cam.lookAt(0, 0, 0);
const d = new T.DirectionalLight(0xffffff, 1.75); d.position.set(-2.5, 4, 5); sc.add(d, new T.AmbientLight(0xffffff, .75));
const mat = (c, o) => new T.MeshPhysicalMaterial({ color: c, roughness: .28, clearcoat: 1, clearcoatRoughness: .12, ...o });
// đường viền khiên mũm mĩm
const vien = k => { const s = new T.Shape(); s.moveTo(0, 1.0 * k); s.bezierCurveTo(.3 * k, .86 * k, .55 * k, .8 * k, .8 * k, .8 * k); s.bezierCurveTo(.98 * k, .8 * k, 1.0 * k, .68 * k, .99 * k, .5 * k);
  s.bezierCurveTo(.97 * k, -.3 * k, .55 * k, -.82 * k, 0, -1.12 * k); s.bezierCurveTo(-.55 * k, -.82 * k, -.97 * k, -.3 * k, -.99 * k, .5 * k); s.bezierCurveTo(-1.0 * k, .68 * k, -.98 * k, .8 * k, -.8 * k, .8 * k); s.bezierCurveTo(-.55 * k, .8 * k, -.3 * k, .86 * k, 0, 1.0 * k); return s; };
const g = new T.Group(); sc.add(g);
const pts = vien(.98).getSpacedPoints(120).slice(0, -1).map(p => new T.Vector3(p.x, p.y, 0));
const tube = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 240, .235, 28, true), mat(0xffb80f)); tube.scale.z = 1.25; g.add(tube);
const ph = (shape, depth, bev, m) => { const q = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 12, curveSegments: 40 }); q.translate(0, 0, -depth / 2); const x = new T.Mesh(q, m); g.add(x); return x; };
ph(vien(.8), .16, .1, mat(0x35a8ff));
const sao = new T.Shape(), P = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? .3 : .53; P.push(new T.Vector2(Math.cos(a) * R, Math.sin(a) * R)); }
for (let i = 0; i < 10; i++) { const p = P[i], a = P[(i + 9) % 10], b = P[(i + 1) % 10], t = i % 2 ? .12 : .32, u = p.clone().lerp(a, t), v = p.clone().lerp(b, t); i ? sao.lineTo(u.x, u.y) : sao.moveTo(u.x, u.y); sao.quadraticCurveTo(p.x, p.y, v.x, v.y); } sao.closePath();
ph(sao, .5, .09, mat(0xfff0a8, { emissive: 0xffd84a, emissiveIntensity: .18 }));
const c = document.createElement('canvas'); c.width = ${COT * KH}; c.height = ${N / COT * KH}; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
for (let i = 0; i < ${N}; i++) { g.rotation.y = i / ${N} * Math.PI * 2; r.render(sc, cam); x.drawImage(r.domElement, i % ${COT} * ${KH}, Math.floor(i / ${COT}) * ${KH}, ${KH}, ${KH}); }
window.kq = c.toDataURL('image/webp', .86);
</script>`;
const sv = http.createServer((q, s) => { if (q.url === '/') { s.setHeader('content-type', 'text/html'); return s.end(page); }
  try { const b = fs.readFileSync(path.join(THREE_DIR, q.url)); s.setHeader('content-type', 'text/javascript'); s.end(b); } catch (e) { s.statusCode = 404; s.end(); } }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
  p.on('pageerror', e => console.error(String(e)));
  try { await p.goto('http://localhost:' + sv.address().port); await p.waitForFunction('window.kq', null, { timeout: 110000 });
    const buf = Buffer.from((await p.evaluate('kq')).split(',')[1], 'base64'); fs.writeFileSync(OUT, buf); console.log(OUT, Math.round(buf.length / 1024) + ' KB'); }
  finally { await b.close(); sv.close(); }
});
