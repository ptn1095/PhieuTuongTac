// KHO "BÀI ĐANG LÀM": lưu bài trên Supabase (cùng dự án, cùng tài khoản với ClassLive), mở được ở máy khác.
(function () {
  'use strict';
  const CFG = window.CLASSLIVE || {};
  let sb = null, loading = null;
  const loi = (m, code) => Object.assign(new Error(m), { code });
  const msg = e => ((e && [e.message, e.details, e.hint, e.code].filter(Boolean).join(' ')) || '');
  const chuaCaiDat = e => /schema cache|does not exist|could not find the table|PGRST205|PGRST204|42P01|42703/i.test(msg(e));
  const chuaQuyen = e => /permission denied|42501/i.test(msg(e)) && !/row-level security/i.test(msg(e));
  async function init() {
    if (sb) return sb;
    if (!CFG.url || !CFG.anonKey) throw loi('Chưa cấu hình Supabase', 'khongCo');
    if (!loading) loading = import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(({ createClient }) => (sb = createClient(CFG.url, CFG.anonKey)));
    return loading;
  }
  const ok = ({ data, error }) => {
    if (error) { if (chuaCaiDat(error)) throw loi('Máy chủ chưa có chỗ lưu bài', 'chuaCaiDat'); if (chuaQuyen(error)) throw loi('Chỗ lưu bài chưa được cấp quyền', 'chuaCaiDat'); throw loi(error.message || String(error)); }
    return data;
  };
  // thư mục, thùng rác… của cô: một dòng riêng trong ts_decks (nguon = CH), dùng chung cho SlideBox và ClassLive
  const CH = 'cauhinh-thumuc';
  async function dongCH() { const { data: ss } = await sb.auth.getSession(); if (!ss.session) return null; const r = ok(await sb.from('ts_decks').select('id,deck').eq('owner', ss.session.user.id).eq('nguon', CH).order('created_at').limit(1)); return { uid: ss.session.user.id, r: r[0] || null }; }
  const api = {
    async client() { return init(); },   // máy khách Supabase dùng chung (Sản phẩm học sinh…)
    async phien() { await init(); const { data: ss } = await sb.auth.getSession(); return ss.session ? { token: ss.session.access_token, uid: ss.session.user.id } : null; },
    async layCauHinh(khoa) { await init(); const d = await dongCH(); return d && d.r ? d.r.deck[khoa] || null : null; },
    async luuCauHinh(khoa, gt) {
      await init(); const d = await dongCH(); if (!d) return false;
      if (d.r) { d.r.deck[khoa] = gt; ok(await sb.from('ts_decks').update({ deck: d.r.deck }).eq('id', d.r.id)); }
      else ok(await sb.from('ts_decks').insert({ title: '⚙ Thư mục SlideBox / ClassLive (máy tự dùng, cô đừng xoá)', so_slide: 0, nguon: CH, deck: { slides: [], [khoa]: gt } }));
      return true;
    },
    // dòng CÔNG KHAI (ai có link cũng đọc được, không cần đăng nhập): vd Đảo Scratch – mục "Cho học sinh xem" (nguon = 'daoscratch-hs').
    // Trả về id dòng (dùng làm link cho học sinh). Không hiện trong danh sách bài của SlideBox / Kế hoạch.
    async ghiCongKhai(nguon, tieuDe, duLieu) {
      await init(); const { data: ss } = await sb.auth.getSession(); if (!ss.session) throw loi('Cô đăng nhập trước nhé.');
      const r = ok(await sb.from('ts_decks').select('id').eq('owner', ss.session.user.id).eq('nguon', nguon).order('created_at').limit(1));
      const deck = { slides: [], congkhai: duLieu };
      if (r[0]) { ok(await sb.from('ts_decks').update({ deck, cong_khai: true }).eq('id', r[0].id)); return r[0].id; }
      return ok(await sb.from('ts_decks').insert({ title: tieuDe, so_slide: 0, nguon, deck, cong_khai: true }).select('id').single()).id;
    },
    async xoaTep(urls) { await init(); const ps = (urls || []).map(u => (String(u).match(/\/object\/public\/slides\/(.+)$/) || [])[1]).filter(Boolean).map(decodeURIComponent); if (ps.length) ok(await sb.storage.from('slides').remove(ps)); },
    async user() { await init(); const { data } = await sb.auth.getSession(); return data.session ? data.session.user : null; },
    async dangNhap(email, mk) {
      await init();
      const { data, error } = await sb.auth.signInWithPassword({ email: String(email).trim(), password: mk });
      if (error) throw loi(/invalid/i.test(error.message) ? 'Email hoặc mật khẩu chưa đúng.' : error.message);
      return data.user;
    },
    async dangXuat() { await init(); await sb.auth.signOut(); },
    async ds() { await init(); const { data: ss } = await sb.auth.getSession(); const uid = ss.session && ss.session.user.id; let q = sb.from('ts_decks').select('id,title,theme,so_slide,nguon,downloaded_at,updated_at,created_at').not('nguon', 'in', '(' + CH + ',daoscratch-hs,thungrac)'); if (uid) q = q.eq('owner', uid); return ok(await q.order('updated_at', { ascending: false }).limit(200)); },
    async lay(id) { await init(); return ok(await sb.from('ts_decks').select('*').eq('id', id).maybeSingle()); },
    async luu(deck, theme) {
      await init();
      const row = { title: (deck.title || 'Bài mới').slice(0, 200), theme, so_slide: deck.slides.length, deck, nguon: deck.nguon || '' };
      if (deck.id) {
        const r = ok(await sb.from('ts_decks').update(row).eq('id', deck.id).select('id,updated_at'));
        if (r && r.length) return r[0];
        // bài đã bị xoá ở máy khác → lưu thành bài mới
        delete deck.id;
      }
      const r = ok(await sb.from('ts_decks').insert(row).select('id,updated_at').single());
      return r;
    },
    async doiTen(id, title) { await init(); ok(await sb.from('ts_decks').update({ title }).eq('id', id)); },
    async xoa(id) { await init(); ok(await sb.from('ts_decks').delete().eq('id', id)); },
    // đưa bài thành slide zoom cho học sinh (bản chụp riêng, sửa nháp sau không ảnh hưởng)
    async congKhai(id, zoom) { await init(); ok(await sb.from('ts_decks').update({ zoom, cong_khai: true }).eq('id', id)); },
    async goKhoi(id) { await init(); ok(await sb.from('ts_decks').update({ cong_khai: false }).eq('id', id)); },
    async trangThaiZoom(id) { await init(); return ok(await sb.from('ts_decks').select('cong_khai,zoom->info').eq('id', id).maybeSingle()); },
    // SlideBox: bài cô đã "Lưu vào SlideBox" (đánh dấu deck.slidebox = { nhom })
    async dsSlideBox() { await init(); const { data: ss } = await sb.auth.getSession(); if (!ss.session) return []; return ok(await sb.from('ts_decks').select('id,title,theme,so_slide,updated_at,sb:deck->slidebox').eq('owner', ss.session.user.id).not('deck->slidebox', 'is', null).order('updated_at', { ascending: false }).limit(300)); },
    async goSlideBox(id) { await init(); const r = ok(await sb.from('ts_decks').select('deck').eq('id', id).maybeSingle()); if (!r) return; delete r.deck.slidebox; ok(await sb.from('ts_decks').update({ deck: r.deck }).eq('id', id)); },
    // tải file gốc (PowerPoint…) lên kho tệp của cô, trả về link tải
    async taiTep(file, thuMuc) {
      await init(); const { data: ss } = await sb.auth.getSession(); if (!ss.session) throw loi('Cô đăng nhập trước nhé.');
      const ten = String(file.name || 'tep').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^\w.-]+/g, '-').replace(/-+/g, '-').slice(-80) || 'tep';
      const path = `${ss.session.user.id}/${thuMuc || 'slidebox'}/${Date.now().toString(36)}-${ten}`;
      const { error } = await sb.storage.from('slides').upload(path, file, { contentType: file.type || 'application/octet-stream', cacheControl: '31536000' });
      if (error) throw loi(/exceed|too large|size/i.test(error.message) ? 'File quá lớn (tối đa khoảng 50 MB).' : error.message);
      return sb.storage.from('slides').getPublicUrl(path).data.publicUrl;
    },
    async daTai(id) { await init(); ok(await sb.from('ts_decks').update({ downloaded_at: new Date().toISOString() }).eq('id', id)); },
  };
  window.TS_KHO = api;
})();
