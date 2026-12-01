/* =====================================================================
   BẢNG TÍNH MINI – dạng câu "bangtinh" của phiếu tương tác Cô Thùy Tin
   Lưới kiểu Excel: gõ công thức, ra kết quả, chấm theo kết quả đúng + đúng hàm.
   Dùng trong tools/engine.html:  BangTinh.html(b,n,dk)  rồi  BangTinh.khoiDong(goc)
   ===================================================================== */
(function(){
'use strict';
/* ---------------- 1. Bộ tính công thức ---------------- */
const LOI=m=>({loi:m});
const laLoi=v=>v&&typeof v==='object'&&!!v.loi;
const laVung=v=>v&&typeof v==='object'&&!!v.vung;
function cotSo(s){let n=0;for(const ch of s)n=n*26+(ch.charCodeAt(0)-64);return n;}
function soCot(n){let s='';while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26);}return s;}
function tachDc(d){const m=/^\$?([A-Z]{1,2})\$?(\d+)$/.exec(String(d).toUpperCase());return m?{c:cotSo(m[1]),r:+m[2]}:null;}
const dc=(c,r)=>soCot(c)+r;
function chuanSo(s){if(typeof s!=='string')return null;const t=s.trim();if(t==='')return null;
  if(/^[-+]?(\d+([.,]\d+)?|\d*[.,]\d+)$/.test(t))return parseFloat(t.replace(',','.'));return null;}
function hienSo(v){if(!isFinite(v))return '#NUM!';if(Number.isInteger(v))return String(v);return String(parseFloat(v.toPrecision(10)));}
function hienGT(v){if(v===null||v===undefined)return '';if(laLoi(v))return v.loi;if(typeof v==='number')return hienSo(v).replace('.',',');
  if(typeof v==='boolean')return v?'TRUE':'FALSE';return v;}
function soSanh(a,b){const bac=x=>typeof x==='number'?0:typeof x==='string'?1:2;
  if(a===null)a=typeof b==='string'?'':typeof b==='boolean'?false:0;
  if(b===null)b=typeof a==='string'?'':typeof a==='boolean'?false:0;
  if(bac(a)!==bac(b))return bac(a)<bac(b)?-1:1;
  if(typeof a==='string'){a=a.toLowerCase();b=b.toLowerCase();}
  return a<b?-1:a>b?1:0;}
function tachTu(s){const t=[];let i=0;
  while(i<s.length){const ch=s[i];let m;
    if(/\s/.test(ch)){i++;continue;}
    if(ch==='"'){let j=i+1,str='';while(j<s.length){if(s[j]==='"'){if(s[j+1]==='"'){str+='"';j+=2;continue;}break;}str+=s[j];j++;}
      if(j>=s.length)throw LOI('#NAME?');t.push({k:'chu',v:str});i=j+1;continue;}
    const r=s.slice(i);
    if((m=/^\d+(\.\d+)?(E[-+]?\d+)?/i.exec(r))){t.push({k:'so',v:parseFloat(m[0])});i+=m[0].length;continue;}
    if((m=/^\$?[A-Za-z]{1,2}\$?\d+(?![A-Za-z0-9_(])/.exec(r))){t.push({k:'o',v:m[0].toUpperCase()});i+=m[0].length;continue;}
    if((m=/^[A-Za-z_][A-Za-z0-9_.]*/.exec(r))){const ten=m[0].toUpperCase();i+=m[0].length;
      const sau=s.slice(i).replace(/^\s+/,'');
      if(sau[0]==='(')t.push({k:'ham',v:ten});else if(ten==='TRUE'||ten==='FALSE')t.push({k:'bool',v:ten==='TRUE'});else t.push({k:'ten',v:ten});continue;}
    const hai=s.substr(i,2);
    if(hai==='<='||hai==='>='||hai==='<>'){t.push({k:'op',v:hai});i+=2;continue;}
    if('+-*/^&=<>%'.includes(ch)){t.push({k:'op',v:ch});i++;continue;}
    if(ch==='('||ch===')'||ch===':'){t.push({k:ch,v:ch});i++;continue;}
    if(ch===','||ch===';'){t.push({k:',',v:ch});i++;continue;}
    throw LOI('#NAME?');}
  return t;}
function phanTich(s){const t=tachTu(s);let p=0;
  const xem=()=>t[p],an=k=>{const x=t[p];if(!x||x.k!==k)throw LOI('#NAME?');p++;return x;};
  const laOp=vs=>{const x=t[p];return x&&x.k==='op'&&vs.includes(x.v);};
  const bin=(con,ops)=>()=>{let a=con();while(laOp(ops)){const op=t[p++].v;a={k:'bin',op,a,b:con()};}return a;};
  const goc=()=>{const x=xem();if(!x)throw LOI('#NAME?');
    if(x.k==='so'||x.k==='chu'||x.k==='bool'){p++;return {k:x.k,v:x.v};}
    if(x.k==='o'){p++;if(xem()&&xem().k===':'){p++;const y=an('o');return {k:'vung',a:x.v,b:y.v};}return {k:'o',v:x.v};}
    if(x.k==='ham'){p++;an('(');const ds=[];
      if(!(xem()&&xem().k===')')){ds.push(xem()&&xem().k===','?{k:'rong'}:ss());
        while(xem()&&xem().k===','){p++;ds.push(xem()&&(xem().k===','||xem().k===')')?{k:'rong'}:ss());}}
      an(')');return {k:'ham',ten:x.v,ds};}
    if(x.k==='('){p++;const e=ss();an(')');return e;}
    throw LOI('#NAME?');};
  const mot=()=>{if(laOp(['-'])){p++;return {k:'am',a:mot()};}if(laOp(['+'])){p++;return mot();}
    let a=goc();while(laOp(['%'])){p++;a={k:'bin',op:'/',a,b:{k:'so',v:100}};}return a;};
  const mu=bin(mot,['^']),nhan=bin(mu,['*','/']),cong=bin(nhan,['+','-']),noi=bin(cong,['&']),ss=bin(noi,['=','<>','<','>','<=','>=']);
  if(!t.length)throw LOI('#NAME?');const cay=ss();if(p<t.length)throw LOI('#NAME?');return cay;}

/* Một "trang tính": dữ liệu + cách tính, độc lập cho từng bài */
function TrangTinh(){
  const o={};let nho={},dang={};
  const that={o,khoa:{},kieu:{}};
  function giaTri(k){
    if(k in nho)return nho[k];
    const raw=o[k];let v;
    if(raw===undefined||raw==='')v=null;
    else if(raw[0]==='='){
      if(dang[k])return LOI('#REF!');
      dang[k]=true;try{v=tinhCT(raw.slice(1));if(laVung(v))v=veDon(v);}catch(e){v=e&&e.loi?e:LOI('#NAME?');}
      delete dang[k];if(v===null)v=0;
    }else{const n=chuanSo(raw);v=n!==null?n:raw;}
    nho[k]=v;return v;}
  function layVung(a,b){const x=tachDc(a.replace(/\$/g,'')),y=tachDc(b.replace(/\$/g,''));
    const c1=Math.min(x.c,y.c),c2=Math.max(x.c,y.c),r1=Math.min(x.r,y.r),r2=Math.max(x.r,y.r),hang=[];
    for(let r=r1;r<=r2;r++){const h=[];for(let c=c1;c<=c2;c++)h.push(giaTri(dc(c,r)));hang.push(h);}
    return {vung:true,hang};}
  const veDon=v=>laVung(v)?(v.hang.length===1&&v.hang[0].length===1?v.hang[0][0]:LOI('#VALUE!')):v;
  const raSo=v=>{v=veDon(v);if(laLoi(v))throw v;if(v===null)return 0;if(typeof v==='number')return v;if(typeof v==='boolean')return v?1:0;
    const n=chuanSo(v);if(n===null)throw LOI('#VALUE!');return n;};
  const raChu=v=>{v=veDon(v);if(laLoi(v))throw v;if(v===null)return '';if(typeof v==='boolean')return v?'TRUE':'FALSE';if(typeof v==='number')return hienSo(v);return v;};
  const raBool=v=>{v=veDon(v);if(laLoi(v))throw v;if(typeof v==='boolean')return v;if(v===null)return false;if(typeof v==='number')return v!==0;
    const u=v.toUpperCase();if(u==='TRUE')return true;if(u==='FALSE')return false;throw LOI('#VALUE!');};
  function tinh(n){
    switch(n.k){
      case 'so':case 'chu':case 'bool':return n.v;
      case 'rong':return null;
      case 'o':return giaTri(n.v.replace(/\$/g,''));
      case 'vung':return layVung(n.a,n.b);
      case 'am':return -raSo(tinh(n.a));
      case 'ham':{const f=HAM[n.ten];if(!f)throw LOI('#NAME?');return f(n.ds);}
      case 'bin':{let a=tinh(n.a),b=tinh(n.b);
        if(n.op==='&')return raChu(a)+raChu(b);
        if(['=','<>','<','>','<=','>='].includes(n.op)){a=veDon(a);b=veDon(b);if(laLoi(a))throw a;if(laLoi(b))throw b;const s=soSanh(a,b);
          return n.op==='='?s===0:n.op==='<>'?s!==0:n.op==='<'?s<0:n.op==='>'?s>0:n.op==='<='?s<=0:s>=0;}
        const x=raSo(a),y=raSo(b);
        if(n.op==='+')return x+y;if(n.op==='-')return x-y;if(n.op==='*')return x*y;
        if(n.op==='/'){if(y===0)throw LOI('#DIV/0!');return x/y;}return Math.pow(x,y);}
    }throw LOI('#NAME?');}
  const phang=ds=>{const kq=[];ds.forEach(d=>{const v=tinh(d);if(laVung(v))v.hang.forEach(h=>h.forEach(x=>kq.push({v:x,vung:true})));else kq.push({v,vung:false});});return kq;};
  const soCuaDs=ds=>{const r=[];phang(ds).forEach(x=>{if(laLoi(x.v))throw x.v;if(x.vung){if(typeof x.v==='number')r.push(x.v);}else if(x.v!==null)r.push(raSo(x.v));});return r;};
  const vp=v=>laVung(v)?[].concat(...v.hang):[v];
  function khop(gt,dk){
    dk=veDon(dk);if(laLoi(dk))throw dk;
    if(typeof dk==='number')return (typeof gt==='number'&&gt===dk)||(typeof gt==='string'&&chuanSo(gt)===dk);
    if(typeof dk==='boolean')return gt===dk;
    if(dk===null)dk='';
    const m=/^(<=|>=|<>|=|<|>)?([\s\S]*)$/.exec(dk),op=m[1]||'=',ve=m[2],so=chuanSo(ve);
    if(so!==null){
      if(typeof gt!=='number'){const g2=typeof gt==='string'?chuanSo(gt):null;if(g2===null)return op==='<>';gt=g2;}
      return op==='='?gt===so:op==='<>'?gt!==so:op==='<'?gt<so:op==='>'?gt>so:op==='<='?gt<=so:gt>=so;}
    if(op==='='||op==='<>'){let bang;
      if(ve==='')bang=gt===null||gt==='';
      else if(typeof gt!=='string')bang=typeof gt==='boolean'&&ve.toUpperCase()===(gt?'TRUE':'FALSE');
      else{const re=new RegExp('^'+ve.toLowerCase().replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/~\*/g,'\u0001').replace(/~\?/g,'\u0002')
        .replace(/\*/g,'[\\s\\S]*').replace(/\?/g,'[\\s\\S]').replace(/\u0001/g,'\\*').replace(/\u0002/g,'\\?')+'$');bang=re.test(gt.toLowerCase());}
      return op==='='?bang:!bang;}
    if(typeof gt!=='string')return false;
    const s=soSanh(gt,ve);return op==='<'?s<0:op==='>'?s>0:op==='<='?s<=0:s>=0;}
  const HAM={
    SUM:ds=>soCuaDs(ds).reduce((a,b)=>a+b,0),
    AVERAGE:ds=>{const s=soCuaDs(ds);if(!s.length)throw LOI('#DIV/0!');return s.reduce((a,b)=>a+b,0)/s.length;},
    MAX:ds=>{const s=soCuaDs(ds);return s.length?Math.max(...s):0;},
    MIN:ds=>{const s=soCuaDs(ds);return s.length?Math.min(...s):0;},
    COUNT:ds=>phang(ds).filter(x=>typeof x.v==='number'||(!x.vung&&typeof x.v==='string'&&chuanSo(x.v)!==null)).length,
    COUNTA:ds=>phang(ds).filter(x=>x.v!==null&&x.v!=='').length,
    COUNTBLANK:ds=>phang(ds).filter(x=>x.v===null||x.v==='').length,
    COUNTIF:ds=>{if(ds.length!==2)throw LOI('#N/A');if(ds[0].k!=='vung'&&ds[0].k!=='o')throw LOI('#VALUE!');const v=tinh(ds[0]),dk=tinh(ds[1]);
      return vp(v).filter(g=>!laLoi(g)&&khop(g,dk)).length;},
    COUNTIFS:ds=>{if(ds.length<2||ds.length%2)throw LOI('#N/A');const cap=[];for(let i=0;i<ds.length;i+=2)cap.push([vp(tinh(ds[i])),tinh(ds[i+1])]);
      const n=cap[0][0].length;if(cap.some(c=>c[0].length!==n))throw LOI('#VALUE!');let d=0;for(let j=0;j<n;j++)if(cap.every(c=>khop(c[0][j],c[1])))d++;return d;},
    SUMIF:ds=>{if(ds.length<2||ds.length>3)throw LOI('#N/A');const vg=vp(tinh(ds[0])),dk=tinh(ds[1]),vt=ds[2]?vp(tinh(ds[2])):vg;let s=0;
      vg.forEach((g,i)=>{if(khop(g,dk)&&typeof vt[i]==='number')s+=vt[i];});return s;},
    AVERAGEIF:ds=>{const vg=vp(tinh(ds[0])),dk=tinh(ds[1]),vt=ds[2]?vp(tinh(ds[2])):vg;let s=0,n=0;
      vg.forEach((g,i)=>{if(khop(g,dk)&&typeof vt[i]==='number'){s+=vt[i];n++;}});if(!n)throw LOI('#DIV/0!');return s/n;},
    SUMIFS:ds=>{const vt=vp(tinh(ds[0])),cap=[];for(let i=1;i<ds.length;i+=2)cap.push([vp(tinh(ds[i])),tinh(ds[i+1])]);let s=0;
      vt.forEach((x,j)=>{if(typeof x==='number'&&cap.every(c=>khop(c[0][j],c[1])))s+=x;});return s;},
    IF:ds=>{if(ds.length<2)throw LOI('#N/A');return raBool(tinh(ds[0]))?veDon(tinh(ds[1])):(ds[2]?veDon(tinh(ds[2])):false);},
    AND:ds=>{let r=true;phang(ds).forEach(x=>{if(x.v!==null)r=raBool(x.v)&&r;});return r;},
    OR:ds=>{let r=false;phang(ds).forEach(x=>{if(x.v!==null)r=raBool(x.v)||r;});return r;},
    NOT:ds=>!raBool(tinh(ds[0])),
    ROUND:ds=>{const x=raSo(tinh(ds[0])),d=ds[1]?raSo(tinh(ds[1])):0,k=Math.pow(10,d);return Math.round(x*k+(x>=0?1e-9:-1e-9))/k;},
    ABS:ds=>Math.abs(raSo(tinh(ds[0]))),
    LEN:ds=>raChu(tinh(ds[0])).length,
    UPPER:ds=>raChu(tinh(ds[0])).toUpperCase(),
    LOWER:ds=>raChu(tinh(ds[0])).toLowerCase()};
  function tinhCT(ct){const cay=phanTich(ct);try{return tinh(cay);}catch(e){if(e&&e.loi)return e;throw e;}}
  that.giaTri=giaTri;that.lamMoi=()=>{nho={};dang={};};
  that.tinhCT=s=>{that.lamMoi();let v;try{v=tinhCT(s);}catch(e){v=e&&e.loi?e:LOI('#NAME?');}return veDon(v);};
  that.HAM=HAM;
  return that;}
const CU_PHAP={COUNTIF:'COUNTIF(<b>range</b>; criteria)',SUM:'SUM(<b>number1</b>; [number2]; …)',AVERAGE:'AVERAGE(<b>number1</b>; …)',
  MAX:'MAX(<b>number1</b>; …)',MIN:'MIN(<b>number1</b>; …)',COUNT:'COUNT(<b>value1</b>; …)',COUNTA:'COUNTA(<b>value1</b>; …)',
  SUMIF:'SUMIF(<b>range</b>; criteria; [sum_range])',COUNTIFS:'COUNTIFS(<b>criteria_range1</b>; criteria1; …)',
  AVERAGEIF:'AVERAGEIF(<b>range</b>; criteria; [average_range])',SUMIFS:'SUMIFS(<b>sum_range</b>; criteria_range1; criteria1; …)',
  IF:'IF(<b>logical_test</b>; [value_if_true]; [value_if_false])',AND:'AND(<b>logical1</b>; …)',OR:'OR(<b>logical1</b>; …)',
  NOT:'NOT(<b>logical</b>)',ROUND:'ROUND(<b>number</b>; num_digits)',ABS:'ABS(<b>number</b>)',LEN:'LEN(<b>text</b>)',
  UPPER:'UPPER(<b>text</b>)',LOWER:'LOWER(<b>text</b>)',COUNTBLANK:'COUNTBLANK(<b>range</b>)'};
const DS_HAM=Object.keys(CU_PHAP).sort();
/* Dời địa chỉ tương đối khi sao chép công thức */
function doiCT(raw,dr,dcol){
  if(!raw||raw[0]!=='=')return raw;let out='',i=0;const s=raw;
  while(i<s.length){
    if(s[i]==='"'){let j=s.indexOf('"',i+1);while(j>=0&&s[j+1]==='"')j=s.indexOf('"',j+2);if(j<0)j=s.length-1;out+=s.slice(i,j+1);i=j+1;continue;}
    const m=/^(\$?)([A-Za-z]{1,2})(\$?)(\d+)(?![A-Za-z0-9_(])/.exec(s.slice(i));
    if(m&&!/[A-Za-z0-9_.]/.test(i>0?s[i-1]:'')){let c=cotSo(m[2].toUpperCase()),r=+m[4];if(!m[1])c+=dcol;if(!m[3])r+=dr;
      out+=(c<1||r<1)?'#REF!':m[1]+soCot(c)+m[3]+r;i+=m[0].length;continue;}
    out+=s[i];i++;}
  return out;}
function chuanHoaNhap(s){
  if(s[0]!=='=')return s;let mo=0,trong=false;
  for(const ch of s){if(ch==='"')trong=!trong;else if(!trong){if(ch==='(')mo++;else if(ch===')')mo--;}}
  while(mo-->0)s+=')';
  return s.replace(/("([^"]|"")*")|([A-Za-z_][A-Za-z0-9_.]*)/g,(m,q,_,id)=>q?q:id.toUpperCase());}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

/* ---------------- 2. Giao diện ---------------- */
const CSS=`
.bt{--xl:#1E7A46;--xl2:#145C33;--cam:#F28C28;--bien:#168DCE;--la:#65B843;margin-top:6px;font-size:13px;line-height:1.3}
.bt *{box-sizing:border-box}
.bt-cua{border:1.5px solid #B9CDBF;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 6px 18px rgba(30,122,70,.16)}
.bt-tieu{display:flex;align-items:center;gap:10px;padding:7px 12px;background:linear-gradient(90deg,#1E7A46,#2E9E5B);color:#fff}
.bt-cham{display:flex;gap:5px}.bt-cham i{width:11px;height:11px;border-radius:50%;display:block;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.55)}
.bt-tep{font-weight:bold;font-size:13px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bt-tep .ic{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:4px;background:#fff;color:#1E7A46;font-size:11px;font-weight:bold;margin-right:6px;vertical-align:-3px}
.bt-ky{font-family:'Segoe Script','Brush Script MT',cursive;font-style:italic;font-size:14px;background:#fff;color:#1E7A46;border-radius:999px;padding:1px 11px 2px;box-shadow:0 0 0 2px #F28C28}
.bt-rib{background:#F4F8F5;border-bottom:1px solid #DCE6DF}
.bt-tabs{display:flex;gap:2px;padding:4px 10px 0;font-size:12.5px;color:#56705F}
.bt-tabs span{padding:4px 10px;border-radius:7px 7px 0 0}
.bt-tabs span.on{background:#fff;color:#1E7A46;font-weight:bold;box-shadow:inset 0 -3px 0 #F28C28}
.bt-cong{display:flex;gap:6px;align-items:center;padding:6px 10px;background:#fff;flex-wrap:wrap}
.bt-nut{font:inherit;font-size:12.5px;display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border:1.5px solid #CFE0D4;border-radius:8px;background:#fff;color:#234;cursor:pointer}
.bt-nut:hover:not(:disabled){border-color:#1E7A46;background:#F0F8F3}
.bt-nut:disabled{opacity:.45;cursor:default}
.bt-nut b{color:#1E7A46;font-family:'Times New Roman',serif;font-style:italic;font-size:15px}
.bt-nut .k{font-size:11px;color:#8A9A90}
.bt-ngan{width:1px;height:22px;background:#DCE6DF;margin:0 2px}
.bt-fbar{display:flex;align-items:center;gap:6px;padding:5px 8px;border-bottom:1px solid #DCE6DF;background:#fff}
.bt-ten{width:64px;height:26px;border:1.5px solid #CFE0D4;border-radius:7px;text-align:center;font:bold 13px Arial;color:#1E7A46;padding:0 4px;background:#F7FBF8}
.bt-fx{display:flex;gap:2px;color:#8A9A90;font-size:13px;padding:0 4px}
.bt-fx b{font-family:'Times New Roman',serif;font-style:italic;font-size:17px;color:#1E7A46}
.bt-fin{flex:1;height:28px;border:1.5px solid transparent;border-radius:7px;font:14px Consolas,'Courier New',monospace;padding:0 8px;outline:none;background:#fff;color:#111;min-width:0}
.bt-fin:focus{border-color:#1E7A46;background:#FBFEFC}
.bt-fin[readonly]{color:#667;background:#F7F9F8}
.bt-vung{position:relative;overflow-x:auto;outline:none;background:#fff}
.bt-luoi{position:relative;user-select:none;-webkit-user-select:none}
.bt-o{position:absolute;border-right:1px solid #E3E8E5;border-bottom:1px solid #E3E8E5;height:24px;line-height:23px;padding:0 5px;white-space:nowrap;overflow:hidden;background:#fff;color:#1d2a22;font-size:13px}
.bt-o.so{text-align:right;font-variant-numeric:tabular-nums}
.bt-o.loi{text-align:center;color:#C62828;font-weight:bold}
.bt-o.bool{text-align:center}
.bt-o.tran{overflow:visible;z-index:1;background:transparent}
.bt-o.dau{background:#F2F6F3;color:#5C7466;text-align:center;font-size:11.5px;font-weight:bold;border-color:#DCE6DF}
.bt-o.goc{background:#E7EFE9}
.bt-o.dau.hl{background:#D7EEDF;color:#145C33;box-shadow:inset 0 -3px 0 #1E7A46}
.bt-o.dau.hh.hl{box-shadow:inset -3px 0 0 #1E7A46}
.bt-o.tieude{font-weight:bold;font-size:14.5px;color:#145C33;letter-spacing:.01em}
.bt-o.th{background:#1E7A46;color:#fff;font-weight:bold;text-align:center;border-color:#2E9E5B}
.bt-o.th2{background:#F28C28;color:#fff;font-weight:bold;text-align:center;border-color:#F5A65A}
.bt-o.dl{border-color:#DDEBE1}
.bt-o.dl.chan{background:#F6FBF7}
.bt-o.dam{font-weight:bold}
.bt-o.dk{background:#FFF8EE;font-weight:bold;color:#8A4B00}
.bt-o.nv{background:#FFF4E2;box-shadow:inset 0 0 0 1.5px #F5B46E}
.bt-o.nv::after{content:'✎';position:absolute;left:3px;top:0;font-size:10px;color:#E08A2E;opacity:.75}
.bt-o.nv.co::after{display:none}
.bt-o.nv.thieu{background:#FFE7C7;box-shadow:inset 0 0 0 2px #F28C28}
.bt-o.nv.ok{background:#E3F5E6;box-shadow:inset 0 0 0 1.5px #2E9E4F;color:#145C33;font-weight:bold}
.bt-o.nv.no{background:#FDE7E7;box-shadow:inset 0 0 0 1.5px #D93025;color:#9B1C1C;font-weight:bold}
.bt-o.nv.ok::after,.bt-o.nv.no::after{display:block;opacity:1;font-weight:bold;font-size:11px;left:4px}
.bt-o.nv.ok::after{content:'✓';color:#2E9E4F}.bt-o.nv.no::after{content:'✗';color:#D93025}
.bt-o.chonvung{background-color:#E6F2EA!important}
.bt-khung{position:absolute;border:2.5px solid #1E7A46;pointer-events:none;z-index:5;display:none;border-radius:2px;box-shadow:0 0 0 1px rgba(255,255,255,.8)}
.bt-tay{position:absolute;width:9px;height:9px;background:#F28C28;border:1.5px solid #fff;border-radius:2px;z-index:6;cursor:crosshair;display:none;box-shadow:0 0 0 1px #F28C28}
.bt-dien{position:absolute;border:2px dashed #F28C28;pointer-events:none;z-index:5;display:none}
.bt-ref{position:absolute;pointer-events:none;z-index:4;border:2px solid;border-radius:2px}
.bt-ed{position:absolute;z-index:8;border:2.5px solid #1E7A46;font:13px Arial,sans-serif;padding:0 4px;outline:none;display:none;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.18);height:28px;color:#111}
.bt-goiy{position:absolute;z-index:9;background:#FFFDEB;border:1px solid #D8C877;font-size:12px;padding:3px 9px;border-radius:6px;display:none;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.15)}
.bt-goiy b{color:#145C33}
.bt-ds{position:absolute;z-index:10;background:#fff;border:1px solid #B9CDBF;border-radius:8px;font-size:12.5px;display:none;box-shadow:0 6px 16px rgba(0,0,0,.18);min-width:170px;max-height:190px;overflow:auto;padding:3px}
.bt-ds div{padding:4px 8px;cursor:pointer;border-radius:5px}.bt-ds div b{color:#1E7A46;font-family:'Times New Roman',serif;font-style:italic}
.bt-ds div.on,.bt-ds div:hover{background:#E2F2E7}
.bt-day{display:flex;align-items:center;gap:8px;background:#F4F8F5;border-top:1px solid #DCE6DF;padding:0 10px;height:30px;font-size:12px;color:#56705F}
.bt-the{align-self:stretch;display:flex;align-items:center;padding:0 16px;background:#fff;color:#1E7A46;font-weight:bold;border-left:1px solid #DCE6DF;border-right:1px solid #DCE6DF;box-shadow:inset 0 -3px 0 #1E7A46}
.bt-them{color:#A9B8AE;font-size:16px}
.bt-tt{margin-left:auto;white-space:nowrap}
.bt-tt .md{display:inline-block;background:#fff;border:1px solid #CFE0D4;border-radius:999px;padding:0 8px;margin-left:6px;color:#1E7A46;font-weight:bold}
.bt-bao{color:#B35A00;font-weight:bold}
.bt-nv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:12px}
.bt-nvo{display:flex;align-items:center;gap:8px;padding:6px 9px;border:1.5px solid #E6DCCB;border-radius:10px;background:#FFFCF6;cursor:pointer;font:inherit;font-size:13.5px;text-align:left;color:#222;min-height:38px}
.bt-nvo:hover{border-color:#F28C28}
.bt-nvo .dc{flex:none;min-width:36px;text-align:center;background:#F28C28;color:#fff;font-weight:bold;font-size:12px;border-radius:6px;padding:2px 5px}
.bt-nvo .nd{flex:1;min-width:0}
.bt-nvo .tt{flex:none;font-size:12px;color:#A08D74}
.bt-nvo.co .tt{color:#2E9E4F;font-weight:bold}
.bt-nvo.thieu{border-color:#F28C28;background:#FFF0DC}
.bt-nvo.ok{border-color:#2E9E4F;background:#EDF8EF}.bt-nvo.ok .dc{background:#2E9E4F}
.bt-nvo.no{border-color:#D93025;background:#FDEEEE}.bt-nvo.no .dc{background:#D93025}
.bt-nvo .nx{display:block;font-size:12px;margin-top:2px;color:#9B1C1C}.bt-nvo.ok .nx{color:#1E7E3A}
.bt-meo{margin-top:10px;border:1.5px dashed #9DCBB0;background:#F4FBF6;border-radius:12px;padding:8px 12px;font-size:13.5px}
.bt-meo summary{cursor:pointer;font-weight:bold;color:#1E7A46}
.bt-meo code{font-family:Consolas,monospace;background:#fff;border:1px solid #CFE0D4;border-radius:4px;padding:0 4px}
.bt-meo ul{margin:6px 0 0;padding-left:18px}
.bt-an{display:none}
`;
function themCSS(){if(document.getElementById('bt-css'))return;const s=document.createElement('style');s.id='bt-css';s.textContent=CSS;document.head.appendChild(s);}

const CAO=24,RD=38,CD=24;
const MAU_REF=['#168DCE','#D93025','#8E5BD8','#2E9E4F','#F28C28','#8C564B'];

/* HTML ban đầu của một bài bảng tính. dk(k, da, lab, kt) để đăng ký ô chấm điểm với khuôn phiếu. */
function html(b,n,dk){
  themCSS();
  const nv=b.nhiemVu||[];
  let an='';
  nv.forEach(t=>{const k='b'+n+'_'+t.o;dk(k,t.dapAn,'B'+n+'.'+t.o);
    an+='<div class="c-chon">'+esc(t.o)+' – '+esc(t.nhan)+'<input class="an" data-k="'+k+'" data-bt-o="'+esc(t.o)+'" tabindex="-1" aria-hidden="true" readonly></div>';});
  const tenTep=esc(b.tenTep||((b.tenTrang||'Sheet1')+'.xlsx'));
  return '<div class="bt" data-bt="'+n+'">'+
    '<div class="bt-cua">'+
      '<div class="bt-tieu"><span class="bt-cham"><i style="background:#F28C28"></i><i style="background:#65B843"></i><i style="background:#168DCE"></i></span>'+
        '<span class="bt-tep"><span class="ic">X</span>'+tenTep+'</span><span class="bt-ky">Cô Thùy Tin</span></div>'+
      '<div class="bt-rib"><div class="bt-tabs"><span>Trang đầu</span><span>Chèn</span><span class="on">Công thức</span><span>Dữ liệu</span></div>'+
        '<div class="bt-cong">'+
          '<button type="button" class="bt-nut" data-l="ham" title="Chèn hàm vào ô đang chọn"><b>ƒx</b> Chèn hàm ▾</button>'+
          '<button type="button" class="bt-nut" data-l="f4" title="Thêm dấu $ cho địa chỉ đang gõ (phím F4)">$ Địa chỉ tuyệt đối <span class="k">F4</span></button>'+
          '<span class="bt-ngan"></span>'+
          '<button type="button" class="bt-nut" data-l="chep" title="Sao chép (Ctrl+C)">⧉ Sao chép</button>'+
          '<button type="button" class="bt-nut" data-l="dan" title="Dán (Ctrl+V)">📋 Dán</button>'+
          '<button type="button" class="bt-nut" data-l="hoan" title="Hoàn tác (Ctrl+Z)">↶ Hoàn tác</button>'+
          '<button type="button" class="bt-nut" data-l="xoa" title="Xoá nội dung ô (Delete)">⌫ Xoá</button>'+
        '</div></div>'+
      '<div class="bt-fbar"><input class="bt-ten" aria-label="Địa chỉ ô"><span class="bt-fx"><b>ƒx</b></span>'+
        '<input class="bt-fin" spellcheck="false" autocomplete="off" aria-label="Thanh công thức"></div>'+
      '<div class="bt-vung" tabindex="0" aria-label="Trang tính"><div class="bt-luoi"></div></div>'+
      '<div class="bt-day"><span class="bt-the">'+esc(b.tenTrang||'Sheet1')+'</span><span class="bt-them">+</span><span class="bt-bao"></span>'+
        '<span class="bt-tt"></span></div>'+
    '</div>'+
    '<div class="bt-nv"></div>'+
    (b.meo?'<details class="bt-meo"'+(b.moMeo?' open':'')+'><summary>💡 Gợi ý</summary>'+b.meo+'</details>':'')+
    '<div class="bt-an">'+an+'</div>'+
  '</div>';
}

const BAI=[];
/* Gắn hành vi cho mọi bài bảng tính trong trang. P = phiếu, KT = bảng hàm chấm của khuôn phiếu */
function khoiDong(P,KT){
  document.querySelectorAll('[data-bt]').forEach(goc=>{
    const n=+goc.dataset.bt,b=P.bai[n-1];BAI.push(gan(goc,b,n,KT));});
}

function gan(goc,b,n,KT){
  const T=TrangTinh(),o=T.o,khoa=T.khoa,kieu=T.kieu;
  const SC=b.soCot||8,SH=b.soHang||30,NV={},nvDs=b.nhiemVu||[];
  const rong=c=>(b.doRong&&b.doRong[soCot(c)])||80;
  const q=s=>goc.querySelector(s);
  const vung=q('.bt-vung'),luoi=q('.bt-luoi'),fin=q('.bt-fin'),ten=q('.bt-ten'),bao=q('.bt-bao'),tt=q('.bt-tt');
  const inp={};goc.querySelectorAll('.bt-an [data-k]').forEach(i=>{inp[i.dataset.btO]=i;});
  // dữ liệu
  (b.duLieu||[]).forEach(d=>{o[d[0]]=String(d[1]);khoa[d[0]]=true;if(d[2])kieu[d[0]]=d[2];});
  (b.bang||[]).forEach(B=>{const p=tachDc(B.o);B.hang.forEach((h,i)=>h.forEach((v,j)=>{const k=dc(p.c+j,p.r+i);
    if(v===null||v===undefined||v==='')return;o[k]=String(v);khoa[k]=true;
    kieu[k]=i===0&&B.dau!==false?(B.kieuDau||'th'):((B.kieu||'dl')+((i%2===0)?' chan':''));}));});
  (b.khoaThem||[]).forEach(k=>{khoa[k]=true;});
  nvDs.forEach((t,i)=>{NV[t.o]={i,t};});
  // kết quả đúng tính trên dữ liệu gốc
  const DUNG={};nvDs.forEach(t=>{DUNG[t.o]=T.tinhCT(String(t.dapAn).replace(/^=/,''));});
  // chấm một ô: v là công thức em gõ
  const daKhoa=()=>{const i=Object.values(inp)[0];return !!(i&&i.disabled);};
  function chamO(t,v){
    const raw=String(v||'').trim();
    const cu=o[t.o];if(raw)o[t.o]=raw;else delete o[t.o];T.lamMoi();
    const gt=T.giaTri(t.o);if(cu===undefined)delete o[t.o];else o[t.o]=cu;T.lamMoi();
    const dd=DUNG[t.o],coHam=!t.ham||new RegExp('\\b'+t.ham+'\\s*\\(','i').test(raw);
    const dungGT=!laLoi(gt)&&gt!==null&&typeof gt===typeof dd&&soSanh(gt,dd)===0;
    let nx,ok=false;
    if(!raw)nx='Chưa làm.';
    else if(raw[0]!=='=')nx='Em gõ thẳng giá trị, chưa dùng công thức.';
    else if(laLoi(gt))nx='Công thức bị lỗi '+gt.loi+'.';
    else if(!coHam)nx='Cần dùng hàm '+t.ham+'.';
    else if(!dungGT)nx='Kết quả chưa đúng – xem lại vùng dữ liệu và điều kiện.';
    else{ok=true;nx='Đúng.';}
    return {ok,nx,kq:hienGT(gt)};}
  nvDs.forEach(t=>{KT['b'+n+'_'+t.o]=v=>chamO(t,v).ok;});

  /* --- dựng lưới --- */
  const x0=[RD];for(let c=1;c<=SC;c++)x0.push(x0[c-1]+rong(c));
  luoi.style.width=x0[SC]+'px';luoi.style.height=(CD+SH*CAO)+'px';
  const oDom={};let h='<div class="bt-o dau goc" style="left:0;top:0;width:'+RD+'px;height:'+CD+'px"></div>';
  for(let c=1;c<=SC;c++)h+='<div class="bt-o dau" data-hc="'+c+'" style="left:'+x0[c-1]+'px;top:0;width:'+rong(c)+'px;height:'+CD+'px">'+soCot(c)+'</div>';
  for(let r=1;r<=SH;r++){h+='<div class="bt-o dau hh" data-hr="'+r+'" style="left:0;top:'+(CD+(r-1)*CAO)+'px;width:'+RD+'px">'+r+'</div>';
    for(let c=1;c<=SC;c++)h+='<div class="bt-o" data-o="'+dc(c,r)+'" style="left:'+x0[c-1]+'px;top:'+(CD+(r-1)*CAO)+'px;width:'+rong(c)+'px"></div>';}
  h+='<div class="bt-khung"></div><div class="bt-tay"></div><div class="bt-dien"></div>'+
     '<input class="bt-ed" spellcheck="false" autocomplete="off" aria-label="Nhập nội dung ô"><div class="bt-goiy"></div><div class="bt-ds" role="listbox"></div>';
  luoi.innerHTML=h;
  luoi.querySelectorAll('[data-o]').forEach(e=>{oDom[e.dataset.o]=e;});
  const khung=q('.bt-khung'),tay=q('.bt-tay'),dien=q('.bt-dien'),ed=q('.bt-ed'),goiy=q('.bt-goiy'),dsh=q('.bt-ds');
  const hcn=(c,r)=>({x:x0[c-1],y:CD+(r-1)*CAO,w:rong(c),h:CAO});

  let chon={c:1,r:1},neo={c:1,r:1},sua=null,chepTu=null,keo=null,troNeo=null,troDoan=null,hamChon=0;
  const lichSu=[];
  const daNop=()=>{const i=Object.values(inp)[0];return !!(i&&(i.classList.contains('ok')||i.classList.contains('no')));};

  function veO(k){
    const e=oDom[k];if(!e)return;const v=T.giaTri(k),cl=['bt-o'];
    if(kieu[k])cl.push(kieu[k]);
    if(NV[k]){cl.push('nv');if(o[k])cl.push('co');const i=inp[k];
      if(i){if(i.classList.contains('ok'))cl.push('ok');else if(i.classList.contains('no'))cl.push('no');else if(i.classList.contains('thieu')&&!o[k])cl.push('thieu');}}
    if(typeof v==='number')cl.push('so');else if(laLoi(v))cl.push('loi');else if(typeof v==='boolean')cl.push('bool');
    else if(typeof v==='string'&&v){const p=tachDc(k),ke=dc(p.c+1,p.r);if(p.c<SC&&!o[ke]&&!NV[ke])cl.push('tran');}
    e.className=cl.join(' ');e.textContent=hienGT(v);}
  function veNV(){
    const box=q('.bt-nv');let s='';const nop=daNop();
    nvDs.forEach(t=>{const i=inp[t.o],co=!!o[t.o];let cl='bt-nvo'+(co?' co':''),tr=co?'✎ đã nhập':'chưa làm',nx='';
      if(nop){const r=chamO(t,i.value);cl+=r.ok?' ok':' no';tr=r.ok?'✅':'❌';nx='<span class="nx">'+esc(r.nx)+'</span>';}
      else if(i&&i.classList.contains('thieu')&&!co)cl+=' thieu';
      s+='<button type="button" class="'+cl+'" data-den="'+t.o+'"><span class="dc">'+t.o+'</span><span class="nd">'+t.nhan+nx+'</span><span class="tt">'+tr+'</span></button>';});
    box.innerHTML=s;}
  function veHet(){T.lamMoi();for(const k in oDom)veO(k);veNV();veChon();}
  const vc=()=>({c1:Math.min(chon.c,neo.c),c2:Math.max(chon.c,neo.c),r1:Math.min(chon.r,neo.r),r2:Math.max(chon.r,neo.r)});
  function veChon(){
    const v=vc(),a=hcn(v.c1,v.r1),z=hcn(v.c2,v.r2),k=dc(chon.c,chon.r);
    khung.style.cssText='display:block;left:'+(a.x-1)+'px;top:'+(a.y-1)+'px;width:'+(z.x+z.w-a.x+1)+'px;height:'+(z.y+z.h-a.y+1)+'px';
    tay.style.cssText='display:'+(daNop()||daKhoa()?'none':'block')+';left:'+(z.x+z.w-5)+'px;top:'+(z.y+z.h-5)+'px';
    luoi.querySelectorAll('.hl').forEach(x=>x.classList.remove('hl'));luoi.querySelectorAll('.chonvung').forEach(x=>x.classList.remove('chonvung'));
    for(let c=v.c1;c<=v.c2;c++)luoi.querySelector('[data-hc="'+c+'"]').classList.add('hl');
    for(let r=v.r1;r<=v.r2;r++)luoi.querySelector('[data-hr="'+r+'"]').classList.add('hl');
    const nhieu=v.c1!==v.c2||v.r1!==v.r2;
    if(nhieu)for(let c=v.c1;c<=v.c2;c++)for(let r=v.r1;r<=v.r2;r++)if(!(c===chon.c&&r===chon.r))oDom[dc(c,r)].classList.add('chonvung');
    ten.value=nhieu?dc(v.c1,v.r1)+':'+dc(v.c2,v.r2):k;
    if(!sua){fin.value=o[k]||'';fin.readOnly=!!khoa[k]||daNop()||daKhoa();}
    // thanh trạng thái kiểu Excel
    let md=sua?(coTheTro()?'Trỏ ô':'Nhập'):'Sẵn sàng',ex='';
    if(nhieu&&!sua){let dem=0,tong=0,coSo=0;for(let c=v.c1;c<=v.c2;c++)for(let r=v.r1;r<=v.r2;r++){const g=T.giaTri(dc(c,r));if(g!==null&&g!=='')dem++;if(typeof g==='number'){tong+=g;coSo++;}}
      ex='Số ô có dữ liệu: <b>'+dem+'</b>'+(coSo?' · Tổng: <b>'+hienGT(tong)+'</b>':'');}
    tt.innerHTML=ex+'<span class="md">'+md+'</span>';
    // cuộn ngang cho thấy ô
    const rc=hcn(chon.c,chon.r);
    if(rc.x-RD<vung.scrollLeft)vung.scrollLeft=rc.x-RD;
    if(rc.x+rc.w>vung.scrollLeft+vung.clientWidth)vung.scrollLeft=rc.x+rc.w-vung.clientWidth+4;}
  function diToi(c,r,giu){c=Math.max(1,Math.min(SC,c));r=Math.max(1,Math.min(SH,r));chon={c,r};if(!giu)neo={c,r};veChon();}
  function thongBao(s){bao.textContent=s;clearTimeout(thongBao.h);thongBao.h=setTimeout(()=>{bao.textContent='';},3500);}
  // ghi ô → đồng bộ sang ô chấm điểm ẩn của khuôn phiếu
  let dangDongBo=false;
  function dongBo(k){const i=inp[k];if(!i)return;const v=o[k]||'';if(i.value!==v){i.value=v;i.classList.remove('thieu');dangDongBo=true;
    i.dispatchEvent(new Event('change',{bubbles:true}));dangDongBo=false;}}
  function chupLai(){const s={};for(const k in o)if(!khoa[k])s[k]=o[k];lichSu.push(s);if(lichSu.length>50)lichSu.shift();}
  function ghi(k,raw){if(khoa[k]||daNop()||daKhoa())return false;raw=raw||'';if(raw.trim()==='')delete o[k];else o[k]=raw;dongBo(k);return true;}
  function hoanTac(){if(daNop()||daKhoa())return;const s=lichSu.pop();if(!s){thongBao('Không còn gì để hoàn tác.');return;}
    for(const k in o)if(!khoa[k])delete o[k];Object.assign(o,s);Object.keys(inp).forEach(dongBo);veHet();}
  // nhận giá trị khuôn phiếu đặt vào ô ẩn (xoá bài, chế độ chiếu đáp án, kiểm thử)
  Object.entries(inp).forEach(([k,i])=>{
    i.addEventListener('change',()=>{if(dangDongBo)return;if((o[k]||'')!==i.value){if(i.value)o[k]=i.value;else delete o[k];veHet();}});
    i.veLai=()=>{if((o[k]||'')!==i.value){if(i.value)o[k]=i.value;else delete o[k];}veHet();};});

  /* --- sửa ô --- */
  function batDauSua(nguon,khoiTao){
    const k=dc(chon.c,chon.r);
    if(daNop()){thongBao('Em đã nộp bài, không sửa được nữa.');return;}
    if(daKhoa())return;
    if(khoa[k]){thongBao('Ô '+k+' là dữ liệu có sẵn, không sửa được.');return;}
    sua={k,nguon};
    if(nguon==='o'){const r=hcn(chon.c,chon.r);
      ed.style.display='block';ed.style.left=(r.x-2)+'px';ed.style.top=(r.y-2)+'px';ed.style.width=Math.max(r.w+4,200)+'px';
      ed.value=khoiTao!==undefined?khoiTao:(o[k]||'');fin.value=ed.value;ed.focus({preventScroll:true});ed.setSelectionRange(ed.value.length,ed.value.length);}
    else fin.focus();
    capNhatGoiY();veChon();}
  const dangGo=()=>sua?(sua.nguon==='o'?ed:fin):null;
  function ketThuc(luu,buoc){
    if(!sua)return;const nd=dangGo().value,k=sua.k;
    ed.style.display='none';goiy.style.display='none';dsh.style.display='none';xoaRef();sua=null;
    if(luu){const moi=chuanHoaNhap(nd);if(moi!==(o[k]||'')){chupLai();ghi(k,moi);}}
    fin.blur();ed.blur();veHet();
    if(buoc)diToi(chon.c+buoc[0],chon.r+buoc[1]);else veChon();
    vung.focus({preventScroll:true});}
  function coTheTro(){const el=dangGo();if(!el)return false;const v=el.value;if(v[0]!=='=')return false;
    return /[=(,;+\-*/^&<>:]$/.test(v.slice(0,el.selectionStart).replace(/\s+$/,''));}
  function chenDc(a,z,moi){const el=dangGo(),v=el.value,s=a===z?a:a+':'+z;let bd,kt;
    if(troDoan&&!moi){bd=troDoan.bd;kt=troDoan.kt;}else{bd=el.selectionStart;kt=el.selectionEnd;}
    el.value=v.slice(0,bd)+s+v.slice(kt);troDoan={bd,kt:bd+s.length};el.setSelectionRange(bd+s.length,bd+s.length);
    if(el===ed)fin.value=ed.value;capNhatGoiY();veRef();}
  const xoaRef=()=>luoi.querySelectorAll('.bt-ref').forEach(x=>x.remove());
  function veRef(){xoaRef();const el=dangGo();if(!el||el.value[0]!=='=')return;
    const re=/("([^"]|"")*")|(\$?[A-Za-z]{1,2}\$?\d+)(:(\$?[A-Za-z]{1,2}\$?\d+))?(?![A-Za-z0-9_(])/g;let m,i=0;
    while((m=re.exec(el.value))){if(m[1])continue;
      const a=tachDc(m[3].replace(/\$/g,'')),z=m[5]?tachDc(m[5].replace(/\$/g,'')):a;
      if(!a||!z||Math.max(a.c,z.c)>SC||Math.max(a.r,z.r)>SH)continue;
      const p=hcn(Math.min(a.c,z.c),Math.min(a.r,z.r)),w=hcn(Math.max(a.c,z.c),Math.max(a.r,z.r)),mau=MAU_REF[i++%MAU_REF.length];
      const d=document.createElement('div');d.className='bt-ref';
      d.style.cssText='left:'+p.x+'px;top:'+p.y+'px;width:'+(w.x+w.w-p.x)+'px;height:'+(w.y+w.h-p.y)+'px;border-color:'+mau+';background:'+mau+'14';luoi.appendChild(d);}}
  function viTriPopup(){ // dưới ô đang sửa (toạ độ trong lưới)
    const r=hcn(chon.c,chon.r);
    if(sua&&sua.nguon==='o')return {x:r.x,y:r.y+r.h+4};
    return {x:Math.max(0,vung.scrollLeft+4),y:2};}
  function capNhatGoiY(){
    const el=dangGo();if(!el||el.value[0]!=='='){goiy.style.display='none';dsh.style.display='none';veChon();return;}
    const v=el.value,truoc=v.slice(0,el.selectionStart),pt=viTriPopup();
    const m=/([A-Za-z]+)$/.exec(truoc);let ds=[];
    if(m&&!/[A-Za-z0-9$"]/.test(truoc[truoc.length-m[1].length-1]||'')&&!/^[A-Za-z]{1,2}\d/.test(m[1])){const tien=m[1].toUpperCase();ds=DS_HAM.filter(x=>x.startsWith(tien));}
    if(ds.length){hamChon=Math.min(hamChon,ds.length-1);
      dsh.innerHTML=ds.map((x,i)=>'<div data-h="'+x+'" class="'+(i===hamChon?'on':'')+'"><b>ƒx</b> '+x+'</div>').join('');
      dsh.style.left=pt.x+'px';dsh.style.top=pt.y+'px';dsh.style.display='block';dsh.dataset.tien=m[1];}
    else{dsh.style.display='none';hamChon=0;}
    let sau=0,tenH=null,nk=false;
    for(let i=truoc.length-1;i>=0;i--){const ch=truoc[i];if(ch==='"'){nk=!nk;continue;}if(nk)continue;
      if(ch===')')sau++;else if(ch==='('){if(sau===0){const mm=/([A-Za-z]+)\s*$/.exec(truoc.slice(0,i));if(mm)tenH=mm[1].toUpperCase();break;}sau--;}}
    if(tenH&&CU_PHAP[tenH]&&!ds.length){goiy.innerHTML=CU_PHAP[tenH];goiy.style.left=pt.x+'px';goiy.style.top=pt.y+'px';goiy.style.display='block';}
    else goiy.style.display='none';
    veChon();}
  function chonHam(x){const el=dangGo(),v=el.value,p=el.selectionStart,tien=dsh.dataset.tien||'',bd=p-tien.length;
    el.value=v.slice(0,bd)+x+'('+v.slice(p);const c=bd+x.length+1;el.setSelectionRange(c,c);if(el===ed)fin.value=ed.value;
    dsh.style.display='none';el.focus();capNhatGoiY();veRef();}
  dsh.addEventListener('mousedown',e=>{const d=e.target.closest('[data-h]');if(d){e.preventDefault();chonHam(d.dataset.h);}});
  function nhanF4(){const el=dangGo();if(!el)return;const v=el.value,p=el.selectionStart;
    const vong=s=>{const x=/^(\$?)([A-Za-z]{1,2})(\$?)(\d+)$/.exec(s),c=x[2].toUpperCase(),r=x[4];
      return !x[1]&&!x[3]?'$'+c+'$'+r:x[1]&&x[3]?c+'$'+r:!x[1]&&x[3]?'$'+c+r:c+r;};
    const re=/(\$?[A-Za-z]{1,2}\$?\d+)(:\$?[A-Za-z]{1,2}\$?\d+)?/g;let m;
    while((m=re.exec(v))){const bd=m.index,kt=bd+m[0].length;
      if(p>=bd&&p<=kt){const moi=vong(m[1])+(m[2]?':'+vong(m[2].slice(1)):'');el.value=v.slice(0,bd)+moi+v.slice(kt);
        el.setSelectionRange(bd+moi.length,bd+moi.length);if(el===ed)fin.value=ed.value;troDoan=null;veRef();return;}}
    thongBao('Đặt con trỏ vào một địa chỉ ô (VD: E4:E23) rồi nhấn F4.');}

  /* --- chuột --- */
  const tiLe=()=>{const r=luoi.getBoundingClientRect();return r.width/luoi.offsetWidth||1;};
  function oTai(x,y){const r=luoi.getBoundingClientRect(),s=tiLe(),lx=(x-r.left)/s,ly=(y-r.top)/s;let c=1;
    while(c<SC&&lx>x0[c])c++;const rr=Math.floor((ly-CD)/CAO)+1;return {c:Math.max(1,Math.min(SC,c)),r:Math.max(1,Math.min(SH,rr))};}
  luoi.addEventListener('pointerdown',e=>{
    if(e.button>0)return;const t=e.target;
    if(t===ed||t.closest('.bt-ds'))return;
    if(t===tay){e.preventDefault();keo={kieu:'dien'};return;}
    const k=t.dataset&&t.dataset.o;if(!k)return;const p=tachDc(k);
    if(sua&&coTheTro()){e.preventDefault();troNeo=p;chenDc(k,k,true);keo={kieu:'tro'};return;}
    if(sua)ketThuc(true);
    e.preventDefault();vung.focus({preventScroll:true});
    if(e.shiftKey)diToi(p.c,p.r,true);else diToi(p.c,p.r);
    if(e.pointerType==='touch'&&!khoa[k]&&!daNop()){batDauSua('o');return;}
    keo={kieu:'chon'};});
  luoi.addEventListener('mousedown',e=>{if(sua&&e.target!==ed)e.preventDefault();});  // giữ con trỏ trong ô đang gõ
  luoi.addEventListener('dblclick',e=>{const k=e.target.dataset&&e.target.dataset.o;if(k&&!sua)batDauSua('o');});
  document.addEventListener('pointermove',e=>{
    if(!keo)return;const p=oTai(e.clientX,e.clientY);
    if(keo.kieu==='chon'){chon=p;veChon();}
    else if(keo.kieu==='tro')chenDc(dc(troNeo.c,troNeo.r),dc(p.c,p.r));
    else if(keo.kieu==='dien'){const v=vc();let c2=v.c2,r2=v.r2;if(p.r>v.r2)r2=p.r;else if(p.c>v.c2)c2=p.c;keo.toi={c:c2,r:r2};
      const a=hcn(v.c1,v.r1),z=hcn(c2,r2);dien.style.cssText='display:block;left:'+(a.x-1)+'px;top:'+(a.y-1)+'px;width:'+(z.x+z.w-a.x+1)+'px;height:'+(z.y+z.h-a.y+1)+'px';}});
  document.addEventListener('pointerup',()=>{
    if(!keo)return;
    if(keo.kieu==='dien'&&keo.toi)dienXuong(keo.toi);
    dien.style.display='none';
    if(keo.kieu==='tro'){troDoan=null;const el=dangGo();if(el)el.focus();}
    keo=null;});
  function dienXuong(toi){
    if(daNop()||daKhoa())return;const v=vc();let bi=0;chupLai();
    for(let c=v.c1;c<=toi.c;c++)for(let r=v.r1;r<=toi.r;r++){
      if(c<=v.c2&&r<=v.r2)continue;
      const sc=c<=v.c2?c:v.c1+((c-v.c1)%(v.c2-v.c1+1)),sr=r<=v.r2?r:v.r1+((r-v.r1)%(v.r2-v.r1+1));
      if(khoa[dc(c,r)]){bi++;continue;}ghi(dc(c,r),doiCT(o[dc(sc,sr)]||'',r-sr,c-sc));}
    neo={c:v.c1,r:v.r1};chon={c:toi.c,r:toi.r};veHet();
    if(bi)thongBao('Bỏ qua '+bi+' ô dữ liệu có sẵn.');}
  function chep(){chepTu=vc();thongBao('Đã sao chép '+ten.value+' – chọn ô rồi bấm Dán (Ctrl+V).');}
  function dan(){
    if(!chepTu||daNop()||daKhoa()){if(!chepTu)thongBao('Em chưa sao chép ô nào.');return;}
    const s=chepTu,t=vc(),hh=s.r2-s.r1+1,ww=s.c2-s.c1+1;let bi=0;chupLai();
    const lr=Math.max(1,Math.floor((t.r2-t.r1+1)/hh)),lc=Math.max(1,Math.floor((t.c2-t.c1+1)/ww));
    for(let a=0;a<lr;a++)for(let z=0;z<lc;z++)for(let i=0;i<hh;i++)for(let j=0;j<ww;j++){
      const sc=s.c1+j,sr=s.r1+i,tc=t.c1+z*ww+j,tr=t.r1+a*hh+i;if(tc>SC||tr>SH)continue;
      if(khoa[dc(tc,tr)]){bi++;continue;}ghi(dc(tc,tr),doiCT(o[dc(sc,sr)]||'',tr-sr,tc-sc));}
    veHet();if(bi)thongBao('Bỏ qua '+bi+' ô dữ liệu có sẵn.');}
  function xoaVung(){if(daNop()||daKhoa())return;const v=vc();let bi=0,co=false;
    for(let c=v.c1;c<=v.c2;c++)for(let r=v.r1;r<=v.r2;r++){const k=dc(c,r);if(khoa[k])bi++;else if(o[k])co=true;}
    if(co){chupLai();for(let c=v.c1;c<=v.c2;c++)for(let r=v.r1;r<=v.r2;r++)ghi(dc(c,r),'');veHet();}
    else if(bi)thongBao('Ô dữ liệu có sẵn, không xoá được.');}

  /* --- bàn phím --- */
  function phim(e){
    if(sua){
      if(dsh.style.display==='block'){const nn=dsh.children.length;
        if(e.key==='ArrowDown'){e.preventDefault();hamChon=(hamChon+1)%nn;capNhatGoiY();return;}
        if(e.key==='ArrowUp'){e.preventDefault();hamChon=(hamChon-1+nn)%nn;capNhatGoiY();return;}
        if(e.key==='Tab'){e.preventDefault();chonHam(dsh.children[hamChon].dataset.h);return;}}
      if(e.key==='Enter'){e.preventDefault();ketThuc(true,e.shiftKey?[0,-1]:[0,1]);return;}
      if(e.key==='Tab'){e.preventDefault();ketThuc(true,e.shiftKey?[-1,0]:[1,0]);return;}
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();ketThuc(false);return;}
      if(e.key==='F4'){e.preventDefault();nhanF4();return;}
      return;}
    const ctrl=e.ctrlKey||e.metaKey,key=e.key.toLowerCase();
    const mv={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(mv){e.preventDefault();diToi(chon.c+mv[0],chon.r+mv[1],e.shiftKey);return;}
    if(e.key==='Enter'){e.preventDefault();diToi(chon.c,chon.r+(e.shiftKey?-1:1));return;}
    if(e.key==='Tab'){e.preventDefault();diToi(chon.c+(e.shiftKey?-1:1),chon.r);return;}
    if(e.key==='F2'){e.preventDefault();batDauSua('o');return;}
    if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();xoaVung();return;}
    if(ctrl&&key==='c'){e.preventDefault();chep();return;}
    if(ctrl&&key==='v'){e.preventDefault();dan();return;}
    if(ctrl&&key==='z'){e.preventDefault();hoanTac();return;}
    if(ctrl&&key==='d'){e.preventDefault();const v=vc();if(v.r2>v.r1){neo={c:v.c1,r:v.r1};chon={c:v.c2,r:v.r1};dienXuong({c:v.c2,r:v.r2});}return;}
    if(ctrl||e.altKey)return;
    if(e.key.length===1){e.preventDefault();batDauSua('o',e.key);}}
  vung.addEventListener('keydown',phim);fin.addEventListener('keydown',phim);  // ô sửa nằm trong vùng lưới nên phím tự nổi lên vùng
  ed.addEventListener('input',()=>{fin.value=ed.value;troDoan=null;capNhatGoiY();veRef();});
  ed.addEventListener('click',()=>{troDoan=null;capNhatGoiY();});
  ed.addEventListener('blur',()=>{setTimeout(()=>{if(sua&&sua.nguon==='o'&&document.activeElement!==ed&&document.activeElement!==fin&&!keo)ketThuc(true);},120);});
  fin.addEventListener('focus',()=>{
    if(sua&&sua.nguon==='o'){const vv=ed.value,p=ed.selectionStart;ed.style.display='none';sua.nguon='fx';fin.value=vv;setTimeout(()=>fin.setSelectionRange(p,p),0);return;}
    if(!sua){const k=dc(chon.c,chon.r);if(khoa[k]||daNop()||daKhoa()){fin.blur();if(khoa[k])thongBao('Ô '+k+' là dữ liệu có sẵn, không sửa được.');return;}sua={k,nguon:'fx'};}
    capNhatGoiY();veRef();});
  fin.addEventListener('input',()=>{troDoan=null;capNhatGoiY();veRef();});
  fin.addEventListener('click',()=>{troDoan=null;capNhatGoiY();});
  fin.addEventListener('blur',()=>{setTimeout(()=>{if(sua&&sua.nguon==='fx'&&document.activeElement!==fin&&!keo)ketThuc(true);},150);});
  ten.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const p=tachDc(ten.value.trim().split(':')[0]);
    if(p&&p.c<=SC&&p.r<=SH)diToi(p.c,p.r);else veChon();vung.focus({preventScroll:true});}});
  // nút trên dải công cụ
  goc.querySelector('.bt-cong').addEventListener('mousedown',e=>{if(e.target.closest('.bt-nut'))e.preventDefault();});
  goc.querySelector('.bt-cong').addEventListener('click',e=>{const nb=e.target.closest('[data-l]');if(!nb)return;const l=nb.dataset.l;
    if(l==='f4'){if(sua)nhanF4();else thongBao('Đang gõ công thức thì bấm nút này (hoặc phím F4) để thêm dấu $.');return;}
    if(sua)ketThuc(true);
    if(l==='chep')chep();else if(l==='dan')dan();else if(l==='hoan')hoanTac();else if(l==='xoa')xoaVung();
    else if(l==='ham'){const k=dc(chon.c,chon.r);if(khoa[k]||daNop()||daKhoa()){thongBao('Chọn một ô trống (ô màu cam) trước nhé.');return;}
      batDauSua('o',o[k]&&o[k][0]==='='?o[k]:'=');const el=dangGo();el.setSelectionRange(el.value.length,el.value.length);
      const pt=viTriPopup();dsh.innerHTML=DS_HAM.map((x,i)=>'<div data-h="'+x+'" class="'+(i===0?'on':'')+'"><b>ƒx</b> '+x+'</div>').join('');
      dsh.dataset.tien='';hamChon=0;dsh.style.left=pt.x+'px';dsh.style.top=pt.y+'px';dsh.style.display='block';return;}
    if(!sua)vung.focus({preventScroll:true});});
  q('.bt-nv').addEventListener('click',e=>{const d=e.target.closest('[data-den]');if(!d)return;if(sua)ketThuc(true);const p=tachDc(d.dataset.den);
    diToi(p.c,p.r);vung.focus({preventScroll:true});oDom[d.dataset.den].scrollIntoView({behavior:'smooth',block:'center'});});

  // khởi động
  const dau=tachDc(nvDs[0]?nvDs[0].o:'A1');chon={c:dau.c,r:dau.r};neo={...chon};
  veHet();
  // Mô tả công thức em đã gõ (gửi kèm chi tiết điểm, không chứa dấu ; để trang tổng hợp đọc đúng)
  return {n,congThuc:()=>nvDs.map(t=>'B'+n+'.'+t.o+': '+((o[t.o]||'(trống)').replace(/;/g,','))).join(' | '),dongSua:()=>{if(sua)ketThuc(true);}};
}

window.BangTinh={html,khoiDong,BAI,TrangTinh,doiCT,chuanHoaNhap,
  congThuc:()=>BAI.map(x=>x.congThuc()).join(' | '),dongSua:()=>BAI.forEach(x=>x.dongSua())};
})();
