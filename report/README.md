# Báo cáo TechZone — Lập Trình Web

Tên đề tài: **TechZone — Xây dựng website kinh doanh máy tính và linh kiện**. Giảng viên: **Nguyễn Hữu Hiếu**.

Báo cáo được viết lại theo assignment gốc (5 trang) và mã nguồn main `64bcfab` sau PR #81, cập nhật ngày 29/11/2026. Văn phong dùng ngôi “em”, trình bày theo góc nhìn sinh viên thực hiện đề tài. Có thuyết minh công nghệ, ưu/nhược điểm, phân quyền, kiến trúc, use case, user flow, transaction/state machine, ERD và mapping 21 bảng dữ liệu/hỗ trợ (22 nếu tính schema_migrations). Metadata sinh viên giữ từ mẫu: Nguyễn Thanh Tùng, MSSV 2449106; cần kiểm tra lại trước nộp.

## Build

Cần TeX Live với **LuaLaTeX, latexmk, Biber** và Python 3. Từ thư mục `report/`:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\build.ps1
```

Hoặc:

```powershell
python build.py --tex main.tex --engine lualatex
```

- PDF: `dist/main.pdf`; `build.ps1` cũng cập nhật bản tiện mở tại `main.pdf` sau khi build thành công.
- Toàn bộ stdout/stderr và mã thoát: `logs/main/<run-id>-build/console.log`.
- Log native: `logs/main/<run-id>-build/diagnostics/`.
- File phụ: `build/`. Giữ log cũ khi build lại để tra lỗi.
- Không cần shell escape hoặc cài Python package ngoài standard library để build.

Template cũ dùng pdfLaTeX/T5. Bộ báo cáo này dùng LuaLaTeX/fontspec để hỗ trợ Unicode, giữ bố cục bìa, logo có sẵn, header/footer và phong cách Computer Modern bằng Latin Modern. `main.tex`, script và cấu hình editor đi kèm thống nhất LuaLaTeX. Không dùng `latexmk -pdf` cho workflow này.

## Sửa nội dung

- `metadata.tex`: môn, giảng viên, tên đề tài, sinh viên, email, lớp/nhóm, ngày.
- `cover.tex`, `preamble.tex`: bìa và định dạng.
- `sections/`: nội dung chia theo từng phần; các bảng FR/NFR/TC là `.tex` có thể sửa trực tiếp.
- `references.bib`: nguồn tài liệu, build bằng Biber.
- `figures/hcmut.png`: logo kế thừa từ template; sơ đồ được viết bằng TikZ, không cần công cụ chuyển ảnh.

Các đường dẫn mã nguồn trong PDF tính từ root `E-commerceWebsitePrototype`.

## Trạng thái nội dung

Báo cáo ghi nhận các chức năng đã triển khai tới #73: TailAdmin Free, avatar, quản lý thành viên/xóa mềm, metadata bài viết, xử lý giỏ, CMS, tìm kiếm dịch vụ và validation client/PHP. Kết quả ứng dụng được tổng hợp từ evidence đã lưu: 21 test frontend, các nhóm HTTP/PHP, 31 payload validation lỗi, 33 nhóm browser portal và kiểm navigation riêng. Đây không phải tuyên bố đã chạy lại toàn bộ ứng dụng trong lần soạn báo cáo hoặc đã nghiệm thu W3C toàn site.

Năm ảnh giao diện thật được sao chép vào figures/ từ frontend/tests/evidence/portal-73 để bộ LaTeX tự chứa hình: dashboard, sidebar mobile, form mobile, bảng tablet và chi tiết giỏ. Ảnh dùng fixture, không có credentials thật. Các bảng requirements-table/nfr-table/test-table và sections/content.tex cũ vẫn được giữ để tham khảo nhưng không còn được main.tex include.

Trước nộp cần bổ sung email liên hệ, lớp/nhóm và phân công thật trong metadata.tex/09-management.tex. Chưa tự điền hoặc giả định những thông tin này. Hạn chế W3C, SEO public, kiểm browser toàn bộ cửa hàng và các thẻ quảng bá phụ chưa nối CMS được nêu đúng trong nội dung. Sau build thành công, bản `report.pdf` ở root được đồng bộ từ `report/dist/main.pdf` trong lần bàn giao này.
