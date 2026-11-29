# Backend — Computer Store

PHP 8.3 thuần/OOP, MVC và PDO MySQL theo [rules](../rules.md) và [spec](../spec.md). Không framework/ORM. Backend phục vụ React qua JSON theo quyết định chuyển tiếp DB-03; catalog PHP server-rendered tiếp tục hoạt động. Xem [schema và ownership](database/README.md).

## Kết nối NAS

Container `mysql_nas` tại **192.168.1.200:32771**, map vào 3306 trong container. Server hiện tại là MySQL **26.7.0** theo DB-02; cấu trúc SQL giữ baseline MySQL/InnoDB/utf8mb4/PDO.

```text
mysql:host=192.168.1.200;port=32771;dbname=computer_store;charset=utf8mb4
```

Truyền username/password riêng qua `DB_USERNAME`/`DB_PASSWORD` trong `backend/.env`. Không đặt credentials trong DSN, source hoặc frontend. PC không cần chạy container MySQL khác khi dùng NAS.

## Cài và chạy

Từ root trên Windows:

```powershell
npm run backend:setup
# Sao chép .env.example sang .env nếu chưa có; điền cấu hình riêng.
npm run backend:connection
npm run backend:init
npm run backend:migrate
npm run backend:create-admin
npm run backend:seed-store
npm run backend:doctor
npm run dev:backend
```

`backend:setup` tải PHP 8.3 NTS x64, Composer 2 và CA bundle vào `.tools/`, kiểm checksum; không sửa PATH/registry hay tạo Windows service. Cần Microsoft Visual C++ 2015–2022 x64 runtime. Máy hiện tại dùng PHP **8.3.36**. Scripts tự chọn PHP portable; đặt `PHP_BINARY` nếu cần dùng bản khác.

Máy đã có PHP: cần **fileinfo, mbstring, GD, PDO/PDO MySQL**, chạy `composer install --working-dir=backend`. Composer chỉ cung cấp PSR-4 autoload. Có thể dùng `php backend/console.php migrate` và các command trong console trực tiếp. Biến shell ưu tiên hơn `.env`; loader hỗ trợ KEY=value, quote, comment nguyên dòng, không interpolation.

`backend:init` tạo DB ứng dụng và DB test nếu chưa có; không drop/truncate hoặc ghi đè `.env`. `backend:connection` chỉ đọc kết nối/version/bảng, không xuất credentials. `backend:migrate` áp dụng bảy migration có checksum; không sửa SQL đã áp dụng.

`backend:seed-store` nạp nội dung công khai từ JSON một lần bằng transaction và ledger `data_seeds`; không ghi đè chỉnh sửa sau đó. Seed không tạo tài khoản/đơn hàng. Seed cũ `backend:seed` chỉ thêm ba sản phẩm demo, không cần chạy cho UI mới.

Bộ seed hiện có **100 sản phẩm / 11 danh mục, 5 bài viết và 5 FAQ**, dùng ảnh nội bộ có sẵn. Chạy `npm run backend:seed-store` sau khi migrate và tạo Admin. Ledger `store-content-100-v2` cho phép nâng cấp bộ seed cũ (12 sản phẩm/3 bài viết), giữ SKU/slug cũ, không ghi đè chỉnh sửa và không thêm FAQ trùng câu hỏi. Có khóa chống chạy seed đồng thời. Sản phẩm có nhiều mức giá/tồn kho, gồm hết hàng và sắp hết hàng để thử UI; giá, cấu hình và ảnh minh họa là dữ liệu demo, cần cập nhật trước khi bán thật. Seed không xóa dữ liệu người dùng tự tạo, nên DB đang có dữ liệu riêng có thể có tổng số lớn hơn bộ seed.

Tạo admin bằng `BOOTSTRAP_ADMIN_EMAIL` và `BOOTSTRAP_ADMIN_PASSWORD` (16–72 byte) trong `.env`/shell rồi chạy `backend:create-admin`. Không có HTTP endpoint đăng ký Admin. Lệnh không đổi mật khẩu admin đã tồn tại. Credentials admin đã tạo tại máy này ở file private `.tools/admin-credentials.json` trong root.

## Frontend và HTTP

### Portal quản trị sản phẩm

Mở `http://localhost:8443/#/admin` bằng tài khoản Admin. Dashboard dùng số liệu thật; sidebar có Sản phẩm và Danh mục. React được giữ theo DB-03; đây chưa phải bản chuyển toàn bộ portal sang PHP Views. Thành phần bảng lấy từ TailAdmin Free (MIT), revision và license lưu tại `frontend/src/tailadmin/`.

Sản phẩm hỗ trợ tìm tên/SKU/thương hiệu, lọc danh mục/trạng thái, phân trang SQL; thêm/sửa mô tả, SKU/slug duy nhất, giá không âm, tồn kho nguyên không âm, nổi bật, trạng thái bán/ẩn/ngừng bán. Upload tối đa 12 ảnh nội bộ, chọn ảnh chính và bỏ ảnh khỏi gallery. Xóa sản phẩm là ngừng bán để giữ lịch sử đơn; chọn bộ lọc Ngừng bán để sửa/khôi phục. File upload đã bỏ khỏi gallery được giữ trong thư viện media.

Danh mục hỗ trợ tìm kiếm/phân trang/thêm/sửa/ẩn/xóa. Không xóa danh mục đang chứa sản phẩm hoặc danh mục con (409); quan hệ cha/con hiện có được giữ, chưa có UI thay đổi phân cấp. API `list/categories`, `admin-category-save`, `admin-category-delete` bắt buộc Admin; các mutation vẫn dùng CSRF. Không cần migration mới.

Smoke test riêng: `.tools/php/php.exe backend/tests/catalog-cms.php` (hoặc `php` 8.3 tương ứng). Chỉ chạy trên DB `_test`, tự dọn fixtures. Bao phủ CRUD, trùng SKU/slug, gallery, ẩn sản phẩm và chặn xóa danh mục đang dùng. Ngày 24/11/2026 smoke test đã pass trên MySQL Docker 8.4.13 / computer_store_test; build/typecheck/PHP lint/unit pass.

Hai terminal chạy `npm run dev:backend` và `npm run dev`. UI **http://localhost:8443/** dùng Fetch cùng origin; Vite proxy tới PHP **127.0.0.1:8000**. Đổi `BACKEND_PORT` và `BACKEND_URL` tương ứng ở hai terminal nếu cần.

| Route | Chức năng |
| --- | --- |
| `GET /api/health` | Trạng thái database/schema, không lộ SQL/credentials |
| `GET /api/store` | Bootstrap công khai + dữ liệu theo session; chỉ user hiện tại, giỏ/yêu thích/đơn đúng quyền |
| `GET /api/store/list/{resource}` | Search/filter, SQL LIMIT/OFFSET; `{items,pagination}` |
| `GET /api/store/item/{resource}/{id}` | Chi tiết products/articles/orders, kiểm trạng thái và ownership |
| `POST /api/store/{action}` | Form JSON, CSRF và PHP Session; kiểm quyền tại server |
| `POST /api/store/admin-upload` | Multipart trường image, Admin + CSRF; trả local path |
| `GET /products`, `/products/{slug}` | Catalog PHP Views hoạt động khi tắt JS |
| `GET /api/products` | Progressive search cho catalog SSR |

Resources: products, articles, comments, contacts, faqs, users, orders, company, services, pricing, settings, media. `admin=1` luôn yêu cầu Admin. Contacts/users chỉ Admin; orders theo user; bình luận public gắn với bài đã xuất bản và đã duyệt.

Actions: login/register/logout/profile, cart-add/cart-quantity/favorite/checkout/comment/contact/newsletter; admin-product-save/delete, admin-user-toggle, admin-order-status, admin-shipping, admin-content-save/delete. Response `{success,data,message,errors}`, giá DECIMAL là string. POST JSON gửi `X-CSRF-Token` từ snapshot; token đổi sau login/logout. Upload dùng FormData và cùng header. Không mở CORS.

Cookie HttpOnly/SameSite Lax, đổi session ID khi login/logout; file session ở `backend/.cache/sessions/` được ignore. Password dùng password_hash/password_verify và allowlist DTO, không xuất hash. Có giới hạn thử đăng nhập theo IP/email. Frontend chỉ cache RAM, lỗi backend không fallback mock.

### TZ-25 / TZ-27 — mật khẩu trên UI React hiện có

- `POST /api/store/password-change`: `currentPassword`, `password`, `passwordConfirmation`; chỉ đổi tài khoản của session, xác minh mật khẩu cũ.
- `POST /api/store/admin-password-reset`: `id`, `password`, `passwordConfirmation`; chỉ Admin đặt mật khẩu mới cho Member đang active. Admin nhập và xác nhận mật khẩu mới trong quản lý thành viên; không đọc mật khẩu gốc, không gửi email tự động.
- Cả hai yêu cầu CSRF, mật khẩu mới 8–72 byte; không trả password/hash. Thay đổi dùng điều kiện hash cũ để tránh ghi đè khi có request đồng thời.
- Session ghi fingerprint của hash tại login; mỗi request kiểm với DB. Đổi/reset mật khẩu vô hiệu hóa các phiên cũ vào request tiếp theo. Tự đổi giữ phiên hiện tại và xoay session ID/CSRF. Phiên có trước bản cập nhật cần đăng nhập lại; không cần migration SQL.
- FE: Tài khoản → Thông tin cá nhân → Đổi mật khẩu; Admin → Tài khoản → Đặt lại mật khẩu. PHP Views tương ứng chưa nằm trong phạm vi tích hợp React này; ticket chưa được đánh dấu Done/đóng tự động.

## Ranh giới nghiệp vụ

### Ticket #71 — tìm kiếm và phân trang dịch vụ

Trang `/#/services` và `/#/pricing` có form tìm theo tên/mô tả, nút Tìm kiếm/Xóa bộ lọc, số kết quả và phân trang 6 dòng/trang qua PHP. Hai màn hình dùng cùng tài nguyên services theo mô hình hiện có; không lọc danh sách bootstrap trong RAM. Không cần migration.

API `GET /api/store/list/services?q=...&page=...&perPage=...` (hoặc pricing) tìm bằng prepared statements trên name/description; escape ký tự LIKE `%`, `_`, `!`, chỉ public các dịch vụ active. q trim, tối đa 100 ký tự; page 1–1000000, perPage 1–100. Không gửi admin=1 từ UI public.

Từ khóa/page lưu trong hash URL, ví dụ `/#/services?q=V%E1%BB%87+sinh&page=2`. Submit từ khóa mới hoặc xóa bộ lọc về trang 1. Reload/back/forward khôi phục query/page; component chỉ remount phần nội dung dịch vụ theo route, không reload document. useRemoteList hủy request cũ và kiểm AbortSignal trước khi cập nhật state; bổ sung retry để thử lại cùng URL mà không tải lại toàn bộ snapshot. Có loading/empty/error và nút Thử lại, không fallback dữ liệu giả. URL có q quá dài/page sai hiển thị lỗi và không gọi API danh sách.

Evidence: `npm run backend:test-service-search` pass 4 nhóm trên DB `_test`, tự dọn fixture: tìm tên/mô tả kể cả bản ghi nằm ngoài trang đầu, trim và pagination/pricing; chặn hidden khi gọi public trực tiếp; tiếng Việt/%/_/nháy, payload injection, q quá dài và pagination sai; empty và bỏ lọc. Frontend có 3 test mới cho round-trip URL tiếng Việt/ký tự đặc biệt, reset trang/xóa lọc và chặn URL sai (tổng 17 test FE pass). Build/typecheck/PHP lint/unit pass. Chưa có ảnh kiểm tra trực quan loading/error, back/forward hoặc phản hồi đảo thứ tự trên trình duyệt; cần review UI trước khi đóng #71.

### Ticket #70 — nội dung public, thương hiệu và banner

**Admin → Giao diện public** có nhóm Thương hiệu/Liên hệ, Home/Banner và About. Không phải nhập key hoặc đường dẫn ảnh: chọn từ thư viện phân trang hoặc chọn file mới để preview; file mới chỉ upload khi bấm Lưu. Hủy khôi phục cấu hình đang lưu và không gọi API ghi. Sau lưu, snapshot được refresh để public dùng dữ liệu mới. Lỗi API không được thay bằng dữ liệu demo.

Migration mới **011_public_presentation.sql** bổ sung cấu hình ban đầu bằng ON DUPLICATE KEY UPDATE id=id, không ghi đè setting cũ, không sửa phí giao hàng. Địa chỉ ban đầu lấy extra của page published nếu có; không có thì để trống. Cần chạy `./scripts/update.ps1` trước khi dùng (010 nếu chưa apply cũng sẽ chạy). Thiếu cấu hình hiển thị placeholder hoặc ẩn ảnh/CTA tương ứng; không hardcode quay lại ảnh cũ. Từ hai slide cố định chuyển sang một banner chính cấu hình được; thẻ quảng bá phụ, nhãn hãng/bảo hành và dòng trang trí vẫn là nội dung tĩnh, không thuộc form này.

`POST /api/store/admin-presentation-save`: JSON object các key dưới đây, chấp nhận cập nhật một phần; chỉ Admin + CSRF. Key lạ, sai kiểu, HTML/script hoặc vượt giới hạn bị từ chối 422; lỗi ghi rollback toàn bộ trường trong request. Snapshot `GET /api/store` bổ sung `presentation` (đọc độc lập pagination CMS); consumer cũ vẫn giữ content/settings. Các sửa setting qua CMS cũ cũng phải vượt cùng validation. Không xóa trực tiếp các setting này; form có thể xóa nội dung/ảnh bằng chuỗi rỗng.

| Field trên form | Key lưu trong site_settings.setting_key (giá trị ở setting_value) | Consumer public |
| --- | --- | --- |
| Tên thương hiệu | brand-name | Header/footer React và PHP layout, copyright footer |
| Logo | brand-logo | Header/footer React, header PHP layout |
| Hotline | setting-phone | Header/footer, Contact, footer PHP |
| Email | setting-email | Footer, Contact, footer PHP |
| Địa chỉ | setting-address | Footer, Contact, footer PHP |
| Giờ làm việc | setting-hours | Footer, Contact, footer PHP |
| Giới thiệu Home | home-intro | Welcome Home và mô tả thương hiệu footer |
| Nhãn banner | hero-eyebrow | Banner chính Home |
| Tiêu đề banner | hero-title | Banner chính Home và alt ảnh |
| Mô tả banner | hero-description | Banner chính Home |
| Ảnh banner | hero-image | Banner chính Home |
| Nhãn/nơi đến CTA | hero-cta-label / hero-cta-url | Nút banner Home |
| Tiêu đề giới thiệu | about-title | PageIntro About, alt ảnh |
| Mô tả giới thiệu | about-intro | PageIntro About |
| Ảnh giới thiệu | about-image | Khối ảnh About |
| Nội dung/ảnh từng đoạn About | pages.title/content/image_path (CMS Giới thiệu) | Các đoạn About; image_path nay được render |

Ảnh mới JPG/PNG/WebP, tối đa 5 MB/40 triệu pixel theo uploader hiện có; đường dẫn cấu hình chỉ thuộc assets/uploads, phải tồn tại trong webroot và có định dạng ảnh hợp lệ. SVG chỉ dùng từ assets tin cậy, không nhận SVG upload. CTA chỉ tới các route nội bộ allowlist (products/product/about/services/pricing/contact/faq/news), không nhận URL ngoài, protocol-relative, javascript:, data: hoặc path traversal. Email/hotline kiểm cả client và PHP; nội dung là text và escape khi render.

Media đang tham chiếu bởi logo/banner/ảnh About hoặc pages.image_path không được xóa (409). Thay ảnh/gỡ liên kết rồi mới xóa metadata media; file vật lý được giữ theo chính sách thư viện hiện tại để không làm vỡ tham chiếu khác. Nếu upload thành công nhưng lưu cấu hình lỗi, ảnh mới vẫn nằm trong thư viện để dùng lại; cấu hình cũ giữ nguyên.

Evidence: `npm run backend:test-presentation` pass 4 nhóm trên DB `_test`: Admin/CSRF/key/CTA/input/ảnh sai không đổi cấu hình; persist 16 field qua snapshot mới, render thương hiệu/liên hệ vào PHP HTML và ảnh HTTP 200, giữ shipping và cấu hình sau migrate; bảo vệ media đang dùng/gỡ có kiểm soát và ngăn bypass qua CMS cũ; trigger lỗi DB chứng minh rollback nhiều field. Test khôi phục cấu hình và dọn file/fixture. Chưa có ảnh kiểm tra trực quan form/Home/About/Contact trên desktop/mobile; cần review trước khi đóng #70.

### Ticket #69 — quản trị trạng thái giỏ hàng

Migration mới **010_cart_processing.sql** thêm processing_status (default unprocessed cho giỏ cũ), processing_by, processing_updated_at, revision và index lọc trạng thái. Chạy `./scripts/update.ps1` (Bash: `bash ./scripts/update.sh`) trước khi dùng bản này; không sửa các migration đã apply. Không mất cart_items hoặc thay đổi giá/tồn kho khi backfill. Khi DDL lỗi có thể đã áp dụng một phần: sao lưu, kiểm tra schema/ledger rồi xử lý phần còn thiếu, không drop bảng/giỏ để chạy lại. Muốn quay về code cũ có thể giữ nguyên các cột bổ sung; không tự rollback bằng xóa dữ liệu.

**Admin → Giỏ hàng** dùng bảng TailAdmin, có tìm theo mã giỏ/mã thành viên, lọc trạng thái và phân trang SQL; tên/email chủ giỏ lấy theo trang qua UserService (không truy vấn chéo bảng User trong CartRepository). Chi tiết chỉ đọc sản phẩm/SKU/số lượng/tồn kho/giá hiện tại và tạm tính; không tính thành giá chốt, không cho Admin sửa hàng hoặc checkout hộ. Chỉ quản lý giỏ Member đã lưu MySQL, không thu thập giỏ Guest từ session khác. Giỏ trống sau checkout vẫn xuất hiện và không được đánh dấu xử lý.

- `GET /api/store/list/carts?q=...&status=...&page=...&perPage=...`: chỉ Admin, kể cả không gửi admin=1. DTO có id/userId/owner, lineCount/quantity, status, version, updatedAt, processedBy/processedAt; không đưa cart_admin vào snapshot public.
- `GET /api/store/item/carts/{id}`: chỉ Admin, có owner/items/subtotal; khóa cart khi đọc header và dòng hàng để không trộn snapshot checkout đồng thời. Các thông tin Catalog/User lấy qua service đúng boundary.
- `POST /api/store/admin-cart-status`: JSON duy nhất `{id,status,version}` + CSRF. Chuyển unprocessed → processing; processing → processed hoặc unprocessed; processed → unprocessed để mở lại. Enum sai 422, ID không tồn tại 404, version cũ/chuyển trạng thái sai/giỏ trống 409; Guest 401, Member/sai CSRF 403. UI có nút tải lại khi gặp xung đột.

Chính sách trạng thái trên là quyết định triển khai, không phải enum do assignment quy định. Mỗi thay đổi trạng thái lưu actor/thời điểm và tăng version. Member sửa thực sự số lượng/nội dung giỏ (kể cả gộp Guest) reset unprocessed, xóa thông tin xử lý và tăng version; gửi lại cùng số lượng không reset. Checkout giữ khóa cart và transaction hiện có, xóa dòng hàng rồi reset trạng thái/version. Admin dùng cùng khóa + version nên request cũ không ghi đè thay đổi Member/checkout. Đánh dấu trạng thái không tạo đơn, không trừ/hoàn kho hoặc chỉnh snapshot đơn hàng.

Evidence: `npm run backend:test-carts` pass 4 nhóm trên DB `_test`: phân trang/chi tiết và quyền/CSRF/enum/payload; lưu trạng thái và reset khi Member sửa, so sánh stock/orders không đổi; đua Member sửa với trạng thái và đua hai checkout với trạng thái (một đơn, trừ kho một lần); giỏ Guest và merge sau login. Migration áp dụng qua test fixture, fixture/file được dọn sau test. Chưa có ảnh review trực quan desktop/mobile; cần người dùng review màn hình trước khi đóng #69.

### Ticket #68 — metadata bài viết

Admin → Tin tức bổ sung mô tả ngắn, từ khóa, tiêu đề SEO và mô tả SEO. Mô tả ngắn tách biệt nội dung bài, dùng ở danh sách/đầu bài viết. Form có nhãn/giới hạn và giữ dữ liệu khi lỗi; không thêm migration vì articles đã có đủ cột.

`POST /api/store/admin-content-save` với `group=articles` và `record` nhận các trường mới: `summary` → summary (tối đa 3000 ký tự); `keywords` → keywords (255); `seoTitle` → seo_title (200); `metaDescription` → meta_description (320). Title tối đa 200. Tất cả là chuỗi; explicit null/array bị từ chối. API list/item/snapshot bổ sung các trường trên, cùng `slug`, `publishedAt`; giữ nguyên id/title/body/extra/image/status/createdAt/userId. Đây là mở rộng tương thích cho consumer hiện có.

Khi sửa, trường mới **không có trong payload** được giữ nguyên bằng COALESCE trong UPDATE; chuỗi rỗng là xóa giá trị có chủ ý. Việc sửa nội dung không sinh lại slug hoặc thay published_at của bài đã xuất bản. Khi tạo, trường thiếu mặc định rỗng; published vẫn có ngày xuất bản. Metadata là plain text, không được diễn giải như HTML.

Trang React `/#/news/{id}` cập nhật document title và meta description/keywords qua DOM setters an toàn, đồng thời khôi phục metadata cũ khi rời trang. Trang đọc bài PHP **`/news/{id}`** xuất title/meta trực tiếp trong HTML, escape cả metadata/summary/body/ảnh; Vite proxy `/news/` tới PHP (cần khởi động lại Vite sau thay đổi config). SEO title trống dùng title; meta description trống dùng summary hoặc trích nội dung, giới hạn 320 ký tự. Đây là cải thiện SEO riêng bài viết, không tuyên bố toàn site đã đạt SEO hoặc thêm sitemap.

Public list, item và PHP route chỉ cho bài published đến thời điểm xuất bản; nháp/ẩn trả 404 và không lộ metadata. Ghi vẫn yêu cầu Admin + CSRF. Không mở quyền ghi bài cho Member.

Evidence kỹ thuật: `npm run backend:test-articles` pass 5 nhóm trên DB `_test`: lưu và đối chiếu cột DB/API/HTML head; consumer cũ giữ metadata/slug/ngày và validation giới hạn/kiểu; script/attribute payload được escape; fallback và xóa field có chủ ý; chặn nháp/ẩn trên cả ba đường public và xuất bản lại. Fixture tự dọn, có kiểm Guest/Member/CSRF. Chưa có ảnh chụp review form và DOM head trên trình duyệt/mobile; cần review trước khi đóng #68.

### Ticket #67 — Admin sửa và xóa mềm thành viên

Tại **Admin → Tài khoản**, có form Sửa tên/email/điện thoại/địa chỉ, xác nhận Xóa và bộ lọc active/locked/disabled cùng tìm kiếm/phân trang SQL. `disabled` hiển thị **Đã xóa**, phân biệt khóa tạm thời (`locked`); không có thao tác khôi phục trong phạm vi này. Bản ghi disabled không được sửa/mở khóa thông thường. Email cũ vẫn được giữ và không đăng ký trùng lại để tránh gán nhầm lịch sử tài khoản. Chỉ số thành viên loại trừ disabled.

- `POST /api/store/admin-user-save`: JSON `{id,name,email,phone,address}`. Allowlist nghiêm ngặt; field role/password_hash/status hoặc field khác trả 422. Email phải unique (409 khi trùng), tên 2–150 ký tự, email tối đa 254, điện thoại tối đa 30 và đúng định dạng Việt Nam nếu nhập, địa chỉ tối đa 2000. Client cũng kiểm các ràng buộc này, giữ form khi lỗi.
- `POST /api/store/admin-user-delete`: JSON duy nhất `{id}`; chuyển users.status sang disabled. Không DELETE user, orders/order_items và không sửa snapshot/thông tin nhận hàng lịch sử. Tài khoản đã xóa không đăng nhập được, session cũ bị từ chối ở request tiếp theo.
- `GET /api/store/list/users?admin=1&status=active|locked|disabled&q=...&page=...`: lọc trạng thái, bổ sung DTO `status` (vẫn giữ `active` cho consumer cũ); không xuất hash.
- Sửa/xóa yêu cầu Admin + CSRF; Guest 401, Member/sai CSRF 403, dữ liệu sai 422, trùng email/tự xóa/tài khoản đã xóa 409, không tìm thấy ID 404. Reset mật khẩu giữ endpoint cũ, không nhận password qua form sửa user.
- Không tự khóa/xóa tài khoản hiện tại hoặc làm mất Admin active cuối cùng. Khóa toàn bộ Admin active theo thứ tự rồi khóa target, kiểm lại quyền actor trong transaction; sửa/khóa/xóa dùng cùng thứ tự khóa để xử lý thao tác đồng thời. Không cần migration vì status disabled đã có.

Evidence kỹ thuật: `npm run backend:test-members` pass 4 nhóm trên DB `_test`, tự dọn fixture: quyền/CSRF/allowlist/validation và duplicate email không cập nhật một phần; sửa hồ sơ và email rồi đăng nhập lại; so sánh toàn bộ orders/order_items trước-sau sửa/xóa, chặn login/session/toggle khôi phục, lọc/phân trang và tự xóa; hai Admin đồng thời xóa nhau chỉ một thành công và còn một tài khoản active. UI hiện tích hợp React theo DB-03; chưa có ảnh kiểm tra trực quan desktop/mobile, cần review trước khi đóng ticket.

### Ticket #66 — ảnh đại diện của người dùng

Tại **Tài khoản → Thông tin cá nhân → Ảnh đại diện**, chọn ảnh để xem trước, bấm Lưu hoặc Hủy. Chọn/hủy chưa gọi API. Avatar được dùng ở header, sidebar tài khoản và form hồ sơ; khi chưa có ảnh hoặc tải ảnh lỗi thì hiển thị icon mặc định. Không có PHP View hồ sơ riêng trong branch hiện tại; luồng này tích hợp React theo DB-03.

`POST /api/store/avatar-upload`: multipart duy nhất trường `image`, cookie session cùng origin và header `X-CSRF-Token`. Không nhận user_id/path; user đích luôn lấy từ session, yêu cầu active. Guest/tài khoản khóa trả 401, CSRF sai 403, input/file sai 422, content type sai 415. Response `{success,data:{path,csrfToken},message,errors}`; snapshot/DTO user bổ sung `avatar` (chuỗi đường dẫn hoặc rỗng), không xuất hash. API avatar không cấp quyền admin-upload cho Member.

Giới hạn đồng nhất client/server: JPG/JPEG, PNG, WebP, 1 byte–5 MB, mỗi chiều tối đa 2048 pixel. PHP kiểm MIME Fileinfo, đuôi file, kích thước thật và giải mã bằng **GD**, sau đó encode lại để bỏ metadata/payload nối đuôi. File tên random trong `backend/public/uploads/avatars/`; không nhận URL ngoài/SVG. Mỗi lần lưu có URL mới nên không dùng lại cache ảnh cũ.

PHP cần bật `extension=gd` (Linux/macOS cài/bật GD cho PHP 8.3). `backend:setup` bật GD cho cả portable install mới/cũ; `backend:doctor` kiểm extension. Khi bật extension hoặc đổi php.ini cần **khởi động lại backend PHP**. Máy local hiện tại đã bật GD. Composer khai báo ext-gd; không có package/framework PHP mới, không cần migration vì users.avatar_path đã có.

Upload xong, UserService khóa user trong transaction, kiểm lại active/credential version rồi mới cập nhật avatar_path. Nếu DB lỗi thì rollback và xóa file mới. Chỉ sau commit mới dọn ảnh cũ; chỉ xóa đường dẫn đúng dạng random trong uploads/avatars, không xóa static asset/file ngoài thư mục hoặc ảnh còn được user khác tham chiếu. Nếu kiểm tham chiếu/dọn ảnh cũ lỗi thì giữ ảnh cũ để xử lý sau và log thông báo chung; ảnh mới đã lưu vẫn hợp lệ.

Evidence kỹ thuật #66: `npm run backend:test-avatar` pass 5 nhóm kịch bản trên DB `_test`: (1) Guest/CSRF/user_id giả/mượn admin-upload; (2) PNG/JPEG/WebP, đọc lại/login và thay ảnh cũ; (3) giả MIME/đuôi, ảnh hỏng, quá 5 MB/2048 px; (4) trigger giả lập lỗi DB xác nhận giữ ảnh cũ và dọn file mới; (5) user bị khóa và DTO không lộ hash. Fixtures/file được dọn sau kiểm tra. Test frontend xác nhận multipart chỉ gửi image, có CSRF và response refresh cũ không ghi đè avatar mới. Chưa ghi nhận ảnh chụp kiểm tra trình duyệt/mobile; cần người dùng review UI trước khi đóng ticket.

`Application.php` wiring thủ công một PDO cho các module. `StoreController` parse request, gọi Service, trả Response; SQL trong Repository. Catalog sở hữu giá/tồn kho; Sales gọi CatalogService trong cùng transaction. Identity sở hữu user/session; Editorial lấy tên tác giả qua UserService. Guest cart theo PHP Session, Member cart/yêu thích theo MySQL.

Checkout tính tiền bằng integer minor units, đọc lại giá và khóa inventory theo ID, lưu snapshot tên/SKU/giá/ảnh, trừ kho và xóa giỏ cùng transaction. Client total chỉ để phát hiện thay đổi; không được tin làm giá. Hủy chỉ Admin từ pending/confirmed, khóa order và hoàn kho một lần. `completed/cancelled` là trạng thái cuối.

Upload kiểm Fileinfo, kích thước ảnh, giới hạn 5 MB và tên random; chỉ JPG/PNG/WebP. `uploads/.htaccess` chặn script; dev router chỉ phục vụ định dạng ảnh cho phép. Metadata media lưu MySQL, file ảnh ở server. Dịch vụ/bảng giá dùng chung bảng services và cùng vòng đời dữ liệu.

## Triển khai

DocumentRoot PHP **backend/public/**; không public `.env`, app, vendor hoặc config. Apache/mod_rewrite cần AllowOverride All/Options -Indexes. `dev:backend` copy `frontend/public/` sang `backend/public/assets/`; chạy lại sau khi sửa static assets. Production React cần build và reverse proxy cùng origin tới PHP, hoặc web server phục vụ UI từ dist và PHP từ webroot riêng. Catalog SSR chạy không cần React build.

NTS portable dành cho CLI dev server. PHP template ở `frontend/resources/views/`; View escape dữ liệu, không gọi SQL. HTTPS production cần cookie Secure; dev server không phải server production.

## Kiểm thử và giới hạn

```powershell
npm run backend:lint
npm run backend:test
npm run backend:test-db
npm run backend:test-http
```

Unit tests độc lập DB. Database tests kiểm constraint/seed/snapshot và rollback. HTTP tests dùng PHP cổng tạm và `computer_store_test`, kiểm session/CSRF, quyền, CMS, upload, checkout rollback/ownership và concurrency checkout/cancel. Fixtures có prefix ngẫu nhiên và dọn sau test; runner từ chối DB không có đuôi `_test`. Chưa xác nhận trên instance MySQL 8 riêng; môi trường kiểm thực tế là NAS 26.7.0.

Đã kết nối các luồng đang có trên React với MySQL, bổ sung đổi/reset mật khẩu. Chưa hoàn tất toàn bộ P0: chuyển UI sang PHP Views/TailAdmin, quản trị danh mục chuyên biệt, avatar, SEO toàn site, W3C và kiểm thử trình duyệt cần triển khai/nghiệm thu tiếp. Chưa tích hợp email, thanh toán online hoặc giao hàng bên thứ ba.
