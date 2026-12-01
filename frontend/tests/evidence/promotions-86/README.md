# Nội dung quảng bá qua CMS — #86

## Kết quả

Hai thẻ GPU/màn hình không còn ghi cứng nội dung trong `App.tsx`. Mỗi thẻ có 7 trường CMS riêng và dữ liệu được đọc từ PHP/MySQL; admin lưu rồi reload vẫn thấy đúng chữ/ảnh/alt/CTA. Chọn ảnh thư viện thực sự cập nhật vị trí đang dùng; upload mới chỉ diễn ra khi lưu. Thẻ ẩn vẫn giữ dữ liệu để bật lại.

Căn cứ assignment người dùng cung cấp: trang 3, công việc #1, “Quản lý thông tin trên các trang đã thiết kế”, gồm nội dung, hình ảnh, logo. Đây là phần bổ sung hai thẻ còn thiếu của #70, không phải tuyên bố mọi nội dung toàn site đã chỉnh được qua CMS.

## Mapping trong phạm vi triển khai

| Vị trí/field CMS | API / nơi lưu | Hiển thị |
| --- | --- | --- |
| Hiện/Ẩn | `promo-{gpu|monitor}-enabled`, chuỗi `0` hoặc `1` | Không render thẻ đã tắt; cả hai tắt thì không còn cột rỗng |
| Tiêu đề, tối đa 200 ký tự | `promo-{gpu|monitor}-title` | h2, giữ xuống dòng, wrap nội dung dài |
| Chữ phụ, tối đa 200 | `promo-{gpu|monitor}-description` | Nhãn phía trên tiêu đề |
| Ảnh, tối đa 255 | `promo-{gpu|monitor}-image` | Upload/chọn thư viện/gỡ; không render ảnh nếu đường dẫn trống |
| Alt, tối đa 200 | `promo-{gpu|monitor}-image-alt` | Thuộc tính alt ảnh; có thể trống nếu ảnh chỉ trang trí |
| Nhãn CTA, tối đa 100 | `promo-{gpu|monitor}-cta-label` | Văn bản nút điều hướng |
| Đích CTA, tối đa 500 | `promo-{gpu|monitor}-cta-url` | Đường dẫn nội bộ theo allowlist; thiếu nhãn hoặc URL thì không hiện nút |

Toàn bộ các key trên: form `SitePresentationForm` → adapter `api.savePresentation` → `POST /api/store/admin-presentation-save` → `PresentationFields`/`SiteService` → transaction `SiteRepository.savePresentation` → `site_settings.setting_key/setting_value` → `GET /api/store.presentation` → `App.Home`. Không dùng localStorage, mock fallback hoặc ảnh URL ngoài.

## Kiểm kê nội dung public liên quan

| Nội dung | Đường chỉnh sửa / hiện trạng |
| --- | --- |
| Tên thương hiệu, logo, hotline, email, địa chỉ, giờ làm việc | Form Giao diện public, các key `brand-*`, `setting-*` hiện có |
| Home intro, hero chữ/ảnh/CTA, About intro/ảnh | Form Giao diện public, `home-intro`, `hero-*`, `about-*` |
| Hai thẻ GPU/màn hình | Đủ 14 key và các thao tác ảnh được bổ sung ở #86 |
| Giá hero, thời điểm kết thúc ưu đãi | CMS Cấu hình, `hero-price`, `sale-ends-at` đã lưu DB; không thêm vào form hai thẻ |
| Nội dung About chi tiết | CMS Giới thiệu → bảng `pages` |
| Bài viết/ảnh/metadata, FAQ, dịch vụ/bảng giá | Các module CMS hiện có → `articles`, `faqs`, `services` |
| Sản phẩm, ảnh, giá và nhóm danh mục | CMS Sản phẩm/Danh mục → catalog |
| Banner tư vấn cấu hình giữa trang chủ | Chữ/CTA vẫn cố định trong `App.tsx`, ngoài phạm vi hai thẻ #86; còn cần nối CMS nếu nghiệm thu mọi nội dung kinh doanh |
| Nội dung Benefits, lời mời newsletter/footer, tagline, một số lời giới thiệu/CTA tĩnh ở ContentPages | Vẫn là copy cố định; phải rà/chọn field CMS trong phần tiếp theo trước khi tuyên bố quản lý toàn site |
| Nhãn menu, tên thao tác/form, thông báo validation, icon và badge hãng trang trí | Nhãn hệ thống/thiết kế; không biến thành nội dung biên tập trong ticket này |

AC4 được đánh giá cho phạm vi hai thẻ cùng các vị trí đã nối được liệt kê rõ; bảng này giữ nguyên các khoảng trống còn lại, không coi chúng đã hoàn thành nhờ upload thư viện.

## Migration và tương thích

- `013_home_promotions.sql` là migration dữ liệu mới trên `site_settings`, không đổi schema; khởi tạo giống thiết kế cũ và dùng `ON DUPLICATE KEY UPDATE id=id` để không ghi đè chỉnh sửa.
- Chạy `scripts/check.ps1`/`.sh` rồi `scripts/update.ps1`/`.sh` hoặc `npm run backend:migrate` trong môi trường cần cập nhật. Không sửa migration đã apply hoặc xóa dữ liệu để chạy lại.
- Chỉ `_test` được migrate trong lượt kiểm này; chưa cập nhật DB ứng dụng của người dùng.
- API trả mặc định tắt khi chưa có cấu hình, không tạo nội dung giả ở frontend. API cũ vẫn tương thích với payload các field hero/logo/About; key mới được bảo vệ cả ở CMS settings chung.
- Ảnh được tham chiếu bởi một hoặc hai thẻ, kể cả đã tắt, bị chặn xóa cho đến khi gỡ mọi liên kết. Không xóa vật lý file đang dùng.

## Kiểm tra thực tế và evidence

Ngày 01/12/2026, Windows, Node 22.23.4, PHP 8.3.36, Chrome **158.0.8127.38**, MySQL local, DB riêng `_test`. Các account và ảnh đều là fixture; cấu hình được backup/restore và file test được dọn sau khi chạy. Ảnh đen trong screenshot là PNG 2×2 tổng hợp để kiểm upload và đường dẫn, không phải thiết kế tài sản marketing mới. Browser chặn font Google ngoài để tránh phụ thuộc mạng; API/session/upload/ảnh đều chạy trên PHP thật.

| Tiêu chí | Actual / evidence |
| --- | --- |
| AC1 — sửa độc lập, bền sau reload | 14 field được đọc lại từ SQL và guest API; Chrome sửa hai tiêu đề, chữ phụ, alt, CTA; chọn ảnh thư viện GPU/upload ảnh mới màn hình; reload form và trang chủ đúng dữ liệu |
| AC2 — hủy/ảnh/bật tắt | Hủy preview không có POST; gỡ ảnh không còn img; GPU tắt độc lập, cả hai tắt thu grid; ảnh dùng chung/đã ẩn vẫn bị chặn xóa tới khi gỡ cả hai reference |
| AC3 — quyền/validation | Guest 401, member 403, thiếu CSRF 403; enabled sai kiểu/giá trị, text quá dài/HTML/script, CTA ngoài và ảnh không tồn tại bị 422 và không ghi một phần; legacy CMS không bypass; upload giả MIME/content bị chặn PHP, file/CTA sai bị chặn client trước transport |
| AC4 — mapping | Bảng mapping field/form/API/DB/component và các phần chưa nối ở trên |
| AC5 — UI | Giữ xanh; tiêu đề nhiều dòng; giữ cách ẩn thẻ trên mobile như thiết kế; desktop 1440 và mobile 360 không overflow; không JavaScript exception |

- [Trước thay đổi nội dung](before.png), [sau lưu CMS](after.png), [form GPU](cms-gpu.png), [mobile](mobile.png).
- [Report browser và danh sách action POST](report.json), [HTML public](home.html), [HTML form CMS](cms.html), [Nu HTML result](html-validation.json).
- Build, typecheck, **25/25 test frontend**, PHP lint (86 file), PHP unit (9 nhóm), `backend:test-presentation` với Chrome: PASS.
- Nu Html Checker **26.11.28 (a0cdb41)** trên hai HTML capture: **0 error, 1 warning** section brands thiếu heading. Đây là kiểm hồi quy hai template vừa đổi, không thay kết quả CSS/toàn site còn mở ở #85.
- API test tái chạy migration sau sửa nội dung và xác nhận dữ liệu không bị ghi đè; test lỗi DB có rollback toàn bộ cấu hình. Không chạy bộ test quá rộng ngoài các luồng liên quan.

Chạy lại: `npm run build`, đặt `PHP_BINARY` (nếu cần), `PROMOTIONS_BROWSER_ROOT` tới thư mục cài Playwright ngoài ứng dụng, rồi `npm run backend:test-presentation`. Không cần browser nếu bỏ biến này; phần HTTP vẫn chạy. Cần Chrome đã cài và `.env` riêng có cấu hình DB `_test`; không commit secrets. Sau test, URL ảnh fixture trong HTML snapshot có thể không còn tồn tại vì file đã dọn; HTTP 200 được xác nhận trước khi dọn.

PR triển khai #86 chờ người dùng review/approve; chỉ PR #91 được người dùng cho phép merge trong lượt làm việc này.
