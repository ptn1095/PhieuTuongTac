// Robot Bít cho trang học sinh Thư viện Scratch Cô Thuỳ – KHÔNG dùng AI.
// Bít tự đọc file .sb3/.sb2 của bài để: (1) nói cách chơi (cờ xanh, phím, chuột, câu hỏi…),
// (2) gợi ý theo bậc khi em thắc mắc "làm sao bài này làm được…": 4 gợi ý gợi mở, lần thứ 5 Bít chỉ khối lệnh liên quan.
// Dùng: BIT.moBai({ ten, url, mota }) khi mở bài; BIT.dong() khi đóng.
(function () {
  'use strict';
  const LUOT = 5;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- 1. Đọc file zip (.sb3 / .sb2) lấy project.json, không cần thư viện ---------- */
  async function docZip(buf, ten) {
    const dv = new DataView(buf), u8 = new Uint8Array(buf);
    let e = -1;
    for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('không phải zip');
    const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
    for (let k = 0; k < n; k++) {
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
      const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
      if (name === ten) {
        const s = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true), data = u8.subarray(s, s + csize);
        if (method === 0) return new TextDecoder().decode(data);
        const ds = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        return await new Response(ds).text();
      }
      p += 46 + nl + xl + cl;
    }
    throw new Error('thiếu ' + ten);
  }

  /* ---------- 2. Chuẩn hoá chương trình về dạng: nhân vật → kịch bản → các khối ---------- */
  // Khối: { op, a: {TÊN: giá trị chữ}, sub: [[khối...], [khối...]] }
  function tuSb3(pj) {
    return (pj.targets || []).map(t => {
      const B = t.blocks || {};
      const giaTri = (inp) => {
        if (!inp) return '';
        const v = inp[1];
        if (Array.isArray(v)) return v[1] != null ? String(v[1]) : '';
        if (typeof v === 'string' && B[v]) { const b = B[v]; if (b.shadow) { const f = Object.values(b.fields || {})[0]; return f ? String(f[0]) : ''; } return '(' + nhan(khoi(v), true) + ')'; }
        return '';
      };
      const khoi = (id) => {
        const b = B[id]; if (!b || typeof b !== 'object' || Array.isArray(b)) return null;
        const a = {}, sub = [];
        for (const k in (b.fields || {})) a[k] = String(b.fields[k][0]);
        for (const k in (b.inputs || {})) {
          if (/^SUBSTACK/.test(k)) { sub[k === 'SUBSTACK2' ? 1 : 0] = chuoi(b.inputs[k][1]); continue; }
          if (k === 'CONDITION') { const c = b.inputs[k][1]; a[k] = typeof c === 'string' && B[c] ? nhan(khoi(c), true) : '…'; continue; }
          a[k] = giaTri(b.inputs[k]);
        }
        if (b.opcode === 'procedures_call' && b.mutation) a.PROC = String(b.mutation.proccode || '').replace(/ %[sbn]/g, ' ( )');
        if (b.opcode === 'procedures_definition') { const pr = b.inputs && b.inputs.custom_block && B[b.inputs.custom_block[1]]; a.PROC = pr && pr.mutation ? String(pr.mutation.proccode || '').replace(/ %[sbn]/g, ' ( )') : ''; }
        return { op: b.opcode, a, sub };
      };
      const chuoi = (id) => { const r = []; let n = 0; while (id && B[id] && n++ < 400) { const k = khoi(id); if (k) r.push(k); id = B[id].next; } return r; };
      const scripts = Object.keys(B).filter(id => B[id] && B[id].topLevel && !B[id].shadow && typeof B[id] === 'object' && !Array.isArray(B[id])).map(chuoi).filter(s => s.length);
      return { ten: t.isStage ? 'Sân khấu' : t.name, stage: !!t.isStage, scripts };
    });
  }
  // .sb2: đổi tên khối cũ sang tên mới để dùng chung bảng nhãn
  const S2 = {
    whenGreenFlag: ['event_whenflagclicked'], whenKeyPressed: ['event_whenkeypressed', 'KEY_OPTION'], whenClicked: ['event_whenthisspriteclicked'],
    whenIReceive: ['event_whenbroadcastreceived', 'BROADCAST_OPTION'], 'broadcast:': ['event_broadcast', 'BROADCAST_INPUT'], doBroadcastAndWait: ['event_broadcastandwait', 'BROADCAST_INPUT'],
    whenSceneStarts: ['event_whenbackdropswitchesto', 'BACKDROP'], whenCloned: ['control_start_as_clone'],
    'forward:': ['motion_movesteps', 'STEPS'], 'turnRight:': ['motion_turnright', 'DEGREES'], 'turnLeft:': ['motion_turnleft', 'DEGREES'], 'heading:': ['motion_pointindirection', 'DIRECTION'],
    'pointTowards:': ['motion_pointtowards', 'TOWARDS'], 'gotoX:y:': ['motion_gotoxy', 'X', 'Y'], 'gotoSpriteOrMouse:': ['motion_goto', 'TO'], 'setRotationStyle': ['motion_setrotationstyle', 'STYLE'], 'deleteLine:ofList:': ['data_deleteoflist', 'INDEX', 'LIST'], 'goBackByLayers:': ['looks_goforwardbackwardlayers'], 'startSceneAndWait': ['looks_switchbackdroptoandwait', 'BACKDROP'], 'glideSecs:toX:y:elapsed:from:': ['motion_glidesecstoxy', 'SECS', 'X', 'Y'],
    'changeXposBy:': ['motion_changexby', 'DX'], 'xpos:': ['motion_setx', 'X'], 'changeYposBy:': ['motion_changeyby', 'DY'], 'ypos:': ['motion_sety', 'Y'], bounceOffEdge: ['motion_ifonedgebounce'],
    'say:duration:elapsed:from:': ['looks_sayforsecs', 'MESSAGE', 'SECS'], 'say:': ['looks_say', 'MESSAGE'], 'think:duration:elapsed:from:': ['looks_thinkforsecs', 'MESSAGE', 'SECS'], 'think:': ['looks_think', 'MESSAGE'],
    show: ['looks_show'], hide: ['looks_hide'], 'lookLike:': ['looks_switchcostumeto', 'COSTUME'], nextCostume: ['looks_nextcostume'], 'startScene': ['looks_switchbackdropto', 'BACKDROP'], nextScene: ['looks_nextbackdrop'],
    'changeSizeBy:': ['looks_changesizeby', 'CHANGE'], 'setSizeTo:': ['looks_setsizeto', 'SIZE'], 'changeGraphicEffect:by:': ['looks_changeeffectby', 'EFFECT', 'CHANGE'], 'setGraphicEffect:to:': ['looks_seteffectto', 'EFFECT', 'VALUE'], comeToFront: ['looks_gotofrontback'],
    'playSound:': ['sound_play', 'SOUND_MENU'], doPlaySoundAndWait: ['sound_playuntildone', 'SOUND_MENU'], stopAllSounds: ['sound_stopallsounds'],
    'wait:elapsed:from:': ['control_wait', 'DURATION'], doForever: ['control_forever'], doRepeat: ['control_repeat', 'TIMES'], doIf: ['control_if', 'CONDITION'], doIfElse: ['control_if_else', 'CONDITION'],
    doUntil: ['control_repeat_until', 'CONDITION'], doWaitUntil: ['control_wait_until', 'CONDITION'], stopScripts: ['control_stop', 'STOP_OPTION'], createCloneOf: ['control_create_clone_of', 'CLONE_OPTION'], deleteClone: ['control_delete_this_clone'],
    'touching:': ['sensing_touchingobject', 'TOUCHINGOBJECTMENU'], 'touchingColor:': ['sensing_touchingcolor', 'COLOR'], 'color:sees:': ['sensing_coloristouchingcolor', 'COLOR', 'COLOR2'],
    doAsk: ['sensing_askandwait', 'QUESTION'], answer: ['sensing_answer'], 'keyPressed:': ['sensing_keypressed', 'KEY_OPTION'], mousePressed: ['sensing_mousedown'], mouseX: ['sensing_mousex'], mouseY: ['sensing_mousey'],
    'setVar:to:': ['data_setvariableto', 'VARIABLE', 'VALUE'], 'changeVar:by:': ['data_changevariableby', 'VARIABLE', 'VALUE'], readVariable: ['data_variable', 'VARIABLE'],
    'showVariable:': ['data_showvariable', 'VARIABLE'], 'hideVariable:': ['data_hidevariable', 'VARIABLE'], 'append:toList:': ['data_addtolist', 'ITEM', 'LIST'],
    putPenDown: ['pen_penDown'], putPenUp: ['pen_penUp'], clearPenTrails: ['pen_clear'], stampCostume: ['pen_stamp'], 'penColor:': ['pen_setPenColorToColor', 'COLOR'], 'penSize:': ['pen_setPenSizeTo', 'SIZE'],
    '=': ['operator_equals', 'OPERAND1', 'OPERAND2'], '<': ['operator_lt', 'OPERAND1', 'OPERAND2'], '>': ['operator_gt', 'OPERAND1', 'OPERAND2'], '&': ['operator_and', 'OPERAND1', 'OPERAND2'], '|': ['operator_or', 'OPERAND1', 'OPERAND2'], not: ['operator_not', 'OPERAND'],
    '+': ['operator_add', 'NUM1', 'NUM2'], '-': ['operator_subtract', 'NUM1', 'NUM2'], '*': ['operator_multiply', 'NUM1', 'NUM2'], '/': ['operator_divide', 'NUM1', 'NUM2'], 'randomFrom:to:': ['operator_random', 'FROM', 'TO'],
    'call': ['procedures_call'], 'procDef': ['procedures_definition'],
  };
  function tuSb2(pj) {
    const k2 = (x) => {
      if (!Array.isArray(x) || typeof x[0] !== 'string') return null;
      const m = S2[x[0]] || [x[0]], a = {}, sub = [];
      const ten = m.slice(1);
      let j = 0;
      for (let i = 1; i < x.length; i++) {
        const v = x[i];
        if (Array.isArray(v) && v.length && Array.isArray(v[0])) { sub.push(v.map(k2).filter(Boolean)); continue; }
        const key = ten[j++] || ('A' + i);
        a[key] = Array.isArray(v) ? (k2(v) ? (/^(CONDITION|OPERAND)/.test(key) ? nhan(k2(v), true) : '(' + nhan(k2(v), true) + ')') : '') : String(v == null ? '' : v);
      }
      if (x[0] === 'call') a.PROC = String(x[1]).replace(/ %[sbn]/g, ' ( )');
      if (x[0] === 'procDef') a.PROC = String(x[1]).replace(/ %[sbn]/g, ' ( )');
      if (a.TOUCHINGOBJECTMENU === '_mouse_' || a.TO === '_mouse_') {}
      return { op: m[0], a, sub };
    };
    const vat = (o, stage) => ({ ten: stage ? 'Sân khấu' : o.objName, stage, scripts: (o.scripts || []).map(s => (s[2] || []).map(k2).filter(Boolean)).filter(s => s.length) });
    return [vat(pj, true)].concat((pj.children || []).filter(c => c.objName && c.scripts !== undefined || c.objName).map(c => vat(c, false)));
  }

  /* ---------- 3. Nhãn tiếng Việt của khối lệnh ---------- */
  const PHIM = { 'left arrow': '←', 'right arrow': '→', 'up arrow': '↑', 'down arrow': '↓', space: 'dấu cách', any: 'bất kì', enter: 'Enter' };
  const tenPhim = k => PHIM[k] || String(k).toUpperCase();
  const MENU = { _mouse_: 'con trỏ chuột', _edge_: 'cạnh sân khấu', _random_: 'vị trí ngẫu nhiên', _myself_: 'bản thân', _stage_: 'sân khấu' };
  const m = v => MENU[v] || v;
  const L = {
    event_whenflagclicked: () => 'khi bấm vào 🏁', event_whenkeypressed: a => `khi bấm phím ${tenPhim(a.KEY_OPTION)}`, event_whenthisspriteclicked: () => 'khi bấm vào nhân vật này',
    event_whenstageclicked: () => 'khi bấm vào sân khấu', event_whenbroadcastreceived: a => `khi nhận được tin [${a.BROADCAST_OPTION}]`, event_broadcast: a => `phát tin [${a.BROADCAST_INPUT}]`,
    event_broadcastandwait: a => `phát tin [${a.BROADCAST_INPUT}] và đợi`, event_whenbackdropswitchesto: a => `khi phông nền chuyển thành [${a.BACKDROP}]`, control_start_as_clone: () => 'khi tôi bắt đầu là một bản sao',
    motion_movesteps: a => `di chuyển (${a.STEPS}) bước`, motion_turnright: a => `xoay ↻ (${a.DEGREES}) độ`, motion_turnleft: a => `xoay ↺ (${a.DEGREES}) độ`,
    motion_pointindirection: a => `hướng về (${a.DIRECTION}) độ`, motion_pointtowards: a => `hướng về phía [${m(a.TOWARDS)}]`, motion_gotoxy: a => `đi tới x: (${a.X}) y: (${a.Y})`,
    motion_goto: a => `đi tới [${m(a.TO)}]`, motion_glidesecstoxy: a => `lướt trong (${a.SECS}) giây tới x: (${a.X}) y: (${a.Y})`, motion_glideto: a => `lướt trong (${a.SECS}) giây tới [${m(a.TO)}]`,
    motion_changexby: a => `thay đổi x một lượng (${a.DX})`, motion_setx: a => `đặt x bằng (${a.X})`, motion_changeyby: a => `thay đổi y một lượng (${a.DY})`, motion_sety: a => `đặt y bằng (${a.Y})`,
    motion_ifonedgebounce: () => 'nếu chạm cạnh, bật lại', motion_setrotationstyle: a => `đặt kiểu xoay [${a.STYLE}]`, motion_xposition: () => 'hoành độ x', motion_yposition: () => 'tung độ y', motion_direction: () => 'hướng',
    looks_sayforsecs: a => `nói [${a.MESSAGE}] trong (${a.SECS}) giây`, looks_say: a => `nói [${a.MESSAGE}]`, looks_thinkforsecs: a => `nghĩ [${a.MESSAGE}] trong (${a.SECS}) giây`, looks_think: a => `nghĩ [${a.MESSAGE}]`,
    looks_show: () => 'hiện', looks_hide: () => 'ẩn', looks_switchcostumeto: a => `đổi trang phục thành [${a.COSTUME}]`, looks_nextcostume: () => 'trang phục kế tiếp',
    looks_switchbackdropto: a => `đổi phông nền thành [${a.BACKDROP}]`, looks_switchbackdroptoandwait: a => `đổi phông nền thành [${a.BACKDROP}] và đợi`, looks_nextbackdrop: () => 'phông nền kế tiếp',
    looks_changesizeby: a => `đổi kích thước một lượng (${a.CHANGE})`, looks_setsizeto: a => `đặt kích thước thành (${a.SIZE}) %`, looks_changeeffectby: a => `thay đổi hiệu ứng [${a.EFFECT}] một lượng (${a.CHANGE})`,
    looks_seteffectto: a => `đặt hiệu ứng [${a.EFFECT}] thành (${a.VALUE})`, looks_cleargraphiceffects: () => 'xoá hiệu ứng đồ hoạ', looks_gotofrontback: () => 'đi tới lớp trên cùng', looks_goforwardbackwardlayers: () => 'đổi lớp',
    sound_play: a => `bắt đầu âm thanh [${a.SOUND_MENU}]`, sound_playuntildone: a => `phát âm thanh [${a.SOUND_MENU}] đến hết`, sound_stopallsounds: () => 'ngừng mọi âm thanh',
    control_wait: a => `đợi (${a.DURATION}) giây`, control_forever: () => 'liên tục', control_repeat: a => `lặp lại (${a.TIMES}) lần`, control_if: a => `nếu <${a.CONDITION}> thì`, control_if_else: a => `nếu <${a.CONDITION}> thì / nếu không thì`,
    control_repeat_until: a => `lặp lại cho đến khi <${a.CONDITION}>`, control_wait_until: a => `đợi đến khi <${a.CONDITION}>`, control_stop: a => `dừng lại [${a.STOP_OPTION || ''}]`,
    control_create_clone_of: a => `tạo bản sao của [${m(a.CLONE_OPTION)}]`, control_delete_this_clone: () => 'xoá bản sao này',
    sensing_touchingobject: a => `đang chạm [${m(a.TOUCHINGOBJECTMENU)}]?`, sensing_touchingcolor: () => 'đang chạm màu ■?', sensing_coloristouchingcolor: () => 'màu ■ đang chạm màu ■?',
    sensing_askandwait: a => `hỏi [${a.QUESTION}] và đợi`, sensing_answer: () => 'câu trả lời', sensing_keypressed: a => `phím [${tenPhim(a.KEY_OPTION)}] được bấm?`, sensing_mousedown: () => 'chuột được nhấn?',
    sensing_mousex: () => 'x của chuột', sensing_mousey: () => 'y của chuột', sensing_distanceto: a => `khoảng cách đến [${m(a.DISTANCETOMENU)}]`, sensing_timer: () => 'đồng hồ bấm giờ', sensing_resettimer: () => 'đặt lại đồng hồ bấm giờ',
    data_setvariableto: a => `đặt [${a.VARIABLE}] thành (${a.VALUE})`, data_changevariableby: a => `thay đổi [${a.VARIABLE}] một lượng (${a.VALUE})`, data_variable: a => a.VARIABLE,
    data_showvariable: a => `hiện biến [${a.VARIABLE}]`, data_hidevariable: a => `ẩn biến [${a.VARIABLE}]`, data_addtolist: a => `thêm (${a.ITEM}) vào [${a.LIST}]`, data_deletealloflist: a => `xoá tất cả của [${a.LIST}]`, data_deleteoflist: a => `xoá mục (${a.INDEX}) của [${a.LIST}]`,
    data_replaceitemoflist: a => `thay mục (${a.INDEX}) của [${a.LIST}] bằng (${a.ITEM})`, data_insertatlist: a => `chèn (${a.ITEM}) vào vị trí (${a.INDEX}) của [${a.LIST}]`,
    data_showlist: a => `hiện danh sách [${a.LIST}]`, data_hidelist: a => `ẩn danh sách [${a.LIST}]`, data_lengthoflist: a => `độ dài của [${a.LIST}]`, data_itemoflist: a => `mục (${a.INDEX}) của [${a.LIST}]`,
    sound_setvolumeto: a => `đặt âm lượng thành (${a.VOLUME}) %`, sensing_setdragmode: a => `đặt chế độ kéo thả [${a.DRAG_MODE}]`, operator_round: a => `làm tròn ${a.NUM}`, operator_length: a => `độ dài của ${a.STRING}`, operator_mod: a => `${a.NUM1} chia lấy dư ${a.NUM2}`,
    pen_penDown: () => 'đặt bút', pen_penUp: () => 'nhấc bút', pen_clear: () => 'xoá tất cả', pen_stamp: () => 'đóng dấu', pen_setPenColorToColor: () => 'đặt màu bút thành ■', pen_setPenSizeTo: a => `đặt cỡ bút thành (${a.SIZE})`,
    pen_changePenSizeBy: a => `thay đổi cỡ bút một lượng (${a.SIZE})`, pen_changePenColorParamBy: a => `thay đổi [${a.COLOR_PARAM || 'màu'}] của bút một lượng (${a.VALUE})`,
    operator_equals: a => `${a.OPERAND1} = ${a.OPERAND2}`, operator_lt: a => `${a.OPERAND1} < ${a.OPERAND2}`, operator_gt: a => `${a.OPERAND1} > ${a.OPERAND2}`,
    operator_and: a => `${a.OPERAND1} và ${a.OPERAND2}`, operator_or: a => `${a.OPERAND1} hoặc ${a.OPERAND2}`, operator_not: a => `không phải ${a.OPERAND}`,
    operator_add: a => `${a.NUM1} + ${a.NUM2}`, operator_subtract: a => `${a.NUM1} - ${a.NUM2}`, operator_multiply: a => `${a.NUM1} * ${a.NUM2}`, operator_divide: a => `${a.NUM1} / ${a.NUM2}`,
    operator_random: a => `lấy ngẫu nhiên từ ${a.FROM} đến ${a.TO}`, operator_join: a => `kết hợp ${a.STRING1} và ${a.STRING2}`,
    procedures_definition: a => `định nghĩa ${a.PROC || 'khối mới'}`, procedures_call: a => a.PROC || 'khối tự tạo',
  };
  function nhan(k, ngan) {
    if (!k) return '…';
    const f = L[k.op];
    if (f) { try { return f(k.a || {}); } catch (e) {} }
    const v = Object.values(k.a || {}).filter(Boolean).slice(0, 2).join(', ');
    return ngan ? (v || '…') : (k.op.replace(/^[a-z]+_/, '').replace(/([A-Z])/g, ' $1') + (v ? ' ' + v : ''));
  }
  const NHOM = { event: ['#FFBF00', 'Sự kiện'], motion: ['#4C97FF', 'Chuyển động'], looks: ['#9966FF', 'Hiển thị'], sound: ['#CF63CF', 'Âm thanh'], control: ['#FFAB19', 'Điều khiển'],
    sensing: ['#5CB1D6', 'Cảm biến'], operator: ['#59C059', 'Các phép toán'], data: ['#FF8C1A', 'Biến'], pen: ['#0FBD8C', 'Bút vẽ'], procedures: ['#FF6680', 'Khối của tôi'] };
  const mauNhom = op => (NHOM[op.split('_')[0]] || ['#999', ''])[0];
  const tenNhom = op => (NHOM[op.split('_')[0]] || ['', 'khác'])[1];

  /* ---------- 4. Phân tích: cách chơi + các chủ đề em hay thắc mắc ---------- */
  function duyet(ds, f, cha) { ds.forEach(k => { f(k, cha); (k.sub || []).forEach(s => s && duyet(s, f, k)); }); }
  function phanTich(vats) {
    const dung = {}, phim = new Set(), bamVao = [], kichBan = [];
    vats.forEach(v => v.scripts.forEach(s => {
      const ops = new Set(); duyet(s, k => { ops.add(k.op); dung[k.op] = (dung[k.op] || 0) + 1;
        if (k.op === 'event_whenkeypressed' || k.op === 'sensing_keypressed') phim.add(k.a.KEY_OPTION);
        if ((k.op === 'motion_goto' && k.a.TO === '_mouse_') || (k.op === 'motion_pointtowards' && k.a.TOWARDS === '_mouse_') || k.op === 'sensing_mousex' || k.op === 'sensing_mousey') dung._chuot = 1;
        if (k.op === 'sensing_touchingobject' && k.a.TOUCHINGOBJECTMENU === '_mouse_') dung._chuot = 1;
      });
      if (s[0].op === 'event_whenthisspriteclicked' && !v.stage) bamVao.push(v.ten);
      if (s[0].op === 'event_whenstageclicked') bamVao.push('sân khấu');
      kichBan.push({ vat: v.ten, s, ops });
    }));
    return { vats, dung, phim: [...phim].filter(Boolean), bamVao: [...new Set(bamVao)], kichBan };
  }
  function cachChoi(P, mota) {
    const d = [];
    if (P.dung.event_whenflagclicked) d.push('🏁 Bấm <b>lá cờ xanh</b> để bắt đầu.');
    if (P.phim.length) d.push('⌨️ Bài dùng phím: ' + P.phim.map(k => `<kbd>${esc(tenPhim(k))}</kbd>`).join(' ') + '.');
    if (P.bamVao.length) d.push('🖱️ Bấm chuột vào: <b>' + P.bamVao.slice(0, 5).map(esc).join(', ') + '</b>.');
    if (P.dung._chuot) d.push('🖱️ Di chuyển chuột để điều khiển.');
    if (P.dung.sensing_askandwait) d.push('💬 Bài sẽ hỏi em: gõ câu trả lời vào ô rồi bấm <kbd>Enter</kbd>.');
    if (!d.length) d.push('🏁 Bấm <b>lá cờ xanh</b> rồi quan sát nhé.');
    if (mota) d.push('📝 ' + esc(mota));
    return d;
  }
  // Mỗi chủ đề: điều kiện có trong bài, câu hỏi, 3 gợi ý gợi mở chung, gợi ý 4 riêng cho bài, lần 5 chỉ khối lệnh.
  const CD = [
    { id: 'phim', hoi: 'Làm sao điều khiển nhân vật bằng bàn phím?', co: P => P.phim.length, ops: ['event_whenkeypressed', 'sensing_keypressed'],
      goi: ['Em thử bấm từng phím rồi quan sát: nhân vật nào thay đổi, thay đổi thế nào?',
        'Nhóm lệnh màu vàng (Sự kiện) có một khối bắt đầu chạy khi em bấm một phím. Em đoán là khối nào?',
        'Nhân vật đi sang phải thì x tăng hay giảm? Đi lên thì y tăng hay giảm?'],
      rieng: (P, kb) => `Bài này dùng phím ${P.phim.map(tenPhim).join(', ')} ở <b>${esc(kb[0].vat)}</b>. Dưới khối phím đó là khối màu gì? Nó làm nhân vật thay đổi ra sao?` },
    { id: 'chuot', hoi: 'Làm sao nhân vật chạy theo con chuột?', co: P => P.dung._chuot, ops: ['motion_goto', 'motion_pointtowards', 'sensing_mousex', 'sensing_mousey', 'sensing_touchingobject'],
      loc: k => k.a.TO === '_mouse_' || k.a.TOWARDS === '_mouse_' || k.a.TOUCHINGOBJECTMENU === '_mouse_' || /mouse/.test(k.op),
      goi: ['Em di chuột chậm rồi nhanh: nhân vật làm gì? Lúc nào nó đứng yên?',
        'Nhóm Chuyển động có khối "đi tới …". Nếu chọn "con trỏ chuột" thì sao?',
        'Nếu chỉ đi tới chuột một lần thì nhân vật có đi theo mãi không? Cần thêm khối nào để làm đi làm lại?'],
      rieng: (P, kb) => `Em mở <b>${esc(kb[0].vat)}</b>: khối nào có chữ "con trỏ chuột"? Nó nằm trong khối lặp nào?` },
    { id: 'bam', hoi: 'Bấm chuột vào nhân vật thì sao lại có chuyện xảy ra?', co: P => P.bamVao.length, ops: ['event_whenthisspriteclicked', 'event_whenstageclicked'],
      goi: ['Em bấm vào từng nhân vật: nhân vật nào có phản ứng?',
        'Trong nhóm Sự kiện, khối nào bắt đầu chạy khi nhân vật được bấm vào?',
        'Sau khi được bấm, nhân vật làm việc gì đầu tiên? Nói, đổi hình hay di chuyển?'],
      rieng: (P, kb) => `Nhân vật được bấm vào trong bài: <b>${P.bamVao.map(esc).join(', ')}</b>. Em đoán các khối nằm dưới "khi bấm vào nhân vật này" nhé.` },
    { id: 'tudi', hoi: 'Làm sao nhân vật tự di chuyển?', co: P => ['motion_movesteps', 'motion_glidesecstoxy', 'motion_glideto', 'motion_changexby', 'motion_changeyby'].some(o => P.dung[o]),
      ops: ['motion_movesteps', 'motion_glidesecstoxy', 'motion_glideto', 'motion_changexby', 'motion_changeyby', 'motion_ifonedgebounce'],
      goi: ['Nhân vật đi theo đường thẳng, đi qua lại hay lướt tới một chỗ? Em quan sát kĩ nhé.',
        'Muốn nhân vật đi, em tìm trong nhóm Chuyển động (màu xanh dương). Khối nào làm nhân vật đi?',
        'Nếu chỉ đi 10 bước một lần thì nhân vật dừng ngay. Làm sao để nó đi mãi? Chạm cạnh thì nó làm gì?'],
      rieng: (P, kb) => `Ở <b>${esc(kb[0].vat)}</b> có khối chuyển động nằm trong một khối khác. Em đoán khối bao ngoài là khối gì?` },
    { id: 'noi', hoi: 'Làm sao nhân vật nói hoặc hỏi được?', co: P => ['looks_sayforsecs', 'looks_say', 'looks_thinkforsecs', 'looks_think', 'sensing_askandwait'].some(o => P.dung[o]),
      ops: ['looks_sayforsecs', 'looks_say', 'looks_thinkforsecs', 'looks_think', 'sensing_askandwait'],
      goi: ['Nhân vật nói xong thì lời nói tự biến mất hay cứ ở đó? Từ đó em đoán khối có ghi số giây hay không.',
        'Khối "nói" nằm ở nhóm màu tím (Hiển thị). Còn khối "hỏi … và đợi" nằm ở nhóm nào?',
        'Nếu bài hỏi em, câu trả lời của em được cất ở đâu để nhân vật dùng lại?'],
      rieng: (P, kb) => P.dung.sensing_askandwait ? 'Bài này có khối <b>hỏi … và đợi</b>. Em tìm ô "câu trả lời" trong nhóm Cảm biến nhé.' : `Nhân vật <b>${esc(kb[0].vat)}</b> nói. Em đếm xem nói mấy câu và mỗi câu bao lâu.` },
    { id: 'doihinh', hoi: 'Làm sao nhân vật cử động, đổi hình?', co: P => P.dung.looks_nextcostume || P.dung.looks_switchcostumeto, ops: ['looks_nextcostume', 'looks_switchcostumeto'],
      goi: ['Nhân vật trông như đang đi, vỗ cánh hay chớp mắt. Thật ra nó đang đổi gì rất nhanh?',
        'Mỗi nhân vật có nhiều trang phục (hình). Nhóm Hiển thị có khối đổi sang trang phục khác.',
        'Đổi hình một lần thì chưa thấy cử động. Cần thêm khối lặp và khối đợi thế nào?'],
      rieng: (P, kb) => `Em mở <b>${esc(kb[0].vat)}</b>, xem thẻ Trang phục có mấy hình nhé.` },
    { id: 'lap', hoi: 'Vì sao việc này cứ lặp đi lặp lại?', co: P => P.dung.control_forever || P.dung.control_repeat || P.dung.control_repeat_until, ops: ['control_forever', 'control_repeat', 'control_repeat_until'],
      goi: ['Việc nào trong bài cứ làm đi làm lại? Nó có dừng lại không?',
        'Nhóm Điều khiển (màu cam) có những khối ôm các khối khác vào bên trong. Đó là khối gì?',
        '"Lặp lại 10 lần", "liên tục" và "lặp lại cho đến khi" khác nhau ở chỗ nào?'],
      rieng: (P, kb) => `Bài này dùng ${['control_forever', 'control_repeat', 'control_repeat_until'].filter(o => P.dung[o]).map(o => '<b>' + nhan({ op: o, a: { TIMES: '…', CONDITION: '…' } }) + '</b>').join(', ')}. Em đoán bên trong là gì?` },
    { id: 'cham', hoi: 'Làm sao biết hai nhân vật chạm nhau?', co: P => P.dung.sensing_touchingobject || P.dung.sensing_touchingcolor || P.dung.sensing_coloristouchingcolor,
      ops: ['sensing_touchingobject', 'sensing_touchingcolor', 'sensing_coloristouchingcolor'],
      goi: ['Khi hai nhân vật chạm nhau thì chuyện gì xảy ra? Kêu, mất đi hay cộng điểm?',
        'Nhóm Cảm biến có khối hình lục giác hỏi "đang chạm …?". Khối lục giác phải đặt vào khối nào mới dùng được?',
        'Chỉ kiểm tra một lần lúc bắt đầu thì có bắt được lúc chạm không? Cần kiểm tra liên tục bằng cách nào?'],
      rieng: (P, kb) => `Ở <b>${esc(kb[0].vat)}</b> có khối "nếu … thì" với điều kiện chạm. Em đoán nó nằm trong khối lặp nào?` },
    { id: 'bien', hoi: 'Điểm số (con số) thay đổi thế nào?', co: P => P.dung.data_setvariableto || P.dung.data_changevariableby, ops: ['data_setvariableto', 'data_changevariableby'],
      goi: ['Con số trên sân khấu tăng hay giảm? Tăng khi nào?',
        'Con số đó là một biến. Nhóm Biến (màu cam đậm) có khối "đặt … thành" và "thay đổi … một lượng". Khối nào dùng lúc bắt đầu?',
        'Lúc bấm cờ xanh vì sao điểm lại về 0? Khi được điểm thì cộng bao nhiêu?'],
      rieng: (P) => { const v = new Set(); P.kichBan.forEach(x => duyet(x.s, k => { if (/^data_(set|change)variable/.test(k.op)) v.add(k.a.VARIABLE); })); return `Bài này có biến: <b>${[...v].slice(0, 5).map(esc).join(', ')}</b>. Em tìm chỗ biến được đặt lại và chỗ biến được cộng thêm.`; } },
    { id: 'tin', hoi: 'Các nhân vật "báo tin" cho nhau thế nào?', co: P => P.dung.event_broadcast || P.dung.event_broadcastandwait, ops: ['event_broadcast', 'event_broadcastandwait', 'event_whenbroadcastreceived'],
      goi: ['Nhân vật này làm xong thì nhân vật kia mới bắt đầu. Làm sao nhân vật kia biết lúc nào đến lượt mình?',
        'Trong nhóm Sự kiện có cặp khối "phát tin" và "khi nhận được tin". Em đoán cái nào đặt ở nhân vật nào?',
        'Tên tin nhắn ở hai bên phải giống hay khác nhau?'],
      rieng: (P) => { const t = new Set(); P.kichBan.forEach(x => duyet(x.s, k => { if (k.a.BROADCAST_INPUT || k.a.BROADCAST_OPTION) t.add(k.a.BROADCAST_INPUT || k.a.BROADCAST_OPTION); })); return `Bài có các tin nhắn: <b>${[...t].slice(0, 5).map(esc).join(', ')}</b>. Ai phát tin, ai nhận?`; } },
    { id: 'nen', hoi: 'Làm sao đổi cảnh (phông nền)?', co: P => P.dung.looks_switchbackdropto || P.dung.looks_nextbackdrop || P.dung.looks_switchbackdroptoandwait, ops: ['looks_switchbackdropto', 'looks_nextbackdrop', 'looks_switchbackdroptoandwait', 'event_whenbackdropswitchesto'],
      goi: ['Cảnh đổi lúc nào: sau một lúc, khi bấm phím hay khi nhân vật làm xong việc?',
        'Phông nền thuộc về Sân khấu. Khối đổi phông nền nằm ở nhóm màu tím (Hiển thị).',
        'Muốn mở đầu bài luôn đúng cảnh đầu tiên thì lúc bấm cờ xanh cần làm gì?'],
      rieng: (P, kb) => `Khối đổi phông nền nằm ở <b>${esc(kb[0].vat)}</b>. Em đoán nó chạy sau khối nào?` },
    { id: 'amthanh', hoi: 'Làm sao có âm thanh?', co: P => P.dung.sound_play || P.dung.sound_playuntildone, ops: ['sound_play', 'sound_playuntildone'],
      goi: ['Âm thanh phát lúc nào: lúc bắt đầu, khi chạm hay khi bấm?',
        'Nhóm Âm thanh (màu hồng) có "bắt đầu âm thanh" và "phát âm thanh … đến hết". Hai khối khác nhau thế nào?',
        'Muốn nhạc nền chạy mãi thì đặt khối âm thanh vào đâu?'],
      rieng: (P, kb) => `Âm thanh nằm ở <b>${esc(kb[0].vat)}</b>. Em xem thẻ Âm thanh của nhân vật đó nhé.` },
    { id: 'bansao', hoi: 'Sao lại có nhiều nhân vật giống hệt nhau?', co: P => P.dung.control_create_clone_of, ops: ['control_create_clone_of', 'control_start_as_clone', 'control_delete_this_clone'],
      goi: ['Có phải người làm bài đã vẽ từng nhân vật giống nhau không? Em đếm thử danh sách nhân vật.',
        'Nhóm Điều khiển có khối "tạo bản sao của …". Bản sao làm việc gì khi vừa ra đời?',
        'Bản sao dùng xong không xoá thì sao? Máy có bị chậm không?'],
      rieng: (P, kb) => `Ở <b>${esc(kb[0].vat)}</b> có khối tạo bản sao. Em tìm khối "khi tôi bắt đầu là một bản sao" nhé.` },
    { id: 'but', hoi: 'Làm sao vẽ được hình trên sân khấu?', co: P => P.dung.pen_penDown, ops: ['pen_penDown', 'pen_clear', 'pen_stamp'],
      goi: ['Nét vẽ xuất hiện khi nhân vật làm gì?', 'Nhóm Bút vẽ có "đặt bút" và "nhấc bút". Khi nào cần đặt, khi nào cần nhấc?',
        'Vẽ hình vuông thì đi và xoay mấy lần, mỗi lần xoay bao nhiêu độ?'],
      rieng: (P, kb) => `Bút vẽ ở <b>${esc(kb[0].vat)}</b>. Em đoán khối "đặt bút" đứng trước khối chuyển động nào.` },
  ];
  const CHUNG = { id: 'chung', hoi: 'Em muốn tự làm lại bài này, bắt đầu từ đâu?', co: () => 1, ops: ['event_whenflagclicked'],
    goi: ['Bài có những nhân vật nào? Mỗi nhân vật làm một việc gì?',
      'Ngay khi bấm cờ xanh, chuyện gì xảy ra đầu tiên? Nhân vật đứng ở đâu?',
      'Chọn nhân vật có việc đơn giản nhất để làm trước, làm chạy được rồi mới thêm phần khác.'],
    rieng: P => `Bài có <b>${P.vats.filter(v => !v.stage).length}</b> nhân vật: ${P.vats.filter(v => !v.stage).slice(0, 8).map(v => esc(v.ten)).join(', ')}.` };

  function kichBanLienQuan(P, c) {
    const co = x => { let ok = false; duyet(x.s, k => { if (c.ops.includes(k.op) && (!c.loc || c.loc(k))) ok = true; }); return ok; };
    const ds = P.kichBan.filter(co).map(x => { let n = 0; duyet(x.s, () => n++); return { ...x, n }; });
    const san = x => P.vats.some(v => v.stage && v.ten === x.vat);
    ds.sort((a, b) => san(a) - san(b) || (a.n > 25) - (b.n > 25) || a.n - b.n);
    return ds;
  }
  function veKichBan(x) {
    const dong = [];
    const di = (ds, sau) => ds.forEach(k => {
      dong.push(`<div class="bk" style="margin-left:${sau * 18}px;--m:${mauNhom(k.op)}" title="${esc(tenNhom(k.op))}">${esc(nhan(k))}</div>`);
      (k.sub || []).forEach((s, i) => { if (i && k.op === 'control_if_else') dong.push(`<div class="bk" style="margin-left:${sau * 18}px;--m:${mauNhom(k.op)}">nếu không thì</div>`); if (s) di(s, sau + 1); });
    });
    di(x.s.slice(0, 40), 0);
    return `<div class="kb"><div class="kbten">🧩 ${esc(x.vat)}</div>${dong.slice(0, 30).join('')}${dong.length > 30 ? '<div class="bk" style="--m:#ccc">…</div>' : ''}</div>`;
  }

  /* ---------- 5. Giao diện ---------- */
  const O = '#1D3557';
  const ROBOT = `<svg viewBox="0 0 200 240" aria-hidden="true"><line x1="100" y1="40" x2="100" y2="16" stroke="${O}" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="13" r="10" fill="#FF595E" stroke="${O}" stroke-width="4"/><rect x="20" y="70" width="20" height="44" rx="9" fill="#FF9F1C" stroke="${O}" stroke-width="5"/><rect x="160" y="70" width="20" height="44" rx="9" fill="#FF9F1C" stroke="${O}" stroke-width="5"/><rect x="30" y="36" width="140" height="112" rx="42" fill="#2EC4B6" stroke="${O}" stroke-width="6"/><rect x="47" y="54" width="106" height="74" rx="28" fill="#1B2A49"/><ellipse cx="78" cy="88" rx="11" ry="14" fill="#7DF9FF"/><ellipse cx="122" cy="88" rx="11" ry="14" fill="#7DF9FF"/><circle cx="82" cy="82" r="4" fill="#fff"/><circle cx="126" cy="82" r="4" fill="#fff"/><path d="M84 107 Q100 120 116 107" stroke="#7DF9FF" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="112" rx="8" ry="5" fill="#FF8FAB"/><ellipse cx="140" cy="112" rx="8" ry="5" fill="#FF8FAB"/><rect x="28" y="152" width="22" height="52" rx="11" fill="#2EC4B6" stroke="${O}" stroke-width="5" transform="rotate(22 39 152)"/><rect x="150" y="152" width="22" height="52" rx="11" fill="#2EC4B6" stroke="${O}" stroke-width="5" transform="rotate(-22 161 152)"/><rect x="70" y="200" width="22" height="30" rx="9" fill="#ADB5BD" stroke="${O}" stroke-width="5"/><rect x="108" y="200" width="22" height="30" rx="9" fill="#ADB5BD" stroke="${O}" stroke-width="5"/><rect x="52" y="148" width="96" height="64" rx="24" fill="#FF9F1C" stroke="${O}" stroke-width="6"/><path d="M100 194 C78 180 82 162 94 166 Q100 168 100 175 Q100 168 106 166 C118 162 122 180 100 194Z" fill="#FF595E" stroke="${O}" stroke-width="3"/></svg>`;
  const CSS = `
#bitNut{position:fixed;left:12px;bottom:12px;z-index:30;width:78px;height:92px;border:0;background:none;padding:0;cursor:pointer;animation:bitBob 2.2s ease-in-out infinite;filter:drop-shadow(0 6px 8px rgba(0,0,0,.35))}
#bitNut svg{width:100%;height:100%}
#bitNut .cham{position:absolute;right:-2px;top:2px;background:#FBBF24;color:#1F2A30;border-radius:999px;font:800 12px 'Be Vietnam Pro',sans-serif;padding:3px 7px;box-shadow:0 2px 0 #B45309}
@keyframes bitBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
#bitHop{position:fixed;left:100px;bottom:16px;z-index:31;width:min(380px,calc(100vw - 112px));max-height:calc(100vh - 80px);display:flex;flex-direction:column;background:#fff;color:#1F2A30;border-radius:22px;border:4px solid #1D3557;box-shadow:0 8px 0 rgba(0,0,0,.25),0 14px 30px rgba(0,0,0,.3);font-family:'Be Vietnam Pro',Arial,sans-serif;transform-origin:0 100%;transition:transform .3s cubic-bezier(.34,1.6,.64,1),opacity .2s}
#bitHop.an{transform:scale(0);opacity:0;pointer-events:none}
#bitHop .bdau{display:flex;align-items:center;gap:8px;padding:10px 12px 6px 16px;font-weight:800;color:#0B4F7A;font-size:16px}
#bitHop .bdau span{flex:1}
#bitHop .x{border:0;background:#EEF2F6;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:15px;font-weight:800;color:#36505E}
#bitHop .than{overflow:auto;padding:4px 16px 16px;font-size:15px;line-height:1.45}
#bitHop ul{margin:4px 0 10px;padding:0;list-style:none}
#bitHop li{margin:5px 0}
#bitHop kbd{display:inline-block;min-width:26px;text-align:center;background:#F1F5F9;border:2px solid #CBD5E1;border-bottom-width:4px;border-radius:8px;padding:0 6px;font:800 14px 'Be Vietnam Pro',sans-serif}
#bitHop h4{margin:12px 0 6px;font-size:15px;color:#0B4F7A}
#bitHop .cd{display:block;width:100%;text-align:left;border:0;background:#F0F9FF;border-radius:12px;padding:9px 12px;margin:6px 0;font:700 14.5px 'Be Vietnam Pro',sans-serif;color:#0B4F7A;cursor:pointer;box-shadow:0 2px 0 #BAE6FD}
#bitHop .cd:hover{background:#E0F2FE}
#bitHop .hoi{font-weight:800;color:#0B4F7A;margin:4px 0 8px}
#bitHop .goi{background:#E7F5FF;border:3px solid #4DABF7;border-radius:14px;padding:9px 12px;margin:8px 0}
#bitHop .goi b{color:#1864AB}
#bitHop .hang{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
#bitHop .nutB{border:0;border-radius:999px;padding:9px 16px;font:800 14.5px 'Be Vietnam Pro',sans-serif;cursor:pointer}
#bitHop .nutB.vang{background:linear-gradient(180deg,#FFD43B,#FAB005);color:#1F2A30;box-shadow:0 3px 0 #E67700}
#bitHop .nutB.xam{background:#EEF2F6;color:#36505E}
#bitHop .kb{background:#F8FAFC;border-radius:12px;padding:8px;margin:8px 0;border:2px solid #E2E8F0}
#bitHop .kbten{font-weight:800;font-size:13px;color:#36505E;margin-bottom:4px}
#bitHop .bk{background:var(--m);color:#fff;border-radius:8px;padding:3px 9px;margin:3px 0;font-size:13px;font-weight:700;width:max-content;max-width:100%;text-shadow:0 1px 0 rgba(0,0,0,.25)}
#bitHop .nho{color:#5D6B72;font-size:13px}
.choi-khung:fullscreen #bitNut,.choi-khung:fullscreen #bitHop{position:absolute}
@media (max-width:560px){#bitNut{width:58px;height:70px}#bitHop{left:8px;bottom:84px;width:calc(100vw - 16px);max-height:60vh}}`;

  let hop, nut, P = null, bai = null, luot = {}, dangCD = null;
  function dung() {
    if (hop) return;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const cha = document.getElementById('choi') || document.body;
    nut = document.createElement('button'); nut.id = 'bitNut'; nut.type = 'button'; nut.title = 'Hỏi robot Bít'; nut.setAttribute('aria-label', 'Hỏi robot Bít');
    nut.innerHTML = ROBOT + '<span class="cham">Hỏi Bít</span>'; cha.appendChild(nut);
    hop = document.createElement('div'); hop.id = 'bitHop'; hop.className = 'an'; hop.setAttribute('role', 'dialog'); hop.setAttribute('aria-label', 'Robot Bít');
    hop.innerHTML = '<div class="bdau">🤖 <span>Bít đây!</span><button type="button" class="x" title="Thu nhỏ" aria-label="Thu nhỏ">✕</button></div><div class="than"></div>';
    cha.appendChild(hop);
    nut.onclick = () => hop.classList.contains('an') ? mo() : an();
    hop.querySelector('.x').onclick = an;
    hop.querySelector('.than').onclick = e => {
      const b = e.target.closest('[data-c]'); if (b) { dangCD = b.dataset.c; return veCD(); }
      const g = e.target.closest('[data-g]'); if (g) { luot[dangCD] = Math.min(LUOT, (luot[dangCD] || 0) + 1); return veCD(); }
      if (e.target.closest('[data-ve]')) { dangCD = null; return veChinh(); }
    };
  }
  const than = () => hop.querySelector('.than');
  const mo = () => { hop.classList.remove('an'); };
  const an = () => { hop.classList.add('an'); };
  const cacCD = () => P ? CD.filter(c => c.co(P)).concat([CHUNG]) : [];
  function veChinh() {
    const t = than();
    if (!P) { t.innerHTML = `<p>Chào em! Mình là Bít 🤖</p><p>🏁 Bấm <b>lá cờ xanh</b> để bắt đầu chơi <b>${esc(bai ? bai.ten : '')}</b> nhé.</p>${bai && bai.mota ? `<p>📝 ${esc(bai.mota)}</p>` : ''}<p class="nho">⏳ Bít đang đọc bài…</p>`; return; }
    t.innerHTML = `<p style="margin:2px 0 6px">Chào em! Mình là Bít 🤖 Cách chơi <b>${esc(bai.ten)}</b>:</p><ul>${cachChoi(P, bai.mota).map(x => `<li>${x}</li>`).join('')}</ul>
      <h4>💡 Em thắc mắc bài này làm thế nào?</h4><p class="nho" style="margin:0 0 4px">Chọn một câu, Bít sẽ gợi ý từng bước cho em tự nghĩ ra.</p>
      ${cacCD().map(c => `<button type="button" class="cd" data-c="${c.id}">❓ ${esc(c.hoi)}</button>`).join('')}`;
  }
  function veCD() {
    const c = cacCD().find(x => x.id === dangCD); if (!c) return veChinh();
    const k = luot[c.id] || 0, kb = kichBanLienQuan(P, c), t = than();
    const goi = [...c.goi, c.rieng(P, kb.length ? kb : [{ vat: (P.vats.find(v => !v.stage) || P.vats[0]).ten }])];
    let h = `<div class="hoi">❓ ${esc(c.hoi)}</div>`;
    if (!k) h += '<p>Em thử tự nghĩ trước nhé! Bấm <b>Gợi ý</b> khi cần, Bít gợi ý từng chút một.</p>';
    for (let i = 0; i < Math.min(k, LUOT - 1); i++) h += `<div class="goi"><b>Gợi ý ${i + 1}:</b> ${i < 3 ? esc(goi[i]) : goi[i]}</div>`;
    if (k >= LUOT) h += `<div class="goi" style="background:#FFF9DB;border-color:#FAB005"><b>📖 Bít chỉ cho em:</b> đây là các khối lệnh làm việc đó. Em đọc rồi thử tự ghép lại nhé!</div>` + (kb.slice(0, 2).map(veKichBan).join('') || '<p class="nho">Bít chưa tìm thấy khối lệnh nào cho việc này.</p>');
    h += `<div class="hang">${k < LUOT ? `<button type="button" class="nutB vang" data-g="1">${k >= LUOT - 1 ? '📖 Bít chỉ cho em' : `💡 Gợi ý ${k ? 'tiếp' : ''} (${k}/${LUOT - 1})`}</button>` : ''}<button type="button" class="nutB xam" data-ve="1">← Câu khác</button></div>`;
    t.innerHTML = h; t.scrollTop = t.scrollHeight;
  }
  async function moBai(x) {
    dung(); bai = x; P = null; luot = {}; dangCD = null; veChinh(); mo();
    nut.style.display = '';
    const toi = bai;
    try {
      const r = await fetch(x.url, { cache: 'force-cache' }); if (!r.ok) throw new Error(r.status);
      const buf = await r.arrayBuffer();
      let pj; try { pj = JSON.parse(await docZip(buf, 'project.json')); } catch (e) { pj = JSON.parse(new TextDecoder().decode(buf)); }
      if (toi !== bai) return;
      P = phanTich(pj.targets ? tuSb3(pj) : tuSb2(pj));
    } catch (e) {
      if (toi !== bai) return;
      P = phanTich([]);
    }
    if (!dangCD) veChinh();
  }
  function dong() { if (hop) { an(); nut.style.display = 'none'; } bai = null; P = null; }
  window.BIT = { moBai, dong, _phanTich: phanTich, _tuSb3: tuSb3, _tuSb2: tuSb2, _docZip: docZip, _cachChoi: cachChoi, _CD: CD };
})();
