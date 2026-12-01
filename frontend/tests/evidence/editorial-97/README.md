# CMS banner tư vấn và giá trị doanh nghiệp — #97

Căn cứ assignment trang 3, công việc #1/#2: “Quản lý thông tin trên các trang đã thiết kế”. Ticket này nối hai nhóm nội dung kinh doanh còn ghi cứng: banner “Một chiếc PC. Vô vàn khả năng.” và ba thẻ giá trị About. Không tuyên bố CMS toàn site hoàn tất.

## Mapping

| Vị trí | Key trong site_settings | Form / hiển thị |
| --- | --- | --- |
| Banner tư vấn trang chủ | `build-banner-enabled`, `-eyebrow`, `-title`, `-description`, `-cta-label`, `-cta-url` | Giao diện public → Banner tư vấn cấu hình; `App.Home .build-banner` |
| Ba thẻ giá trị About | `about-value-{1|2|3}-enabled`, `-title`, `-description` | Giao diện public → Giá trị doanh nghiệp 1/2/3; `ContentPages.About .values-grid` |

15 field mới đi qua form → `POST /api/store/admin-presentation-save` → `PresentationFields`/`SiteService` → transaction `SiteRepository.savePresentation` → `site_settings` → public snapshot. Cùng dữ liệu được render trong `frontend/resources/views/public/seo-content.php` cho `/` và `/about` khi tắt JavaScript. Icon và bố cục giữ theo thiết kế xanh hiện có.

Hiện/Ẩn chỉ nhận chuỗi `0`/`1`; title200, description1000, eyebrow100, nhãn CTA100, URL500 ký tự. Client/PHP cùng chặn HTML/script, field lạ, sai kiểu và CTA ngoài allowlist. CMS settings chung vẫn đi qua validation các key được bảo vệ, không được xóa key này. Để trống nhãn hoặc URL thì không hiện CTA. Thẻ About trống cả title/body hoặc bị tắt không render; tắt tất cả không còn grid rỗng. Chưa có cấu hình thì mặc định tắt/chuỗi rỗng, không dùng bản hardcode giả ở React.

## Migration và vận hành

Apply **`015_editorial_presentation.sql`** bằng `scripts/update.ps1` / `scripts/update.sh` hoặc `npm run backend:migrate` sau khi review/deploy. Migration tạo dữ liệu ban đầu giống thiết kế cũ; `ON DUPLICATE KEY UPDATE id=id` giữ nguyên nội dung đã chỉnh, không sửa migration đã apply. Chỉ DB `_test` được cập nhật trong lượt này; chưa apply NAS/DB thật.

## Đối chiếu AC và evidence

| AC | Expected / Actual |
| --- | --- |
| AC1 | Admin sửa 15 field, lưu qua UI, reload form và public đọc lại đúng; Hủy khôi phục giá trị đã lưu. DB/public API xác nhận giá trị |
| AC2 | Migration giữ nội dung ban đầu; chạy trực tiếp lại SQL không ghi đè. Ẩn độc lập/all và CTA rỗng hoạt động; mô phỏng thiếu config không xuất hiện hardcoded fallback |
| AC3 | Guest401, Member403, CSRF403; invalid enum/type/length/HTML/URL/field lạ422 không ghi một phần; settings chung không bypass validation/delete. Trigger lỗi DB sau khi cập nhật field xác nhận rollback |
| AC4 | Raw HTML `/`/`/about`, Chrome no-JS, React SPA và reload hiển thị cùng nội dung; ampersand được escape trong PHP, CTA href `/services` hoạt động |
| AC5 | 1440 và360px không overflow, không pageerror; build/typecheck/unit và HTTP/browser tập trung pass |
| AC6 | Mapping trên, report theo SHA, HTML/Nu và ảnh cùng thư mục; PR chờ review |

Kiểm tra ngày **01/12/2026**, Windows, Node22.23.4, PHP8.3.36, MySQL Docker local8.4.13, Chrome158.0.8127.38. SHA code được kiểm nằm trong `report.json/sourceCommit`; commit sau lưu tài liệu/evidence. Chỉ dùng `computer_store_test`, có backup/restore cấu hình, dọn fixture/trigger; không lưu credentials/cookie. Token fixture trong HTML được thay thế, ảnh chỉ có dữ liệu test.

- `npm run build`, `npm run typecheck`: pass.
- `npm test`: **30/30** pass, gồm validation banner/ba giá trị.
- `backend:lint`: **91** file; `backend:test`: **9** nhóm pass.
- `backend:test-editorial`: **5** nhóm auth/validation/atomic save/migration/UI/mobile/no-JS pass.
- Regression `backend:test-presentation`: **5 nhóm pass**, kiểm tra lại các trường cũ, upload/media reference và hai thẻ GPU/màn hình.
- `home.html`, `about.html` và `html-validation.json`: Nu **0 lỗi, 2 thông báo info** về `<br />` ở About. Đây là hai trang trong phạm vi ticket, không thay nghiệm thu W3C CSS/toàn site.
- Ảnh: `banner-before.png`, `banner-after.png`, `cms-form.png`, `about-after.png`, `about-mobile.png`.

Chạy lại: cấu hình DB `_test` và tooling Playwright/Chrome như các runner hiện có; build rồi `npm run backend:test-editorial`. Có thể đặt `PHP_BINARY`, `CMS_BROWSER_ROOT` (thư mục chứa Playwright), `CMS_TEST_ENV` (file env riêng cho test, mặc định backend/.env). Runner tự mở PHP cổng trống và khôi phục dữ liệu. Không chạy song song runner sửa site settings trên cùng test DB.

Ngoài phạm vi: Benefits, nội dung newsletter/footer, nhãn bảo hành cố định, eyebrow/tagline/CTA khác trong About và copy tĩnh trên các trang khác vẫn cần kiểm kê riêng nếu nghiệm thu toàn bộ nội dung biên tập. Giữ nguyên việc exclude report/ và backend/README.md khỏi main.
