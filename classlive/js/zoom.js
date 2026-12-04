// Dùng lại các bài giảng slide zoom sẵn có của cô (thư mục baigiang/ cùng trang web)
// ClassLive nhúng bài zoom vào khung, đọc / đặt bước đang xem để học sinh đi theo giáo viên.
export const ZOOM_ROOT = new URL('../baigiang/', location.href).href;

let catalogP = null;
export function zoomCatalog() {
  if (!catalogP) catalogP = (async () => {
    const ds = await (await fetch(ZOOM_ROOT + 'ds.json', { cache: 'no-cache' })).json();
    const out = [];
    for (const app of ds) {
      const g = { ten: app.ten, ic: app.ic || '🎬', mau: app.mau || '#6C5CE7', mon: app.mon || '', lessons: [] };
      if (app.ds) {
        try {
          const t = await (await fetch(ZOOM_ROOT + app.ds, { cache: 'no-cache' })).text();
          const list = JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1));
          list.forEach(x => g.lessons.push({ title: x.title || x.en || x.key, ic: x.ic || g.ic, url: ZOOM_ROOT + app.link + x.key + '/' }));
        } catch (e) { g.lessons.push({ title: app.ten, ic: g.ic, url: ZOOM_ROOT + app.link }); }
      } else g.lessons.push({ title: app.ten, ic: g.ic, url: ZOOM_ROOT + app.link });
      out.push(g);
    }
    return out;
  })().catch(e => { catalogP = null; throw e; });
  return catalogP;
}

const CSS_ALL = `.hlink,[data-act="calc"],[data-act="cert"],[data-act="app"],[data-act="redo"]{display:none!important}
.frame .opt{pointer-events:none!important}`;
const CSS_STUDENT = `#hud,#certBox,#say,#bit{display:none!important} #stage{cursor:default!important}`;

// chờ bài zoom chạy xong
function ready(w, ms = 15000) {
  const t0 = Date.now();
  return new Promise((res, rej) => {
    (function chk() {
      let okk = false;
      try { okk = w.eval("typeof go==='function' && typeof PATH!=='undefined' && PATH.length>1"); } catch (e) {}
      if (okk) return res();
      if (Date.now() - t0 > ms) return rej(new Error('Không mở được bài giảng zoom'));
      setTimeout(chk, 120);
    })();
  });
}

// đọc toàn bộ câu đố của bài zoom (để nhập thành câu hỏi Live)
export async function readZoomQuizzes(url) {
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;left:-9999px;top:0;width:1200px;height:700px;opacity:0';
  f.src = url; document.body.appendChild(f);
  try {
    await new Promise(r => f.onload = r); await ready(f.contentWindow);
    return f.contentWindow.eval(`PATH.filter(id=>QUIZ[id]).map(id=>({frame:id,q:QUIZ[id].q.q,o:QUIZ[id].q.o.slice(0,4),a:QUIZ[id].q.a,why:QUIZ[id].q.why||''}))`)
      .map(x => ({ ...x, q: String(x.q).replace(/<[^>]+>/g, ''), o: x.o.map(o => String(o).replace(/<[^>]+>/g, '')) }));
  } finally { f.remove(); }
}

// gắn bài zoom vào khung; role 'teacher' (điều khiển) hoặc 'student' (chỉ xem, đi theo cô)
export function mountZoom(box, url, { role, onState, initial } = {}) {
  const f = document.createElement('iframe');
  f.className = 'zoomframe'; f.src = url; f.allow = 'fullscreen; autoplay';
  box.appendChild(f);
  let w = null, last = '', timer = null, pending = initial || null, alive = true, fit = () => {}, rt = null;
  const cleanup = [];
  if (role === 'student') { const sh = document.createElement('div'); sh.className = 'zoomshield'; box.appendChild(sh); }
  const ev = s => { try { return w.eval(s); } catch (e) { return undefined; } };
  const read = () => ev(`(function(){var f=FR[curId],q=QUIZ[curId];return {s:step,n:PATH.length,r:f?f.el.querySelectorAll('.s4q .rv.on').length:0,
      rt:f?f.el.querySelectorAll('.s4q .rv').length:0,frame:curId,quiz:q?{frame:curId,q:String(q.q.q).replace(/<[^>]+>/g,''),o:q.q.o.slice(0,4).map(function(x){return String(x).replace(/<[^>]+>/g,'')}),a:q.q.a,why:q.q.why||''}:null}})()`);
  const api = {
    el: f,
    ready: new Promise((res, rej) => {
      f.onload = async () => {
        try {
          w = f.contentWindow; await ready(w);
          const st = w.document.createElement('style'); st.textContent = CSS_ALL + (role === 'student' ? CSS_STUDENT : ''); w.document.head.appendChild(st);
          ev(`(function(){var s=document.getElementById('start');if(s){s.style.display='none'}})()`);
          if (role === 'student') ev('sfxOn=false');
          // đang dạy Live: bài zoom không tự chấm khi bấm / gõ A–D; đúng sai chỉ hiện khi cô đóng câu hỏi
          ev(`window.__classlive=1;if(typeof choose==='function'){choose=function(){}}`);
          if (pending) { api.set(pending, true); pending = null; } else ev('go(1,true)');
          // khớp khung đang xem vừa đúng màn hình (học sinh: bỏ thanh điều khiển nên phóng to hết màn hình)
          ev(`window.__clFit=function(full){try{if(full&&!window.__clView&&typeof view==='function'){window.__clView=1;view=function(){return{w:innerWidth,h:innerHeight,ox:innerWidth/2,oy:innerHeight/2}}}
            if(typeof anim!=='undefined'&&anim)return;if(typeof camFor==='function'&&typeof apply==='function'){cam=camFor(curId);apply()}}catch(e){}}`);
          const full = role === 'student';
          fit = () => ev(`window.__clFit&&__clFit(${full})`);
          const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(fit, 200); setTimeout(fit, 1500); }); ro.observe(f); cleanup.push(() => ro.disconnect());
          if (full) { const iv = setInterval(fit, 1200); cleanup.push(() => clearInterval(iv)); }
          setTimeout(fit, 300);
          if (role === 'teacher') timer = setInterval(() => {
            const s = read(); if (!s) return;
            const k = s.s + ':' + s.r; if (k !== last) { last = k; onState && onState(s); }
          }, 200);
          res(api);
        } catch (e) { rej(e); }
      };
    }),
    state: () => (w ? read() : null),
    set(st, instant) {
      if (!w) { pending = st; return; }
      const cur = ev('step');
      if (cur !== st.s) ev(`go(${+st.s}${instant ? ',true' : ''})`);
      ev(`(function(){var f=FR[curId];if(!f)return;f.el.querySelectorAll('.s4q .rv').forEach(function(e,i){e.classList.toggle('on',i<${+st.r || 0}||i===0)})})()`);
      setTimeout(fit, instant ? 50 : 1400);
    },
    forward() { // trả về false nếu đã ở cuối bài zoom
      const s = read(); if (!s) return false;
      if (s.r < s.rt) { ev(`revealNext(curId)`); return true; }
      if (s.s >= s.n - 1) return false;
      ev(`sfx.pop();go(step+1)`); return true;
    },
    back() { const s = read(); if (!s || s.s <= 0) return false; ev(`go(step-1)`); return true; },
    // hết giờ / cô đóng câu hỏi: hiện đáp án đúng trong bài zoom; màn hình cô thêm pháo hoa + lời Bít
    showAnswer(frame, a, info) {
      const fx = role === 'teacher' && info ? `try{if(typeof sfx!=='undefined'&&sfx.correct)sfx.correct();if(typeof burst==='function')burst(90);if(typeof bitMood==='function')bitMood('happy');if(typeof say==='function')say(${JSON.stringify(info)},6000)}catch(e){}` : '';
      ev(`(function(){var id=${JSON.stringify(frame)};if(QUIZ[id]&&ans[id]==null){ans[id]=${+a};renderQuiz(id);${fx}}})()`);
    },
    destroy() { alive = false; clearInterval(timer); cleanup.forEach(f => f()); f.remove(); box.querySelectorAll('.zoomshield').forEach(e => e.remove()); }
  };
  return api;
}

// Giấy chứng nhận vẽ y hệt bài slide zoom (dùng chính khuôn của bài zoom, đúng phong cách của bài)
export const CERT_DEFAULT = ZOOM_ROOT + 'clicklearn-tin9/bai1/';
export async function makeCert(url, { name, lop, sc, tong, title }) {
  for (const u of [url, CERT_DEFAULT].filter(Boolean)) {
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;left:-9999px;top:0;width:1280px;height:800px;opacity:0;pointer-events:none';
    f.src = u; document.body.appendChild(f);
    try {
      await new Promise((r, j) => { f.onload = r; setTimeout(() => j(new Error('timeout')), 20000); });
      await ready(f.contentWindow);
      const w = f.contentWindow;
      if (w.eval("typeof drawCert") !== 'function') throw new Error('no cert');
      w.eval(`sfxOn=false;META.cert=${JSON.stringify(String(title || '').slice(0, 60))};for(var k in QUIZ)delete QUIZ[k];for(var i=0;i<${+tong};i++)QUIZ['c'+i]={}`);
      const png = await w.eval(`drawCert(${JSON.stringify(name)},${JSON.stringify(lop || '')},${+sc})`);
      if (png) return png;
    } catch (e) { /* thử khuôn mặc định */ } finally { f.remove(); }
  }
  throw new Error('Không tạo được giấy chứng nhận');
}

// Mã bài / tên bài / bộ bài mà chính bài zoom dùng khi gửi điểm → kết quả ClassLive vào đúng cột bài đó trong Sheet "Bài giảng zoom slide"
export async function zoomInfo(url) {
  let ex = null;
  try {
    const t = await (await fetch(url, { cache: 'no-cache' })).text();
    const m = t.match(/\{\s*bai:\s*([^,\n]+),\s*tenbai:\s*([^,\n]+),\s*bo:\s*([^,\n]+),/);
    if (m) ex = m.slice(1, 4);
  } catch (e) {}
  if (!ex) return null;
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;left:-9999px;top:0;width:1200px;height:700px;opacity:0;pointer-events:none';
  f.src = url; document.body.appendChild(f);
  try {
    await new Promise((r, j) => { f.onload = r; setTimeout(() => j(new Error('timeout')), 20000); });
    await ready(f.contentWindow);
    const v = f.contentWindow.eval(`(function(){try{var name='',cls='',sao=0,tong=0,PASS=0,dat=0;return [${ex.join(',')}].map(String)}catch(e){return null}})()`);
    return v && v.every(Boolean) ? { bai: v[0], tenbai: v[1], bo: v[2] } : null;
  } catch (e) { return null; } finally { f.remove(); }
}
