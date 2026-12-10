// Nghiêng đầu chọn đáp án – webcam nhận ra đầu học sinh nghiêng sang trái hay phải (chạy ngay trên máy, không gửi hình đi đâu)
// Dùng MediaPipe Face Landmarker (miễn phí, chạy trong trình duyệt). Không có webcam thì chơi bằng phím / bấm chuột.
import { $, $$, esc, tron, am, diem10, cho, tachDong, DongHo } from '../chung.js';

const BAN = '1.2.3';
const CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${BAN}`;
const MO_HINH = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const NGUONG = 14, VE_GIUA = 8, GIU_MS = 450;   // độ nghiêng để chọn, độ để coi là "đầu thẳng", thời gian giữ để chốt
const MAU = ['#FF7EB6', '#47B2E0'];

let moHinh = null, dangTai = null;
async function taiMoHinh() {
  if (moHinh) return moHinh;
  if (dangTai) return dangTai;
  dangTai = (async () => {
    const { FaceLandmarker, FilesetResolver } = await import(`${CDN}/vision_bundle.mjs`);
    const fs = await FilesetResolver.forVisionTasks(`${CDN}/wasm`);
    const tao = delegate => FaceLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: MO_HINH, delegate }, runningMode: 'VIDEO', numFaces: 2 });
    try { moHinh = await tao('GPU'); } catch (e) { moHinh = await tao('CPU'); }
    return moHinh;
  })();
  try { return await dangTai; } finally { dangTai = null; }
}
/** Góc nghiêng (độ). Dương = nghiêng sang TRÁI của học sinh (bên trái màn hình, vì hình camera được lật như soi gương). */
export function gocNghieng(lm, w, h) {
  const a = lm[33], b = lm[263];   // đuôi mắt phải, đuôi mắt trái của học sinh
  return Math.atan2((b.y - a.y) * h, (b.x - a.x) * w) * 180 / Math.PI;
}

// Chơi lại cùng bộ: ưu tiên câu chưa hỏi ở các phiên trước, hỏi hết rồi mới quay vòng (số câu giữ nguyên)
const DA_HOI = new WeakMap();
function layCau(cau, N) {
  let da = DA_HOI.get(cau) || new Set();
  let moi = tron(cau.filter(c => !da.has(c)));
  if (moi.length < N) { const them = tron(cau.filter(c => da.has(c))).slice(0, N - moi.length); da = new Set(); moi = moi.concat(them); }
  const chon = moi.slice(0, N);
  chon.forEach(c => da.add(c)); DA_HOI.set(cau, da);
  return chon;
}

export default {
  id: 'nghieng', ten: 'Nghiêng đầu chọn đáp án', icon: '🙆', mau: '#FF7EB6', mauNhat: '#FFE4F0', nhan: 'Webcam',
  mota: 'Đứng trước webcam, nghiêng đầu sang trái hoặc phải để chọn đáp án. Chơi 1 bạn hoặc 2 bạn thi đấu!',
  cach: 'Mỗi câu hỏi có 2 đáp án: một <b>bên trái</b>, một <b>bên phải</b>. Em đứng trước webcam, <b>nghiêng đầu</b> về phía đáp án em chọn và giữ một chút đến khi vòng tròn đầy. Mỗi câu chỉ chọn một lần, nhớ <b>đưa đầu về thẳng</b> trước câu sau.<br>2 bạn: bạn đứng <b>bên trái</b> màn hình là người chơi 1. Không có webcam thì bấm phím <b>A / D</b> (bạn trái) và <b>← / →</b> (bạn phải).',
  coBo: true, haiNguoi: true, soCau: [5, 10, 15, 20, 30],   // cô chọn số câu mỗi phiên (bỏ trống = theo mức độ)
  tomTat: nd => (nd.cau || []).length + ' câu' + (nd.giuViTri ? ' • Đúng / Sai' : ''),
  soan: {
    huongDan: 'Mỗi dòng một câu: <b>Câu hỏi | Đáp án đúng | Đáp án sai</b> (hoặc dán 3 cột từ Excel). Máy tự xếp đáp án đúng ngẫu nhiên sang trái hoặc phải.<br>Câu Đúng/Sai: chỉ cần <b>Câu hỏi | Đúng</b> hoặc <b>Câu hỏi | Sai</b>, khi đó “Đúng” luôn ở bên trái.',
    mau: 'Thiết bị nào dùng để gõ chữ? | Bàn phím | Loa\nThiết bị nào in bài ra giấy? | Máy in | Micro\n1 byte bằng 8 bit. | Đúng',
    doc(t) {
      const loi = [], cau = []; let dungSai = 0;
      tachDong(t).forEach((d, i) => {
        if (d.length === 2 && /^(đúng|sai)$/i.test(d[1])) { const ds = /^đúng$/i.test(d[1]); cau.push({ hoi: d[0], dung: ds ? 'Đúng' : 'Sai', sai: ds ? 'Sai' : 'Đúng' }); dungSai++; }
        else if (d.length >= 3 && d[1] && d[2]) cau.push({ hoi: d[0], dung: d[1], sai: d[2] });
        else loi.push('Dòng ' + (i + 1) + ': cần “Câu hỏi | Đáp án đúng | Đáp án sai”.');
      });
      if (cau.length < 3) loi.push('Cần ít nhất 3 câu.');
      return { nd: dungSai === cau.length && cau.length ? { giuViTri: true, cau } : { cau }, loi };
    },
    viet: nd => (nd.cau || []).map(c => nd.giuViTri || (/^(Đúng|Sai)$/.test(c.dung) && /^(Đúng|Sai)$/.test(c.sai)) ? c.hoi + ' | ' + c.dung : c.hoi + ' | ' + c.dung + ' | ' + c.sai).join('\n')
  },

  choi(san, ctx) {
    const SO = ctx.soNguoi === 2 ? 2 : 1;
    const ten = i => (ctx.nguoi[i] && ctx.nguoi[i].ten) || (SO === 2 ? (i ? 'Bạn bên phải' : 'Bạn bên trái') : 'Người chơi');
    const N = Math.min(ctx.nd.cau.length, +ctx.soCap || { de: 8, vua: 10, kho: 12 }[ctx.md]), giay = { de: 15, vua: 10, kho: 7 }[ctx.md];
    const ds = layCau(ctx.nd.cau, N).map(c => {
      const dsCo = ctx.nd.giuViTri || (c.dung === 'Đúng' && c.sai === 'Sai') || (c.dung === 'Sai' && c.sai === 'Đúng');
      const trai = dsCo ? 'Đúng' : (Math.random() < .5 ? c.dung : c.sai);
      return { hoi: c.hoi, trai, phai: trai === c.dung ? c.sai : c.dung, dap: trai === c.dung ? 'trai' : 'phai' };
    });
    const P = Array.from({ length: SO }, (_, i) => ({ ten: ten(i), dung: 0, chon: null, goc: 0, thay: false, giu: null, huong: null, sanSang: false }));
    let dao = false, xong_ = false, raf = 0, video = null, luong = null, camOK = false, luot = -1, dangHoi = false, dh = null;

    san.innerHTML = `<div class="ng-man">
      <div class="ng-tren"><div class="phu-de" id="soCau"></div><div class="de ng-hoi" id="hoi">Đang bật camera…</div></div>
      <div class="ng-giua">
        <div class="ng-lc trai" id="lcT"><span class="ng-mui">⬅</span><div id="txtT"></div></div>
        <div class="ng-cam"><video id="vid" playsinline muted></video><canvas id="cv"></canvas><div class="ng-cam-loi an" id="camLoi"></div></div>
        <div class="ng-lc phai" id="lcP"><div id="txtP"></div><span class="ng-mui">➡</span></div>
      </div>
      <div class="ng-duoi">${P.map((p, i) => `<div class="ng-nguoi" id="ng${i}" style="--m:${MAU[i]}"><b>${esc(p.ten)}</b><span class="ng-tt" id="tt${i}">…</span><span class="ng-d" id="d${i}">0</span>
        <span class="ng-tay"><button class="nut nho" data-p="${i}" data-h="trai">⬅</button><button class="nut nho" data-p="${i}" data-h="phai">➡</button></span></div>`).join('')}</div>
      <div class="hang ng-dk"><button class="nut chinh to an" id="sanSang">▶ Sẵn sàng, bắt đầu!</button><button class="nut nho mo" id="dao" title="Bấm nếu máy nhận ngược trái / phải">⇄ Đảo trái–phải</button></div>
    </div>`;
    ctx.tt.innerHTML = '<span class="dem" id="dh"></span>';
    const cv = $('#cv', san), g = cv.getContext('2d');
    video = $('#vid', san);
    $('#dao', san).onclick = () => { dao = !dao; $('#dao', san).classList.toggle('tim', dao); };

    const datTT = (i, t) => { const e = $('#tt' + i, san); if (e) e.innerHTML = t; };
    const chot = (i, huong) => {
      const p = P[i];
      if (!dangHoi || p.chon) return;
      p.chon = huong; am('bam');
      datTT(i, huong === 'trai' ? '⬅ Đã chọn TRÁI' : 'Đã chọn PHẢI ➡');
      $('#ng' + i, san).classList.add('da');
      if (P.every(x => x.chon)) ketCau();
    };
    // Phím / bấm: dự phòng khi không có webcam
    const phim = e => {
      if (xong_) return;
      const k = e.key.toLowerCase();
      if (!dangHoi && (k === ' ' || k === 'enter') && !$('#sanSang', san).classList.contains('an')) { e.preventDefault(); $('#sanSang', san).click(); return; }
      if (SO === 1) { if (k === 'a' || k === 'arrowleft') chot(0, 'trai'); if (k === 'd' || k === 'arrowright') chot(0, 'phai'); }
      else { if (k === 'a') chot(0, 'trai'); if (k === 'd') chot(0, 'phai'); if (k === 'arrowleft') chot(1, 'trai'); if (k === 'arrowright') chot(1, 'phai'); }
    };
    document.addEventListener('keydown', phim);
    $$('[data-p]', san).forEach(b => b.onclick = () => chot(+b.dataset.p, b.dataset.h));

    // Vòng nhận diện
    let lanCuoi = -1;
    const vong = () => {
      if (xong_) return;
      raf = requestAnimationFrame(vong);
      if (!camOK || !moHinh || video.readyState < 2 || video.currentTime === lanCuoi) return;
      lanCuoi = video.currentTime;
      const W = video.videoWidth, H = video.videoHeight;
      if (cv.width !== W) { cv.width = W; cv.height = H; }
      let kq; try { kq = moHinh.detectForVideo(video, performance.now()); } catch (e) { return; }
      g.clearRect(0, 0, W, H);
      const mat = (kq.faceLandmarks || []).map(lm => {
        const xs = lm.map(p => p.x), ys = lm.map(p => p.y);
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        return { lm, cx: 1 - (x0 + x1) / 2, x0, x1, y0, y1, goc: gocNghieng(lm, W, H) * (dao ? -1 : 1) };   // cx: toạ độ trên màn hình (đã lật gương)
      }).sort((a, b) => a.cx - b.cx);
      // Ghép mặt với người chơi: 1 bạn → mặt to nhất; 2 bạn → bên trái màn hình là bạn 1
      let gan = [];
      if (SO === 1) gan = [mat.sort((a, b) => (b.x1 - b.x0) - (a.x1 - a.x0))[0]];
      else if (mat.length >= 2) gan = [mat[0], mat[mat.length - 1]];
      else if (mat.length === 1) gan = mat[0].cx < .5 ? [mat[0], null] : [null, mat[0]];
      P.forEach((p, i) => {
        const m = gan[i];
        p.thay = !!m;
        if (!m) { p.giu = null; if (!p.chon) datTT(i, '🙈 Chưa thấy mặt'); return; }
        p.goc = m.goc;
        const huong = p.goc > NGUONG ? 'trai' : p.goc < -NGUONG ? 'phai' : null;
        if (Math.abs(p.goc) < VE_GIUA) p.sanSang = true;
        // vẽ khung mặt (canvas bị lật như video nên vẽ theo toạ độ gốc)
        g.lineWidth = Math.max(3, W / 160); g.strokeStyle = MAU[i];
        g.strokeRect(m.x0 * W, m.y0 * H, (m.x1 - m.x0) * W, (m.y1 - m.y0) * H);
        let tienDo = 0;
        if (dangHoi && !p.chon && p.sanSang && huong) {
          if (p.huong !== huong) { p.huong = huong; p.giu = performance.now(); }
          tienDo = Math.min(1, (performance.now() - p.giu) / GIU_MS);
          if (tienDo >= 1) chot(i, huong);
        } else { p.huong = null; p.giu = null; }
        // vòng tiến độ trên đầu
        const cx = (m.x0 + m.x1) / 2 * W, cy = m.y0 * H - H * .06, r = H * .045;
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill();
        if (tienDo) { g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + tienDo * Math.PI * 2); g.fillStyle = MAU[i]; g.fill(); }
        if (!p.chon) datTT(i, !dangHoi ? (Math.abs(p.goc) < VE_GIUA ? '🙂 Thẳng đầu' : p.goc > 0 ? '⬅ Đang nghiêng trái' : 'Đang nghiêng phải ➡')
          : !p.sanSang ? '↕ Đưa đầu về thẳng' : huong ? (huong === 'trai' ? '⬅ Giữ nguyên…' : 'Giữ nguyên… ➡') : '🙂 Nghiêng đầu để chọn');
      });
      $('#lcT', san).classList.toggle('nghieng', P.some(p => p.huong === 'trai' && dangHoi && !p.chon));
      $('#lcP', san).classList.toggle('nghieng', P.some(p => p.huong === 'phai' && dangHoi && !p.chon));
    };

    const hoiTiep = () => {
      if (xong_) return;
      luot++;
      if (luot >= ds.length) return ketThuc();
      const c = ds[luot];
      $('#soCau', san).textContent = `Câu ${luot + 1}/${ds.length}`;
      $('#hoi', san).textContent = c.hoi;
      $('#txtT', san).textContent = c.trai; $('#txtP', san).textContent = c.phai;
      $('#lcT', san).className = 'ng-lc trai'; $('#lcP', san).className = 'ng-lc phai';
      P.forEach((p, i) => { p.chon = null; p.huong = null; p.giu = null; p.sanSang = !camOK || Math.abs(p.goc) < VE_GIUA; $('#ng' + i, san).className = 'ng-nguoi'; datTT(i, camOK ? '🙂 Nghiêng đầu để chọn' : 'Bấm ⬅ hoặc ➡'); });
      dangHoi = true;
      dh && dh.dung(); dh = new DongHo($('#dh'), giay, ketCau);
    };
    const ketCau = async () => {
      if (!dangHoi) return; dangHoi = false; dh && dh.dung();
      const c = ds[luot];
      $(c.dap === 'trai' ? '#lcT' : '#lcP', san).classList.add('dung');
      $(c.dap === 'trai' ? '#lcP' : '#lcT', san).classList.add('mo');
      let coDung = false;
      P.forEach((p, i) => { const ok = p.chon === c.dap; if (ok) { p.dung++; coDung = true; } else (p.sai = p.sai || []).push(c.hoi); $('#d' + i, san).textContent = p.dung;
        $('#ng' + i, san).className = 'ng-nguoi ' + (ok ? 'dung' : 'sai'); datTT(i, ok ? '✅ Đúng rồi!' : p.chon ? '❌ Chưa đúng' : '⏰ Chưa chọn'); });
      am(coDung ? 'dung' : 'sai');
      await cho(2300); hoiTiep();
    };
    const ketThuc = () => {
      xong_ = true; cancelAnimationFrame(raf); tatCam();
      const nguoi = P.map(p => ({ diem: diem10(p.dung, ds.length), chitiet: `Đúng ${p.dung}/${ds.length} câu`, sai: p.sai || [] }));
      let thang;
      if (SO === 2) thang = P[0].dung === P[1].dung ? '🤝 Hoà nhau!' : '🏆 ' + esc(P[0].dung > P[1].dung ? P[0].ten : P[1].ten) + ' thắng!';
      ctx.xong(SO === 2 ? { nguoi, thang } : nguoi[0]);
    };
    const tatCam = () => { try { luong && luong.getTracks().forEach(t => t.stop()); } catch (e) {} };

    // Bật camera + tải bộ nhận diện
    (async () => {
      const loi = t => { $('#camLoi', san).classList.remove('an'); $('#camLoi', san).innerHTML = t; };
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('khong-ho-tro');
        luong = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 960 }, height: { ideal: 540 }, facingMode: 'user' }, audio: false });
        if (xong_) return tatCam();
        video.srcObject = luong; await video.play();
        $('#hoi', san).textContent = 'Đang tải bộ nhận diện khuôn mặt… (lần đầu hơi lâu)';
        await taiMoHinh();
        if (xong_) return tatCam();
        camOK = true; vong();
        $('#hoi', san).innerHTML = 'Thử nghiêng đầu sang <b>trái</b> rồi sang <b>phải</b> nhé! Thấy chữ dưới tên đổi đúng là được.';
      } catch (e) {
        console.warn(e);
        tatCam();
        loi(e && e.name === 'NotAllowedError' ? '📷 Camera chưa được cho phép.<br><small>Bấm biểu tượng camera trên thanh địa chỉ để cho phép, rồi chơi lại.</small>'
          : e && e.name === 'NotFoundError' ? '📷 Máy không có webcam.' : '📷 Chưa bật được nhận diện khuôn mặt.<br><small>Kiểm tra mạng hoặc webcam.</small>');
        $('#hoi', san).innerHTML = 'Chơi bằng phím nhé: ' + (SO === 1 ? '<b>A / ←</b> chọn trái, <b>D / →</b> chọn phải' : 'bạn trái <b>A / D</b>, bạn phải <b>← / →</b>') + ', hoặc bấm nút ⬅ ➡.';
      }
      $('#sanSang', san).classList.remove('an');
      $('#txtT', san).textContent = 'Bên trái'; $('#txtP', san).textContent = 'Bên phải';
    })();
    $('#sanSang', san).onclick = () => { $('#sanSang', san).classList.add('an'); $('#dao', san).classList.add('an'); hoiTiep(); };
    return () => { xong_ = true; dangHoi = false; cancelAnimationFrame(raf); dh && dh.dung(); tatCam(); document.removeEventListener('keydown', phim); };
  }
};
