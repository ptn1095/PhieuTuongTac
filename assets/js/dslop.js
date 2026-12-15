/* Danh sách lớp của cô (dùng chung cho Khu vườn lớp học và Ngẫu nhiên cùng cô Thùy Tin).
   Dữ liệu CHỈ lưu trong bộ nhớ trình duyệt của máy cô (localStorage của ptn1095.github.io),
   không đưa lên mạng, không nằm trong kho GitHub. Máy nào chưa mở file Excel thì không có dữ liệu.
   Nhóm tự tạo (vd. Đội tuyển) chỉ lưu MÃ học sinh. */
(function () {
  'use strict';
  var DL = 'vuonlop_dl', NHOM = 'vuonlop_nhom';
  var NHOM_MAC_DINH = [{ ten: 'Đội tuyển Tin K2-3', ma: [] }];
  function lay(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function dat(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  var DS = {
    coDuLieu: function () { return !!lay(DL); },
    /* d = {hs:[{ma,ten,ns:{d,m,y},gt,khoi,lop}], gv:[{lop,khoi,phong,gvcn,emcn,sdtcn,gvbt,embt,sdtbt,gc}]} */
    luu: function (d) {
      var gon = {
        capNhat: new Date().toLocaleDateString('vi-VN'),
        hs: d.hs.map(function (h) { return { ma: h.ma, ten: h.ten, ns: h.ns, gt: h.gt, khoi: h.khoi, lop: h.lop }; }),
        gv: d.gv
      };
      return dat(DL, JSON.stringify(gon));
    },
    tai: function () { try { return JSON.parse(lay(DL) || 'null'); } catch (e) { return null; } },
    quenMay: function () { dat(DL, null); dat(NHOM, null); },
    nhom: function () {
      try { var v = JSON.parse(lay(NHOM) || 'null'); if (Array.isArray(v)) return v; } catch (e) {}
      return JSON.parse(JSON.stringify(NHOM_MAC_DINH));
    },
    luuNhom: function (a) { dat(NHOM, JSON.stringify(a)); },
    /* [{ten, khoi, nhom, tenHS:[...]}]: nhóm tự tạo trước, rồi các lớp theo khối */
    cacLop: function (d) {
      d = d || DS.tai(); if (!d) return [];
      var theoLop = {}, theoMa = {};
      d.hs.forEach(function (h) {
        (theoLop[h.lop] = theoLop[h.lop] || { ten: h.lop, khoi: h.khoi, tenHS: [] }).tenHS.push(h.ten);
        if (h.ma) theoMa[h.ma] = h;
      });
      var ds = Object.keys(theoLop).map(function (k) { return theoLop[k]; });
      ds.sort(function (a, b) { return (a.khoi - b.khoi) || String(a.ten).localeCompare(b.ten, 'vi', { numeric: true }); });
      var nh = DS.nhom().map(function (n) {
        return { ten: n.ten, khoi: 'ĐT', nhom: true, tenHS: n.ma.map(function (m) { return theoMa[m] && theoMa[m].ten; }).filter(Boolean) };
      });
      return nh.concat(ds);
    }
  };
  window.DSLop = DS;
})();
