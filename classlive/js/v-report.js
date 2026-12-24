// Báo cáo sau phiên học: xếp hạng, đúng / sai / chưa trả lời, tỉ lệ, thời gian, chi tiết từng câu; tải Excel / CSV
import { Store, MODE } from './store.js';
import { glass, ic, GR } from './icons.js';
import { $, $$, esc, toast, fmtDate, errMsg, LET } from './ui.js';
import { topbar } from './app.js';
import { makeCert, zoomInfo } from './zoom.js';
import { petTag } from './pets.js';
import { LEVELS, faceSVG } from './faces.js';
import { muc, boChoiLai, CHUA } from './demks.js';
const PASS = 0.8;

export function computeReport(D) {
  const qs = D.questions.filter(q => q.opened_at).sort((a, b) => a.ord - b.ord);
  const byP = {};
  D.answers.forEach(a => (byP[a.participant_id] = byP[a.participant_id] || {})[a.qid] = a);
  const rows = D.participants.map(p => {
    const m = byP[p.id] || {}, list = qs.map(q => m[q.qid] || null), got = list.filter(Boolean);
    const correct = got.filter(a => a.correct).length;
    return { id: p.id, name: p.name, pet: p.pet || '', lop: p.lop || '', sv: p.sv_at ? { fun: p.sv_fun, smooth: p.sv_smooth, note: p.sv_note || '' } : null, total: got.reduce((s, a) => s + a.points, 0), correct, wrong: got.length - correct, none: qs.length - got.length,
      acc: qs.length ? correct / qs.length : 0, dat: qs.length > 0 && correct / qs.length >= PASS - 1e-9, avg: got.length ? got.reduce((s, a) => s + a.ms, 0) / got.length : null, list };
  }).sort((a, b) => b.total - a.total || b.correct - a.correct || (a.avg ?? 1e12) - (b.avg ?? 1e12) || a.name.localeCompare(b.name, 'vi'));
  let rk = 0; rows.forEach((r, i) => { if (i === 0 || r.total !== rows[i - 1].total) rk = i + 1; r.rank = rk; });
  const qstat = qs.map((q, i) => {
    const as = rows.map(r => r.list[i]).filter(Boolean), c = [0, 1, 2, 3].map(k => as.filter(a => a.choice === k).length);
    return { q, n: as.length, ok: as.filter(a => a.correct).length, c, none: rows.length - as.length, avg: as.length ? as.reduce((s, a) => s + a.ms, 0) / as.length : null };
  });
  return { qs, rows, qstat };
}

const pct = x => Math.round(x * 100) + '%';
const s1 = ms => ms == null ? '' : (ms / 1000).toFixed(1);

export async function reportView(app, sid) {
  const D = await Store.loadSession(sid), S = D.session, R = computeReport(D);
  document.title = 'Báo cáo • ' + S.title;
  const avgAcc = R.rows.length ? R.rows.reduce((s, r) => s + r.acc, 0) / R.rows.length : 0;
  app.innerHTML = `${topbar(`<a class="btn sm" href="#/gv/phien">${ic('left', 16)} Lịch sử phiên</a>${S.status !== 'ended' ? `<a class="btn sm pri" href="#/gv/live/${sid}">${ic('play', 16)} Về màn điều khiển</a>` : ''}`)}
  <div class="wrap">
    <div class="row"><div><h1 style="font-size:28px">${esc(S.title)}</h1><div class="muted">${fmtDate(S.created_at)} • mã phòng ${esc(S.join_code)} • ${S.status === 'ended' ? 'đã kết thúc' : 'đang diễn ra'}</div></div>
      <span class="sp"></span><button class="btn sea" id="xl">${ic('download', 18)} Tải Excel</button><button class="btn" id="csv">${ic('download', 18)} Tải CSV</button></div>
    <div class="kpis">
      <div class="glass">${glass('users', GR.sea, 50)}<div><b>${R.rows.length}</b><span class="muted">học sinh</span></div></div>
      <div class="glass">${glass('quiz', GR.grape, 50)}<div><b>${R.qs.length}</b><span class="muted">câu hỏi đã hỏi</span></div></div>
      <div class="glass">${glass('chart', GR.lime, 50)}<div><b>${pct(avgAcc)}</b><span class="muted">tỉ lệ đúng trung bình</span></div></div>
      <div class="glass">${glass('trophy', GR.gold, 50)}<div><b class="nm">${R.rows[0] ? esc(R.rows[0].name) : '–'}</b><span class="muted">dẫn đầu${R.rows[0] ? ` • ${R.rows[0].total} điểm` : ''}</span></div></div>
    </div>
    <div class="glass row" style="padding:12px 16px;margin-bottom:14px" id="gs"></div>
    <div class="tabs" style="margin-bottom:14px"><button data-t="bxh" class="on">Bảng xếp hạng</button><button data-t="cau">Từng câu hỏi</button><button data-t="ct">Chi tiết học sinh × câu</button><button data-t="ks">😊 Khảo sát trải nghiệm</button></div>
    <div class="glass" style="padding:8px"><div class="scroll" id="tb"></div></div>
  </div>`;
  const T = {
    bxh: () => `<table class="tb"><tr><th>#</th><th>Học sinh</th><th>Lớp</th><th>Tổng điểm</th><th>Điểm 10</th><th>Đúng</th><th>Sai</th><th>Chưa trả lời</th><th>Tỉ lệ đúng</th><th>TG trả lời TB</th><th>Chứng nhận</th></tr>
      ${R.rows.map((r, i) => `<tr><td><span class="rank ${r.rank <= 3 ? 'r' + r.rank : ''}">${r.rank}</span></td><td>${petTag(r.pet)}<b>${esc(r.name)}</b></td><td>${esc(r.lop)}</td><td><b>${r.total}</b></td><td><b>${String(d10(r)).replace('.', ',')}</b></td>
        <td class="c-ok">${r.correct}</td><td class="c-bad">${r.wrong}</td><td class="c-none">${r.none}</td><td>${pct(r.acc)}</td><td>${r.avg == null ? '–' : s1(r.avg) + ' s'}</td>
        <td>${r.dat ? `<button class="btn sm pri" data-cert="${i}">🎓 Tải</button>` : '<span class="dim">Chưa đạt</span>'}</td></tr>`).join('') || '<tr><td colspan="11" class="empty">Chưa có học sinh</td></tr>'}</table>`,
    cau: () => `<table class="tb"><tr><th>#</th><th>Câu hỏi</th><th>Đáp án</th><th>Đúng</th><th>A</th><th>B</th><th>C</th><th>D</th><th>Không TL</th><th>TG TB</th></tr>
      ${R.qstat.map((x, i) => `<tr><td>${i + 1}</td><td style="max-width:420px">${esc(x.q.body.q)}</td><td><b>${LET[x.q.answer]}</b></td><td><b>${pct(x.ok / Math.max(1, R.rows.length))}</b> <span class="dim">(${x.ok}/${R.rows.length})</span></td>
        ${x.c.map((n, k) => `<td class="${k === x.q.answer ? 'c-ok' : ''}">${n}</td>`).join('')}<td class="c-none">${x.none}</td><td>${x.avg == null ? '–' : s1(x.avg) + ' s'}</td></tr>`).join('') || '<tr><td colspan="10" class="empty">Chưa có câu hỏi nào được mở</td></tr>'}</table>`,
    ct: () => `<table class="tb mx"><tr><th>Học sinh</th><th>Lớp</th>${R.qs.map((q, i) => `<th title="${esc(q.body.q)}" style="text-align:center">C${i + 1}</th>`).join('')}<th>Tổng</th></tr>
      ${R.rows.map(r => `<tr><td>${petTag(r.pet)}<b>${esc(r.name)}</b></td><td>${esc(r.lop)}</td>${r.list.map(a => `<td class="c ${!a ? 'c-none' : a.correct ? 'c-ok' : 'c-bad'}">${!a ? '–' : LET[a.choice] + (a.correct ? ' ✓' : ' ✗')}</td>`).join('')}<td><b>${r.total}</b></td></tr>`).join('')}</table>`
  };
  // khảo sát cuối giờ: 3 mức; em chưa làm phiếu thì ghi "Chưa trả lời", không tính vào tỉ lệ
  const KS = boChoiLai(R.rows, r => r.sv), SV = KS.filter(r => r.sv), lvName = k => (LEVELS.find(l => l.k === muc(k)) || {}).n || '';
  const svBlock = (key, title) => {
    const vals = SV.map(r => muc(r.sv[key])).filter(Boolean), n = vals.length;
    return `<div class="svsum"><div class="row" style="gap:10px"><b style="font-size:17px">${title}</b><span class="sp"></span><span class="muted">${n ? `<b style="color:var(--ink)">${pct(vals.filter(v => v >= 3).length / n)}</b> vui hoặc tuyệt vời` : 'chưa có'}</span></div>
      <div class="svbars">${LEVELS.map(l => { const c = vals.filter(v => v === l.k).length; return `<div class="svbar">${faceSVG(l.k, 46)}<div style="flex:1;min-width:0"><div class="row" style="gap:6px"><b>${l.n}</b><span class="sp"></span><span><b>${c}</b> <span class="dim">(${n ? pct(c / n) : '0%'})</span></span></div>
        <div class="eb"><i class="f${l.k}" style="width:${n ? Math.round(100 * c / n) : 0}%"></i></div></div></div>`; }).join('')}</div></div>`;
  };
  const svO = k => k ? faceSVG(muc(k), 26) + ' ' + lvName(k) : '–';
  T.ks = () => `<div style="padding:10px">
    <div class="muted" style="margin-bottom:10px"><b style="color:var(--ink)">${SV.length}/${KS.length}</b> em đã trả lời phiếu khảo sát. Tỉ lệ chỉ tính trên các em đã trả lời.</div>
    <div class="svgrid">${svBlock('fun', '1. Hứng thú với buổi học')}${svBlock('smooth', '2. Chương trình phần mềm chạy mượt')}</div>
    <h3 style="margin:16px 0 8px">💬 Trả lời của từng em</h3>
    <table class="tb"><tr><th>Học sinh</th><th>Lớp</th><th>Hứng thú</th><th>Chạy mượt</th><th>Góp ý</th></tr>
    ${[...SV, ...KS.filter(r => !r.sv)].map(r => `<tr><td>${petTag(r.pet)}<b>${esc(r.name)}</b></td><td>${esc(r.lop)}</td>${r.sv ? `<td style="white-space:nowrap">${svO(r.sv.fun)}</td><td style="white-space:nowrap">${svO(r.sv.smooth)}</td><td style="white-space:pre-line">${r.sv.note ? esc(r.sv.note) : '<span class="dim">–</span>'}</td>` : `<td colspan="3" class="dim">${CHUA}</td>`}</tr>`).join('') || '<tr><td colspan="5" class="empty">Chưa có học sinh</td></tr>'}</table></div>`;
  const show = t => {
    $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); $('#tb').innerHTML = T[t]();
    $$('[data-cert]').forEach(b => b.onclick = async () => {
      const r = R.rows[+b.dataset.cert]; b.disabled = true; b.textContent = '⏳';
      try {
        const zu = (S.items || []).find(x => x.type === 'zoom');
        const png = await makeCert(zu && zu.url, { name: r.name, lop: r.lop, sc: r.correct, tong: R.qs.length, title: S.title });
        dlUrl(png, ('Chung nhan - ' + r.name + (r.lop ? ' - ' + r.lop : '')).replace(/[\\/:*?"<>|]+/g, ' ') + '.png');
      } catch (e) { toast(errMsg(e)); } finally { b.disabled = false; b.textContent = '🎓 Tải'; }
    });
  };
  $$('.tabs button').forEach(b => b.onclick = () => show(b.dataset.t)); show('bxh');
  if (S.status === 'ended') guiSheet(S, R, sid, $('#gs'), false); else $('#gs').innerHTML = '<span class="muted">📊 Điểm sẽ tự gửi về Google Sheet khi kết thúc phiên.</span>';

  const name = (S.title || 'classlive').replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) + ' - ' + new Date(S.created_at).toISOString().slice(0, 10);
  const sheetMain = () => [['Hạng', 'Học sinh', 'Lớp', 'Điểm (thang 10)', 'Chứng nhận', 'Tổng điểm', 'Số câu đúng', 'Số câu sai', 'Chưa trả lời', 'Tỉ lệ chính xác (%)', 'Thời gian TB (giây)', ...R.qs.map((q, i) => 'Câu ' + (i + 1))],
    ...R.rows.map(r => [r.rank, r.name, r.lop, d10(r), r.dat ? 'Đạt' : 'Chưa đạt', r.total, r.correct, r.wrong, r.none, Math.round(r.acc * 100), r.avg == null ? '' : +s1(r.avg),
      ...r.list.map(a => !a ? '' : `${LET[a.choice]} ${a.correct ? 'Đúng' : 'Sai'} (${a.points}đ, ${s1(a.ms)}s)`)])];
  const sheetQ = () => [['Câu', 'Nội dung', 'A', 'B', 'C', 'D', 'Đáp án đúng', 'Điểm', 'Số HS đúng', 'Tỉ lệ đúng (%)', 'Chọn A', 'Chọn B', 'Chọn C', 'Chọn D', 'Không trả lời', 'Thời gian TB (giây)'],
    ...R.qstat.map((x, i) => [i + 1, x.q.body.q, ...x.q.body.o, LET[x.q.answer], x.q.points, x.ok, Math.round(100 * x.ok / Math.max(1, R.rows.length)), ...x.c, x.none, x.avg == null ? '' : +s1(x.avg)])];
  $('#csv').onclick = () => {
    const csv = sheetMain().map(r => r.map(v => { const s = String(v ?? ''); return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\r\n');
    dl(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }), name + '.csv');
  };
  $('#xl').onclick = async () => {
    try {
      const X = await import('https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs');
      const wb = X.utils.book_new();
      const a = X.utils.aoa_to_sheet(sheetMain()); a['!cols'] = [{ wch: 6 }, { wch: 28 }, ...Array(6).fill({ wch: 13 }), ...R.qs.map(() => ({ wch: 20 }))];
      const b = X.utils.aoa_to_sheet(sheetQ()); b['!cols'] = [{ wch: 5 }, { wch: 50 }, ...Array(4).fill({ wch: 18 }), ...Array(10).fill({ wch: 11 })];
      X.utils.book_append_sheet(wb, a, 'Tổng kết'); X.utils.book_append_sheet(wb, b, 'Từng câu hỏi');
      const c = X.utils.aoa_to_sheet([['Học sinh', 'Lớp', 'Hứng thú', 'Chạy mượt', 'Góp ý'],
        ...KS.map(r => r.sv ? [r.name, r.lop, lvName(r.sv.fun), lvName(r.sv.smooth), r.sv.note] : [r.name, r.lop, CHUA, CHUA, ''])]);
      c['!cols'] = [{ wch: 28 }, { wch: 8 }, { wch: 13 }, { wch: 13 }, { wch: 60 }];
      X.utils.book_append_sheet(wb, c, 'Khảo sát');
      X.writeFile(wb, name + '.xlsx');
    } catch (e) { toast('Không tạo được Excel (' + errMsg(e) + '), tải CSV thay thế nhé', 5000); $('#csv').click(); }
  };
}
function dlUrl(u, fn) { const a = document.createElement('a'); a.href = u; a.download = fn; document.body.appendChild(a); a.click(); a.remove(); }
const d10 = r => r.list.length ? Math.round(r.correct / r.list.length * 100) / 10 : 0;

// Gửi điểm về Google Sheet (qua Apps Script của bảng "Bài giảng zoom slide" – tools/BaiGiang.gs):
//  - bài có slide zoom  → trang DuLieu / trang lớp của bảng "Bài giảng zoom slide" (đúng cột bài zoom đó)
//  - bài khác (PDF, câu hỏi tự soạn) → lớp 9: trang chấm 9A… của bảng "Nộp bài tập thường xuyên";
//                                       lớp khác: trang "CL - <tên bài>" của bảng "Kết quả Phiếu tương tác"
//  - mọi bài: thêm 1 dòng vào trang "ClassLive" (có cột Tuần, Tháng) để làm nhận xét tuần / tháng
function guiJSONP(url, q, hen = 25000) {
  return new Promise(res => {
    const cb = 'cl' + Date.now() + Math.floor(Math.random() * 1e5), sc = document.createElement('script');
    const xong = v => { clearTimeout(t); delete window[cb]; sc.remove(); res(v); };
    const t = setTimeout(() => xong(null), hen);
    window[cb] = v => xong(v); sc.onerror = () => xong(null);
    sc.src = url + (url.includes('?') ? '&' : '?') + new URLSearchParams({ ...q, cb });
    document.head.appendChild(sc);
  });
}
async function guiSheet(S, R, sid, el, force) {
  const url = window.NOP_BAI_GIANG;
  const zu = (S.items || []).find(x => x.type === 'zoom'), loai = zu ? 'zoom' : 'thuong';
  const noi = zu ? 'bảng <b>Bài giảng zoom slide</b>' : 'trang chấm <b>bài thường xuyên</b> (tiểu học: bảng Kết quả Phiếu tương tác; lớp 9: bảng Nộp bài tập thường xuyên)';
  if (MODE === 'local') { el.innerHTML = `<span class="muted">📊 Chế độ thử: không gửi điểm về Google Sheet. Khi chạy thật, điểm tự gửi về ${noi} ngay khi kết thúc phiên.</span>`; return; }
  if (!url) { el.innerHTML = '<span class="muted">Chưa cài địa chỉ nhận điểm Google Sheet (baigiang/nopbai.js).</span>'; return; }
  if (!R.qs.length || !R.rows.length) { el.innerHTML = '<span class="muted">Chưa có điểm để gửi về Google Sheet.</span>'; return; }
  const done = (S.settings && S.settings.sheet) || [];
  const draw = (msg, btn) => { el.innerHTML = `<span style="font-size:22px">📊</span><div style="flex:1">${msg}</div>${btn ? `<button class="btn sm sea" id="gsb">${btn}</button>` : ''}`; const b = $('#gsb'); if (b) b.onclick = () => guiSheet(S, R, sid, el, true); };
  const todo = R.rows.filter(r => force || !done.includes(r.id));
  if (!todo.length) return draw(`Đã gửi điểm <b>${done.length}</b> học sinh về ${noi}.`, 'Gửi lại');
  draw('⏳ Đang chuẩn bị gửi điểm…');
  const pb = await guiJSONP(url, { action: 'phienban' }, 15000);
  if (!pb || !(pb.v >= 2)) return draw(pb ? '⚠️ Mã Apps Script của bảng <b>Bài giảng zoom slide</b> còn bản cũ, chưa nhận được điểm ClassLive theo cách mới. Cô dán mã mới (tools/BaiGiang.gs) rồi bấm <b>Gửi lại</b>.' : 'Không kết nối được Google Sheet (mạng yếu?).', 'Gửi lại');
  let goc = { bai: 'live-' + String(S.lecture_id || S.id).slice(0, 8), tenbai: S.title, bo: 'ClassLive' };
  if (zu) { const z = await zoomInfo(zu.url); if (z) goc = z; }
  const ok = force ? [] : done.slice(); let fail = 0, n = 0, dich = '';
  const tong = R.qs.length, can = Math.ceil(PASS * tong), ngay = new Date(S.created_at || Date.now()).toISOString();
  for (const r of todo) {
    draw(`⏳ Đang gửi điểm về Google Sheet… ${++n}/${todo.length}`);
    const v = await guiJSONP(url, { ...goc, loai, nguon: 'ClassLive', phien: String(sid).slice(0, 12), buoi: S.title, ngay,
      ten: r.name, lop: r.lop || 'CHUARO', sao: r.correct, tong, can, dat: r.dat ? 1 : 0,
      sai: r.wrong, chuatl: r.none, diemlive: r.total, hang: r.rank, siso: R.rows.length, tgtb: r.avg == null ? '' : s1(r.avg),
      chitiet: r.list.map((a, i) => 'C' + (i + 1) + ' ' + (!a ? '–' : a.correct ? 'Đ' : 'S')).join('; ') });
    if (v && v.ok) { ok.push(r.id); dich = v.dich || dich; } else fail++;
  }
  try { await Store.update(sid, { settings: { sheet: ok } }); S.settings = { ...S.settings, sheet: ok }; } catch (e) {}
  draw(fail ? `Đã gửi ${ok.length} học sinh, <b class="c-bad">${fail} chưa gửi được</b> (mạng yếu?).` : `✅ Đã gửi điểm ${ok.length} học sinh về ${dich ? '<b>' + esc(dich) + '</b>' : noi}. Trang <b>ClassLive</b> có cột Tuần, Tháng để làm nhận xét.`, fail ? 'Gửi tiếp' : 'Gửi lại');
}
function dl(blob, fn) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fn; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
