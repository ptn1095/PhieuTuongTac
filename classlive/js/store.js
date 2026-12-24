// Lớp dữ liệu của ClassLive: cùng một bộ hàm cho 2 chế độ
//  - cloud: Supabase (cơ sở dữ liệu + thời gian thực + kho tệp)  – dùng thật trên lớp
//  - local: lưu trong trình duyệt + BroadcastChannel               – chế độ thử trên một máy
const CFG = window.CLASSLIVE || {};
export const MODE = CFG.url && CFG.anonKey ? 'cloud' : 'local';
// thông tin học sinh trong phòng: chế độ thử lưu theo từng tab (mỗi tab là một học sinh)
export const KV = MODE === 'local' ? sessionStorage : localStorage;
// em đang ngồi trong phòng ở tab này (giữ mã vé của em): cô kết thúc phiên thì vẫn xem điểm, tải lại trang được;
// ra khỏi phòng / quét lại mã / mở lại sau khi phiên đã kết thúc thì không vào được nữa
export const TRONGPHONG = 'classlive:trongphong', HETPHIEN = 'classlive:hetphien';

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'x' + Math.random().toString(36).slice(2) + Date.now().toString(36));
const now = () => Date.now();

// trạng thái công khai gửi cho học sinh – giống hàm cl_public trong supabase.sql
function pub(s) {
  return { id: s.id, title: s.title, code: s.join_code, status: s.status, rev: s.rev, idx: s.current_slide,
    total: s.items.length, slide: s.slide, qid: s.active_question_id, qstatus: s.question_status,
    question: s.question, reveal: s.reveal, mode: (s.settings && s.settings.mode) || 'live', shuffle: !!(s.settings && s.settings.shuffle), now: now() };
}
const err = m => { const e = new Error(m); e.user = true; return e; };

/* =====================================================================
   CHẾ ĐỘ THỬ (local)
   ===================================================================== */
function localStore() {
  const KEY = 'classlive:db', bc = 'BroadcastChannel' in window ? new BroadcastChannel('classlive') : null;
  const listeners = new Set();
  if (bc) bc.onmessage = e => listeners.forEach(f => f(e.data));
  addEventListener('storage', e => { if (e.key === KEY + ':ev' && e.newValue) listeners.forEach(f => f(JSON.parse(e.newValue))); });
  const emit = m => { listeners.forEach(f => f(m)); if (bc) bc.postMessage(m); else localStorage.setItem(KEY + ':ev', JSON.stringify({ ...m, t: now() })); };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const db = () => { const d = load(); for (const k of ['lectures', 'sessions', 'questions', 'participants', 'answers']) d[k] = d[k] || []; return d; };
  const save = d => localStorage.setItem(KEY, JSON.stringify(d));
  const tx = f => { const d = db(); const r = f(d); save(d); return r; };
  const delay = v => new Promise(r => setTimeout(() => r(v), 30));
  const USER = { id: 'demo-teacher', email: 'giaovien@thu' };
  const touch = s => { s.rev = (s.rev || 0) + 1; s.updated_at = now(); };
  const sess = (d, id) => d.sessions.find(s => s.id === id);

  // tệp PDF lưu trong IndexedDB của trình duyệt
  const idb = () => new Promise((res, rej) => { const r = indexedDB.open('classlive', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const idbPut = async (k, v) => { const d = await idb(); return new Promise((res, rej) => { const t = d.transaction('files', 'readwrite'); t.objectStore('files').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); }); };
  const idbGet = async k => { const d = await idb(); return new Promise((res, rej) => { const r = d.transaction('files').objectStore('files').get(k); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); };
  const blobUrls = {};

  const api = {
    mode: 'local',
    async getUser() { return localStorage.getItem('classlive:login') ? USER : null; },
    async signIn() { localStorage.setItem('classlive:login', '1'); return USER; },
    async signUp() { localStorage.setItem('classlive:login', '1'); return USER; },
    async signOut() { localStorage.removeItem('classlive:login'); },

    async listLectures() { return delay(db().lectures.slice().sort((a, b) => b.updated_at - a.updated_at)); },
    async getLecture(id) { return delay(db().lectures.find(l => l.id === id) || null); },
    async saveLecture(l) {
      return delay(tx(d => {
        const t = now();
        if (!l.id) { l = { ...l, id: uid(), created_at: t }; d.lectures.push(l); }
        const i = d.lectures.findIndex(x => x.id === l.id);
        d.lectures[i] = { ...d.lectures[i], ...l, updated_at: t };
        return d.lectures[i];
      }));
    },
    async deleteLecture(id) { tx(d => { d.lectures = d.lectures.filter(l => l.id !== id); }); },
    // chế độ thử không có Thùng rác: xoá luôn
    async trashSessions(ss) { const x = new Set(ss.map(s => s.id)); tx(d => { d.sessions = d.sessions.filter(s => !x.has(s.id)); for (const k of ['questions', 'participants', 'answers']) d[k] = d[k].filter(r => !x.has(r.session_id)); }); },
    async trashLectures(gs) { for (const g of gs) for (const id of g.ids) await api.deleteLecture(id); },
    async trashSlide() {}, async trashFolder() {},
    // chế độ thử: ảnh nằm ngay trong bài (dạng data:), không cần cất riêng
    async uploadImage(blob) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(blob); }); },
    async cleanImages() {},
    async getCauHinh(k) { try { return JSON.parse(localStorage.getItem('classlive:cauhinh:' + k)); } catch (e) { return null; } },
    async setCauHinh(k, v) { localStorage.setItem('classlive:cauhinh:' + k, JSON.stringify(v)); },
    async uploadPdf(file) { const k = 'pdf-' + uid(); await idbPut(k, file); return 'idb:' + k; },
    async pdfUrl(src) {
      if (!src.startsWith('idb:')) return src;
      if (!blobUrls[src]) { const b = await idbGet(src.slice(4)); if (!b) throw err('Không tìm thấy tệp PDF trong máy này'); blobUrls[src] = URL.createObjectURL(b); }
      return blobUrls[src];
    },

    async createSession({ lecture_id, title, items, questions, settings }) {
      return delay(tx(d => {
        let code;
        do code = String(Math.floor(Math.random() * 1e6)).padStart(6, '0'); while (d.sessions.some(s => s.join_code === code && s.status !== 'ended'));
        const s = { id: uid(), owner: USER.id, lecture_id, title, join_code: code, items, settings: settings || {}, status: 'lobby',
          current_slide: 0, slide: {}, active_question_id: null, question_status: 'none', question: null, reveal: null, rev: 0, created_at: now() };
        d.sessions.push(s);
        questions.forEach((q, i) => d.questions.push({ session_id: s.id, qid: q.id, body: { q: q.q, o: q.o, why: q.why || '', img: q.img || '' }, answer: q.a, points: q.points ?? 10, time_limit: q.time || 0, ord: i }));
        return { id: s.id, join_code: code };
      }));
    },
    async listSessions() {
      const d = db(), cnt = {};
      d.participants.forEach(p => { if (p.lop) { const c = cnt[p.session_id] = cnt[p.session_id] || {}; c[p.lop] = (c[p.lop] || 0) + 1; } });
      return delay(d.sessions.slice().sort((a, b) => b.created_at - a.created_at).map(s => ({ ...s, lops: cnt[s.id] || {}, note: (s.settings && s.settings.note) || '' })));
    },
    async loadSession(id) {
      const d = db(), s = sess(d, id);
      if (!s) throw err('Không tìm thấy phiên');
      return { session: s, questions: d.questions.filter(q => q.session_id === id).sort((a, b) => a.ord - b.ord),
        participants: d.participants.filter(p => p.session_id === id), answers: d.answers.filter(a => a.session_id === id) };
    },
    async update(id, patch) {
      const r = tx(d => {
        const s = sess(d, id), old = s.status;
        if (s.status !== 'ended' && ['lobby', 'live', 'paused'].includes(patch.status)) s.status = patch.status;
        if (s.settings.mode === 'self' && s.status === 'live') {   // tự chơi: mở mọi câu; tiếp tục sau tạm dừng thì tính lại giờ câu đang làm
          d.questions.filter(q => q.session_id === id && !q.opened_at).forEach(q => q.opened_at = now());
          if (old === 'paused') d.participants.filter(p => p.session_id === id && p.self_at).forEach(p => p.self_at = now());
        }
        if (patch.idx != null) s.current_slide = patch.idx;
        if (patch.slide) s.slide = patch.slide;
        if (patch.settings) s.settings = { ...s.settings, ...patch.settings };
        if (patch.clearQuestion && s.question_status !== 'open') { s.question_status = 'none'; s.active_question_id = null; s.question = null; s.reveal = null; }
        touch(s); return pub(s);
      });
      emit({ sid: id, kind: 'state', state: r }); return r;
    },
    async addQuestion(id, q) {
      tx(d => {
        const ex = d.questions.find(x => x.session_id === id && x.qid === q.id);
        const row = { session_id: id, qid: q.id, body: { q: q.q, o: q.o, why: q.why || '', img: q.img || '' }, answer: q.a, points: q.points ?? 10, time_limit: q.time || 0, ord: d.questions.length };
        if (!ex) d.questions.push(row); else if (!ex.opened_at) Object.assign(ex, row, { ord: ex.ord });
      });
    },
    async openQuestion(id, qid) {
      const r = tx(d => {
        const s = sess(d, id);
        if (s.status === 'ended') throw err('Phiên đã kết thúc');
        if (s.question_status === 'open' && s.active_question_id !== qid) { const o = d.questions.find(x => x.session_id === id && x.qid === s.active_question_id); if (o) o.closed_at = now(); }
        const v = d.questions.find(x => x.session_id === id && x.qid === qid);
        if (!v) throw err('Không tìm thấy câu hỏi');
        v.opened_at = now(); v.closes_at = v.time_limit > 0 ? now() + v.time_limit * 1000 : null; v.closed_at = null;
        Object.assign(s, { active_question_id: qid, question_status: 'open', reveal: null,
          question: { id: qid, q: v.body.q, o: v.body.o, img: v.body.img || '', points: v.points, time: v.time_limit, opened_at: v.opened_at, closes_at: v.closes_at } });
        touch(s); return pub(s);
      });
      emit({ sid: id, kind: 'state', state: r }); return r;
    },
    async closeQuestion(id, showAnswer, showStats) {
      tx(d => {
        const s = sess(d, id);
        if (s.active_question_id && s.question_status === 'open') {
          const v = d.questions.find(x => x.session_id === id && x.qid === s.active_question_id); v.closed_at = now();
          s.question_status = 'closed'; touch(s);
        }
      });
      return api.reveal(id, showAnswer, showStats);
    },
    async reveal(id, showAnswer, showStats) {
      const r = tx(d => {
        const s = sess(d, id); let rv = null;
        if (s.active_question_id && (showAnswer || showStats)) {
          const v = d.questions.find(x => x.session_id === id && x.qid === s.active_question_id);
          rv = { qid: v.qid };
          if (showAnswer) Object.assign(rv, { a: v.answer, why: v.body.why });
          if (showStats) { const st = [0, 0, 0, 0]; d.answers.filter(a => a.session_id === id && a.qid === v.qid).forEach(a => st[a.choice]++); rv.stats = st; }
        }
        s.reveal = rv; touch(s); return pub(s);
      });
      emit({ sid: id, kind: 'state', state: r }); return r;
    },
    async endSession(id) {
      const r = tx(d => {
        const s = sess(d, id);
        d.questions.filter(q => q.session_id === id && q.opened_at && !q.closed_at).forEach(q => q.closed_at = now());
        s.status = 'ended'; s.ended_at = now(); if (s.question_status === 'open') s.question_status = 'closed';
        touch(s); return pub(s);
      });
      emit({ sid: id, kind: 'state', state: r }); return r;
    },
    async removeParticipant(id, pid) { tx(d => { d.participants = d.participants.filter(p => p.id !== pid); d.answers = d.answers.filter(a => a.participant_id !== pid); }); emit({ sid: id, kind: 'people' }); },
    watchSession(id, cb) { const f = m => { if (m.sid === id && (m.kind === 'people' || m.kind === 'answer')) cb(m); }; listeners.add(f); return () => listeners.delete(f); },
    broadcast() {},
    // khu vườn chờ: học sinh dắt bạn đồng hành → màn hình giáo viên
    gardenSend(sid, m) { if (bc) bc.postMessage({ sid, kind: 'g', m }); },
    gardenWatch(sid, cb) { const f = x => { if (x.sid === sid && x.kind === 'g') cb(x.m); }; listeners.add(f); return () => listeners.delete(f); },

    // ----- học sinh -----
    async join(code, name, lop, token, pet) {
      const L = String(lop || '').replace(/\s+/g, '').toUpperCase().slice(0, 20), PT = String(pet || '').replace(/[^a-z0-9_]/g, '').slice(0, 20);
      const r = tx(d => {
        const s = d.sessions.filter(x => x.join_code === String(code).trim() && x.status !== 'ended').pop();
        if (!s) throw err('Không tìm thấy phòng với mã này');
        let p = token && d.participants.find(x => x.token === token && x.session_id === s.id);
        if (!p) {
          const nm = String(name || '').replace(/\s+/g, ' ').trim();
          if (!nm || nm.length > 60) throw err('Tên không hợp lệ');
          p = d.participants.find(x => x.session_id === s.id && x.name.toLowerCase() === nm.toLowerCase());
          if (p && p.last_seen > now() - 45000) throw err('Tên này đang có trong phòng. Em thêm lớp hoặc mã học sinh vào sau tên nhé');
          if (!p) { p = { id: uid(), session_id: s.id, name: nm, lop: L, pet: PT, token: uid(), joined_at: now(), last_seen: now() }; d.participants.push(p); }
          else { if (L) p.lop = L; if (!p.pet) p.pet = PT; }   // vào lại: giữ bạn đồng hành cũ
        }
        p.last_seen = now();
        return { session_id: s.id, participant_id: p.id, token: p.token, name: p.name, lop: p.lop || '', pet: p.pet || '', code: s.join_code };
      });
      emit({ sid: r.session_id, kind: 'people' }); return r;
    },
    async state(token) {
      return tx(d => {
        const p = d.participants.find(x => x.token === token); if (!p) throw err('Em chưa vào phòng');
        p.last_seen = now();
        const s = sess(d, p.session_id), mine = {};
        d.answers.filter(a => a.participant_id === p.id).forEach(a => mine[a.qid] = a.choice);
        const qs = d.questions.filter(q => q.session_id === s.id), nq = Math.max(qs.length, s.items.filter(x => x.type === 'quiz').length);
        const nc = d.answers.filter(a => a.participant_id === p.id && a.correct && (qs.find(q => q.qid === a.qid) || {}).closed_at).length;
        const r = { ...pub(s), nq, me: { id: p.id, name: p.name, lop: p.lop || '', pet: p.pet || '', answers: mine, nc } };
        if (s.status === 'lobby') r.people = d.participants.filter(x => x.session_id === s.id).sort((a, b) => a.joined_at - b.joined_at).map(x => ({ n: x.name, p: x.pet || '', m: x.id === p.id }));
        return r;
      });
    },
    async answer(token, qid, choice, clientMs) {
      const r = tx(d => {
        const p = d.participants.find(x => x.token === token); if (!p) return { ok: false, reason: 'Em chưa vào phòng' };
        const s = sess(d, p.session_id), v = d.questions.find(x => x.session_id === s.id && x.qid === qid);
        if (s.settings.mode === 'self') return { ok: false, reason: 'Phòng đang ở chế độ tự chơi' };
        if (!v || !v.opened_at) return { ok: false, reason: 'Câu hỏi chưa mở' };
        if (d.answers.some(a => a.participant_id === p.id && a.qid === qid)) return { ok: true, already: true };
        let ms = Math.max(0, now() - v.opened_at);
        if (clientMs != null && clientMs >= 0) ms = Math.min(ms, clientMs + 2000);
        if (v.time_limit > 0 && ms > v.time_limit * 1000 + 1500) return { ok: false, reason: 'Hết giờ' };
        if (v.closed_at && (now() > v.closed_at + 20000 || clientMs == null || ms > v.closed_at - v.opened_at + 1500)) return { ok: false, reason: 'Câu hỏi đã đóng' };
        const ok = choice === v.answer;
        let pts = 0;
        if (ok) { pts = v.points; if (s.settings.speed) { const lim = v.time_limit > 0 ? v.time_limit * 1000 : 30000; pts = Math.round(v.points * (1 - 0.5 * Math.min(1, ms / lim))); } }
        d.answers.push({ id: uid(), session_id: s.id, participant_id: p.id, qid, choice, correct: ok, points: pts, ms, created_at: now() });
        return { ok: true, already: false, sid: s.id };
      });
      if (r.sid) emit({ sid: r.sid, kind: 'answer' });
      return r;
    },
    // ----- học sinh tự chơi (giống cl_self / cl_self_answer trong supabase.sql) -----
    async version() { return 4; },
    async selfState(token) {
      return tx(d => {
        const p = d.participants.find(x => x.token === token); if (!p) throw err('Em chưa vào phòng');
        p.last_seen = now(); p.self_idx = p.self_idx || 0;
        const s = sess(d, p.session_id), qs = d.questions.filter(q => q.session_id === s.id).sort((a, b) => a.ord - b.ord);
        const mine = d.answers.filter(a => a.participant_id === p.id);
        if (s.status === 'live') while (p.self_idx < qs.length && mine.some(a => a.qid === qs[p.self_idx].qid)) { p.self_idx++; p.self_qid = null; p.self_at = null; }
        const r = { status: s.status, idx: p.self_idx, total: qs.length, nc: mine.filter(a => a.correct).length, na: mine.length, now: now() };
        if (s.status === 'live' && p.self_idx < qs.length) {
          const v = qs[p.self_idx];
          if (p.self_qid !== v.qid || !p.self_at) { p.self_qid = v.qid; p.self_at = now(); }
          r.question = { id: v.qid, q: v.body.q, o: v.body.o, img: v.body.img || '', points: v.points, time: v.time_limit, started_at: p.self_at, closes_at: v.time_limit > 0 ? p.self_at + v.time_limit * 1000 : null };
        }
        return r;
      });
    },
    async selfAnswer(token, qid, choice, clientMs) {
      const r = tx(d => {
        const p = d.participants.find(x => x.token === token); if (!p) return { ok: false, reason: 'Em chưa vào phòng' };
        const s = sess(d, p.session_id), v = d.questions.find(x => x.session_id === s.id && x.qid === qid);
        if (!v) return { ok: false, reason: 'Không tìm thấy câu hỏi' };
        const show = s.settings.showAnswer !== false, ans = o => show ? { ...o, a: v.answer, why: v.body.why } : o;
        const a = d.answers.find(x => x.participant_id === p.id && x.qid === qid);
        if (a) { if (p.self_qid === qid) { p.self_idx++; p.self_qid = null; p.self_at = null; } return ans({ ok: true, already: true, correct: a.correct, points: a.points, choice: a.choice }); }
        // chế độ thử: nhiều tab cùng ghi một chỗ có thể làm mất dấu câu đang làm – nhận lại theo vị trí câu
        const qs = d.questions.filter(q => q.session_id === s.id).sort((x, y) => x.ord - y.ord);
        if (p.self_qid !== qid && qs[p.self_idx || 0] && qs[p.self_idx || 0].qid === qid) { p.self_qid = qid; p.self_at = p.self_at || now() - (clientMs || 0); }
        if (p.self_qid !== qid) return { ok: false, stale: true, reason: 'Câu hỏi đã qua' };
        if (s.status !== 'live') return { ok: false, reason: s.status === 'paused' ? 'Cô đang tạm dừng' : 'Phiên chưa bắt đầu hoặc đã kết thúc' };
        let ms = Math.max(0, now() - p.self_at);
        if (clientMs != null && clientMs >= 0) ms = Math.min(ms, clientMs + 2000);
        let to = false, ok = false, pts = 0;
        if (choice == null || (v.time_limit > 0 && ms > v.time_limit * 1000 + 2500)) to = true;
        else {
          ok = choice === v.answer;
          if (ok) { pts = v.points; if (s.settings.speed) { const lim = v.time_limit > 0 ? v.time_limit * 1000 : 30000; pts = Math.round(v.points * (1 - 0.5 * Math.min(1, ms / lim))); } }
          d.answers.push({ id: uid(), session_id: s.id, participant_id: p.id, qid, choice, correct: ok, points: pts, ms, created_at: now() });
        }
        p.self_idx++; p.self_qid = null; p.self_at = null;
        return { ...ans({ ok: true, timeout: to, correct: ok, points: pts, choice: to ? null : choice }), sid: s.id };
      });
      if (r.sid) { emit({ sid: r.sid, kind: 'answer' }); delete r.sid; }
      return r;
    },
    async myResult(token) {
      const d = db(), p = d.participants.find(x => x.token === token); if (!p) throw err('Em chưa vào phòng');
      const s = sess(d, p.session_id); if (s.status !== 'ended') throw err('Phiên chưa kết thúc');
      const tot = pid => d.answers.filter(a => a.participant_id === pid).reduce((x, a) => x + a.points, 0);
      const me = tot(p.id), ps = d.participants.filter(x => x.session_id === s.id);
      const details = d.questions.filter(q => q.session_id === s.id && q.opened_at).sort((a, b) => a.ord - b.ord).map(q => {
        const a = d.answers.find(x => x.participant_id === p.id && x.qid === q.qid);
        return { qid: q.qid, q: q.body.q, o: q.body.o, a: q.answer, choice: a ? a.choice : null, correct: !!(a && a.correct), points: a ? a.points : 0, max: q.points };
      });
      return { name: p.name, lop: p.lop || '', title: s.title, total: me, rank: ps.filter(x => tot(x.id) > me).length + 1, of: ps.length, details, survey: !!p.sv_at };
    },
    async survey(token, fun, smooth, note) {
      return delay(tx(d => {
        const p = d.participants.find(x => x.token === token); if (!p) throw err('Em chưa vào phòng');
        const lv = v => v >= 1 && v <= 4 ? v : null;
        Object.assign(p, { sv_fun: lv(fun), sv_smooth: lv(smooth), sv_note: String(note || '').trim().slice(0, 1000) || null, sv_at: now() });
        return { ok: true };
      }));
    },
    listen(sid, cb) { const f = m => { if (m.sid === sid && m.kind === 'state') cb(m.state); }; listeners.add(f); return () => listeners.delete(f); }
  };
  return api;
}

/* =====================================================================
   CHẾ ĐỘ THẬT (Supabase)
   ===================================================================== */
async function cloudStore() {
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  const sb = createClient(CFG.url, CFG.anonKey, { realtime: { params: { eventsPerSecond: 20 } } });
  const ok = ({ data, error }) => { if (error) { const e = err(error.message || String(error)); throw e; } return data; };
  const rpc = async (f, a) => ok(await sb.rpc(f, a));
  const chans = {}, gch = {};
  const chan = sid => {
    if (!chans[sid]) {
      const c = sb.channel('cl-' + sid, { config: { broadcast: { self: false, ack: false } } });
      chans[sid] = { c, subs: new Set(), ready: new Promise(res => {
        c.on('broadcast', { event: 'state' }, m => chans[sid].subs.forEach(f => f(m.payload)));
        c.subscribe(st => { if (st === 'SUBSCRIBED') res(); });
      }) };
    }
    return chans[sid];
  };
  const toMs = t => t ? new Date(t).getTime() : null;
  // Thùng rác chung (../assets/js/thungrac.js): phiên / bài đã xoá vẫn còn trong bảng, chỉ ẩn khỏi danh sách cho tới khi xoá hẳn
  const TR = window.ThungRac; if (TR) TR.dungKhach(() => sb);
  const anDi = loai => TR ? TR.idAn(loai).catch(() => new Set()) : Promise.resolve(new Set());
  const api = {
    mode: 'cloud', sb,
    async getUser() { const { data } = await sb.auth.getSession(); return data.session ? data.session.user : null; },
    async signIn(email, pw) { return ok(await sb.auth.signInWithPassword({ email, password: pw })).user; },
    async signUp(email, pw) { const d = ok(await sb.auth.signUp({ email, password: pw })); if (!d.session) throw err('Đã tạo tài khoản. Hãy mở email để xác nhận rồi đăng nhập.'); return d.user; },
    async signOut() { await sb.auth.signOut(); },

    async listLectures() { const an = await anDi('cl-bai'); return ok(await sb.from('lectures').select('*').order('updated_at', { ascending: false })).filter(l => !an.has(l.id)).map(l => ({ ...l, updated_at: toMs(l.updated_at) })); },
    async getLecture(id) { const r = ok(await sb.from('lectures').select('*').eq('id', id).maybeSingle()); return r; },
    async saveLecture(l) {
      const row = { title: l.title, items: l.items };
      const r = l.id ? ok(await sb.from('lectures').update(row).eq('id', l.id).select().single()) : ok(await sb.from('lectures').insert(row).select().single());
      return r;
    },
    async deleteLecture(id) {
      const l = await api.getLecture(id).catch(() => null);
      ok(await sb.from('lectures').delete().eq('id', id));
      if (l) await api.cleanImages((l.items || []).map(i => i && i.img).filter(Boolean)).catch(e => console.warn('Chưa xoá được ảnh', e));
    },
    // vào Thùng rác chung (giữ 90 ngày)
    async trashSessions(ss) {
      for (const s of ss) if (s.status !== 'ended') await api.endSession(s.id);   // phiên đang mở: kết thúc trước
      await TR.them(ss.map(s => ({ loai: 'cl-phien', ten: s.title, phu: s.phu || '', ids: [s.id] })));
    },
    async trashLectures(gs) { await TR.them(gs.map(g => ({ loai: 'cl-bai', ten: g.title, phu: g.phu || '', ids: g.ids }))); },
    async trashSlide(bai, slide, vt, ten) { await TR.them({ loai: 'cl-slide', ten, phu: 'Trong bài: ' + bai.title, du: { bai: bai.id, slide, vt } }); },
    async trashFolder(f) { await TR.them({ loai: 'thumuc', ten: f.ten, phu: 'ClassLive', du: { khoa: 'classlive', tm: f } }); },
    // ảnh câu hỏi / trang chữ: cất vào kho tệp (cùng chỗ với PDF), bài chỉ giữ đường link
    async uploadImage(blob) {
      const u = await api.getUser(), ext = blob.type === 'image/webp' ? 'webp' : 'jpg', path = `${u.id}/anh/${uid()}.${ext}`;
      ok(await sb.storage.from('slides').upload(path, blob, { contentType: blob.type, cacheControl: '31536000' }));
      return sb.storage.from('slides').getPublicUrl(path).data.publicUrl;
    },
    // xoá các ảnh không còn bài giảng nào dùng (ảnh do ClassLive cất, trong thư mục của cô)
    async cleanImages(urls) {
      const u = await api.getUser(); if (!u || !urls || !urls.length) return;
      const mark = '/object/public/slides/' + u.id + '/anh/';
      const mine = [...new Set(urls.filter(x => typeof x === 'string' && x.includes(mark)))];
      if (!mine.length) return;
      const used = new Set();
      ok(await sb.from('lectures').select('items')).forEach(l => (l.items || []).forEach(i => i && i.img && used.add(i.img)));
      const del = mine.filter(x => !used.has(x)).map(x => x.split('/object/public/slides/')[1]);
      if (del.length) ok(await sb.storage.from('slides').remove(del));
    },
    // thư mục của cô: lưu chung dòng cấu hình với SlideBox (ts_decks, nguon = 'cauhinh-thumuc'); chưa có bảng thì giữ trên máy
    async getCauHinh(k) {
      const may = (() => { try { return JSON.parse(localStorage.getItem('classlive:cauhinh:' + k)); } catch (e) { return null; } })();
      try { const { data: ss } = await sb.auth.getSession(); if (!ss.session) return may; const r = ok(await sb.from('ts_decks').select('deck').eq('owner', ss.session.user.id).eq('nguon', 'cauhinh-thumuc').order('created_at').limit(1)); const m = r[0] && r[0].deck[k]; return m && (!may || (m.sua || 0) >= (may.sua || 0)) ? m : may; } catch (e) { return may; }
    },
    async setCauHinh(k, v) {
      localStorage.setItem('classlive:cauhinh:' + k, JSON.stringify(v));
      try {
        const { data: ss } = await sb.auth.getSession(); if (!ss.session) return;
        const r = ok(await sb.from('ts_decks').select('id,deck').eq('owner', ss.session.user.id).eq('nguon', 'cauhinh-thumuc').order('created_at').limit(1));
        if (r[0]) { r[0].deck[k] = v; ok(await sb.from('ts_decks').update({ deck: r[0].deck }).eq('id', r[0].id)); }
        else ok(await sb.from('ts_decks').insert({ title: '⚙ Thư mục SlideBox / ClassLive (máy tự dùng, cô đừng xoá)', so_slide: 0, nguon: 'cauhinh-thumuc', deck: { slides: [], [k]: v } }));
      } catch (e) { console.warn('Chưa lưu thư mục lên mạng', e); }
    },
    async uploadPdf(file) {
      const u = await api.getUser(), path = `${u.id}/${uid()}.pdf`;
      ok(await sb.storage.from('slides').upload(path, file, { contentType: 'application/pdf', cacheControl: '31536000' }));
      return sb.storage.from('slides').getPublicUrl(path).data.publicUrl;
    },
    async pdfUrl(src) { return src; },

    async createSession(o) { return rpc('cl_create_session', { p_lecture: o.lecture_id || null, p_title: o.title, p_items: o.items, p_questions: o.questions, p_settings: o.settings }); },
    async listSessions() {
      const an = await anDi('cl-phien');
      const ss = ok(await sb.from('sessions').select('id,title,join_code,status,created_at,ended_at,lecture_id,settings').order('created_at', { ascending: false }).limit(Math.min(1000, 100 + an.size))).filter(s => !an.has(s.id)).slice(0, 100);
      // lớp của học sinh trong từng phiên (đọc từng trang 1000 dòng)
      const cnt = {}, ids = ss.map(s => s.id);
      for (let i = 0; ids.length && i < 20000; i += 1000) {
        const r = await sb.from('participants').select('session_id,lop').in('session_id', ids).range(i, i + 999);
        if (r.error) break;
        r.data.forEach(p => { if (p.lop) { const c = cnt[p.session_id] = cnt[p.session_id] || {}; c[p.lop] = (c[p.lop] || 0) + 1; } });
        if (r.data.length < 1000) break;
      }
      return ss.map(s => ({ ...s, created_at: toMs(s.created_at), lops: cnt[s.id] || {}, note: (s.settings && s.settings.note) || '' }));
    },
    async loadSession(id) {
      const [s, q, p, a] = await Promise.all([
        sb.from('sessions').select('*').eq('id', id).single(),
        sb.from('session_questions').select('*').eq('session_id', id).order('ord'),
        sb.from('participants').select('id,session_id,name,lop,pet,self_idx,joined_at,last_seen,sv_fun,sv_smooth,sv_note,sv_at').eq('session_id', id)
          .then(r => r.error ? sb.from('participants').select('id,session_id,name,lop,pet,self_idx,joined_at,last_seen').eq('session_id', id) : r)   // khi chưa có cột khảo sát
          .then(r => r.error ? sb.from('participants').select('id,session_id,name,lop,pet,joined_at,last_seen').eq('session_id', id) : r)   // khi chưa có cột self_idx
          .then(r => r.error ? sb.from('participants').select('id,session_id,name,lop,joined_at,last_seen').eq('session_id', id) : r),   // khi chưa có cột pet
        sb.from('answers').select('*').eq('session_id', id)]);
      const fq = r => ({ ...r, opened_at: toMs(r.opened_at), closes_at: toMs(r.closes_at), closed_at: toMs(r.closed_at) });
      return { session: ok(s), questions: ok(q).map(fq), participants: ok(p).map(r => ({ ...r, last_seen: toMs(r.last_seen), joined_at: toMs(r.joined_at) })), answers: ok(a) };
    },
    async update(id, patch) { const r = await rpc('cl_update', { p_sid: id, p_patch: patch }); api.broadcast(id, r); return r; },
    async addQuestion(id, q) { await rpc('cl_add_question', { p_sid: id, p_q: q }); },
    async openQuestion(id, qid) { const r = await rpc('cl_open_question', { p_sid: id, p_qid: qid }); api.broadcast(id, r); return r; },
    async closeQuestion(id, a, st) { const r = await rpc('cl_close_question', { p_sid: id, p_reveal: !!a, p_stats: !!st }); api.broadcast(id, r); return r; },
    async reveal(id, a, st) { const r = await rpc('cl_reveal', { p_sid: id, p_answer: !!a, p_stats: !!st }); api.broadcast(id, r); return r; },
    async endSession(id) { const r = await rpc('cl_end', { p_sid: id }); api.broadcast(id, r); return r; },
    async removeParticipant(id, pid) { ok(await sb.from('participants').delete().eq('id', pid)); },
    watchSession(id, cb) {
      const c = sb.channel('gv-' + id)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'participants', filter: 'session_id=eq.' + id }, () => cb({ kind: 'people' }))
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'answers', filter: 'session_id=eq.' + id }, () => cb({ kind: 'answer' }))
        .subscribe();
      chan(id);   // kênh phát trạng thái cho học sinh
      return () => sb.removeChannel(c);
    },
    // khu vườn chờ: học sinh chỉ gửi (không nhận của nhau) để tiết kiệm tin nhắn; chỉ giáo viên nhận
    gardenSend(sid, m) {
      const c = gch[sid] || (gch[sid] = sb.channel('clg-' + sid));
      try { Promise.resolve(c.httpSend ? c.httpSend('g', m) : c.send({ type: 'broadcast', event: 'g', payload: m })).catch(() => {}); } catch (e) {}
    },
    gardenWatch(sid, cb) {
      const c = sb.channel('clg-' + sid, { config: { broadcast: { self: false, ack: false } } }).on('broadcast', { event: 'g' }, m => cb(m.payload)).subscribe();
      return () => sb.removeChannel(c);
    },
    async broadcast(id, state) { const ch = chan(id); await ch.ready; ch.c.send({ type: 'broadcast', event: 'state', payload: state }); },

    async join(code, name, lop, token, pet) {
      const a = { p_code: String(code).trim(), p_name: name || '', p_lop: lop || '', p_token: token || null };
      try { return await rpc('cl_join', { ...a, p_pet: pet || '' }); }
      catch (e) { if (/cl_join|function|schema cache/i.test(e.message)) return rpc('cl_join', a); throw e; }   // máy chủ chưa cập nhật supabase.sql mới
    },
    async state(token) { return rpc('cl_state', { p_token: token }); },
    async answer(token, qid, choice, ms) { return rpc('cl_answer', { p_token: token, p_qid: qid, p_choice: choice, p_client_ms: ms == null ? null : Math.round(ms) }); },
    async myResult(token) { return rpc('cl_my_result', { p_token: token }); },
    async survey(token, fun, smooth, note) { return rpc('cl_survey', { p_token: token, p_fun: fun, p_smooth: smooth, p_note: note || '' }); },
    async version() { try { return await rpc('cl_version', {}); } catch (e) { return 1; } },
    async selfState(token) { return rpc('cl_self', { p_token: token }); },
    async selfAnswer(token, qid, choice, ms) { return rpc('cl_self_answer', { p_token: token, p_qid: qid, p_choice: choice, p_client_ms: ms == null ? null : Math.round(ms) }); },
    listen(sid, cb) { const ch = chan(sid); ch.subs.add(cb); return () => ch.subs.delete(cb); }
  };
  return api;
}

export const Store = MODE === 'cloud' ? await cloudStore() : localStore();
