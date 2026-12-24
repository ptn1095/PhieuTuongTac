# Kho phiếu bài tập tương tác – Cô Thùy Tin

Trang web: https://ptn1095.github.io/PhieuTuongTac/ (GitHub Pages, nhánh `main`).
Người dùng là giáo viên, trao đổi bằng tiếng Việt, ngắn gọn, không dùng thuật ngữ kỹ thuật.

Tạo hoặc sửa phiếu: làm theo skill `.claude/skills/phieu-tuong-tac/SKILL.md` trong kho này.
Bản này thay cho mọi bản skill cùng tên cũ hơn (bản cũ đăng phiếu lên claude.ai artifact, không dùng nữa).

Tóm tắt:
1. Viết `phieu/<tên>/config.json`.
2. `python3 tools/build_phieu.py`
3. `node tools/kiem_tra.js <thư-mục-ảnh>` và xem ảnh chụp.
4. Commit (tác giả `ptn1095`), push lên `main`.

Không sửa tay `phieu.json`, `phieu/*/index.html`, bảng trong README; chúng được tự sinh.
Sửa skill thì cũng cập nhật lại bản trong tài khoản claude.ai của cô (gửi cô file .zip của thư mục skill).

Ngân hàng câu hỏi (`nganhang/`): câu soạn sẵn thêm vào `nganhang/soansan/*.txt`, rồi `node tools/build_nganhang.mjs` và `node tools/kiem_tra_nganhang.js`. Không sửa tay `nganhang/kho/`.

Góc trò chơi (`trochoi/`): thư viện mẫu `trochoi/kho/` tự sinh bằng `node tools/build_trochoi.mjs` (chạy lại sau khi đổi ngân hàng câu hỏi hoặc `trochoi/js/thuvien-tay.js`); không sửa tay `trochoi/kho/`.

SlideBox (`slidebox/`): kho slide tự sinh bằng `node tools/build_slidebox.mjs` (từ `baigiang/*/_nguon` + `slidebox/noidung/soantay.mjs`); không sửa tay `slidebox/kho/`.

Tạo phiếu trên web (`taophieu/`, nút "＋ Tạo phiếu mới"): phiếu lưu trên Google Sheet, mở bằng `phieu/cuaco/?p=<slug>` (xem skill mục 2a). Mẫu viền: `assets/vien/` tự sinh bằng `python3 tools/tao_vien.py`; không sửa tay.

Đảo Scratch (`daoscratch/`): file .sb3 em (Claude) làm cho cô thì luôn cất vào `daoscratch/claude/` (tên không dấu, nối gạch ngang), ghi tên đẹp + mô tả vào `daoscratch/claude/_ten.json`, chạy `node tools/build_daoscratch.mjs`, rồi commit, push lên `main` – file tự hiện trong mục 📚 Tham khảo. Không sửa tay `daoscratch/claude.json`. File cô tự tải lên nằm trong kho tệp Supabase (thư mục `<uid>/scratch/`), danh sách trong cấu hình `daoscratch` của cô.

Nấc thang Python (`nacthang/`): giống Đảo Scratch nhưng cho file .py, có khung viết & chạy Python ngay trên web (Pyodide). File .py em làm cho cô thì cất vào `nacthang/claude/` (tên không dấu, nối gạch ngang), ghi tên đẹp + mô tả + `nac` (nấc 1 dễ → 6 khó) vào `nacthang/claude/_ten.json`, chạy `node tools/build_nacthang.mjs`, rồi commit, push lên `main` – file tự hiện trong mục 📚 Tham khảo. Không sửa tay `nacthang/claude.json`. File cô tự tải lên nằm trong kho tệp Supabase (thư mục `<uid>/python/`), danh sách trong cấu hình `nacthang` của cô.

Tài liệu đọc tham khảo (`tailieu/`, nút 📚 quyển sách): giống Nấc thang Python nhưng cho tài liệu đọc (PDF, Word, PowerPoint, Excel, ảnh, .txt…), đọc ngay trên web (PDF/ảnh/chữ mở trực tiếp, Office mở bằng trình xem của Microsoft). Tài liệu em làm cho cô thì cất vào `tailieu/claude/` (tên không dấu, nối gạch ngang), ghi tên đẹp + mô tả vào `tailieu/claude/_ten.json`, chạy `node tools/build_tailieu.mjs`, rồi commit, push lên `main`. Không sửa tay `tailieu/claude.json`. Tài liệu cô tự tải lên nằm trong kho tệp Supabase (thư mục `<uid>/tailieu/`), danh sách trong cấu hình `tailieu` của cô.

Thùng rác chung (`thungrac/`, bộ dùng chung `assets/js/thungrac.js`): chức năng nào có nút xoá thì phải cất vào thùng rác trước bằng `ThungRac.them(...)`, giữ 90 ngày, và có nút chọn nhiều `ThungRac.chon(...)`. Sửa xong chạy `node tools/kiem_tra_thungrac.js` (xem mục Thùng rác chung trong README).

Môn – khối – bài (`assets/js/danhmuc.js`): cô tự thêm được ở mọi trang, dùng chung một danh sách. Trang nào có ô chọn môn / khối / bài thì lấy danh sách từ `DanhMuc` và có nút ＋ thêm, không viết cứng (xem mục Môn – khối – bài cô tự thêm trong README).
