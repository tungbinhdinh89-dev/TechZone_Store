# Backend — Computer Store

## Điều khoản checkout (#90)

Checkbox checkout dùng controlled state gắn với user/lựa chọn/coupon/fingerprint quote. Snapshot focus200/503 giữ consent và form khớp với quote đang hiển thị; quote mới/loading/error hoặc xác nhận lại giá cần tích điều khoản lại. Đổi lựa chọn trong checkout giữ thông tin nhận hàng cùng user nhưng reset consent; đổi user/remount không mang consent cũ sang. Submit handler kiểm cả consent, busy và quote hợp lệ, ngoài disabled button. Khôi phục #88 vẫn replay nguyên ý định đã được xác nhận, không tạo ý định mới.

Không migration/backend nghiệp vụ mới. Build rồi chạy `npm run backend:test-consent` trên DB `_test`, PHP và Playwright/Chrome như #88/#89 (`PHP_BINARY`, `CHECKOUT_BROWSER_ROOT`). Xem [AC và hướng dẫn kiểm tra](../frontend/tests/evidence/consent-90/README.md), [29 trạng thái theo SHA](../frontend/tests/evidence/consent-90/report.json) và ảnh trước/sau focus trong cùng thư mục. Chưa triển khai production hoặc merge.

## Báo giá checkout và xác nhận lại (#89)

`POST /api/store/checkout-quote` cần auth/CSRF, nhận `mode` (`cart` hoặc `buy-now`), `coupon`, và `productId/quantity` cho Mua ngay. Trả line items/decimal totals, config shipping/promotion áp dụng và fingerprint từ PHP; dùng chung calculator với checkout, không reserve kho hoặc sửa profile/số lượng giỏ. FE lấy quote lúc vào thanh toán và sau conflict, giữ form và lựa chọn.

JSON lỗi có `code`: `CHECKOUT_PRICE_CHANGED`, `CHECKOUT_SHIPPING_CHANGED`, `CHECKOUT_PROMOTION_CHANGED`, `CHECKOUT_QUOTE_CHANGED` (nhiều thành phần/config); `CHECKOUT_COUPON_INVALID`, `CHECKOUT_STOCK_CHANGED`, `CHECKOUT_PRODUCT_UNAVAILABLE`, `CHECKOUT_CART_CHANGED`, `CHECKOUT_CART_EMPTY`, `CHECKOUT_INTENT_CONFLICT`. UI xử lý bằng code, không so chuỗi thông báo. Chưa tải được quote hoặc chưa xác nhận bảng cũ/mới thì chặn submit; có retry/loại coupon/điều chỉnh sản phẩm phù hợp.

Checkout mới gửi `expectedTotal` decimal string, `expectedQuote`, `expectedPricing` (subtotal/shipping/discount đã xem), cùng `idempotencyKey`. Server chỉ dùng expected để phát hiện thay đổi, luôn tính tiền thật từ DB. Sau rejection đã rollback, khách xác nhận quote mới rồi chủ động đặt với key mới. Nếu POST chưa rõ kết quả, giữ key/payload cũ theo #88 và kiểm tra lại; không tự đổi giá rồi gửi đơn. Đơn đã commit replay trước tính quote. Client/draft #88 thiếu các trường quote mới vẫn giữ hash contract cũ, không mất khả năng replay.

Không migration mới; cần014 của #88 đã apply. Triển khai backend và bundle frontend tương ứng; quote không giữ/chốt giá trong thời gian cố định, server có thể từ chối lần nữa nếu admin tiếp tục đổi giá. Chưa triển khai DB/production. Xem [AC, API, evidence và chạy lại](../frontend/tests/evidence/requote-89/README.md), [report theo SHA](../frontend/tests/evidence/requote-89/report.json). Kiểm tra tập trung: build rồi `npm run backend:test-requote` trên DB `_test`, tooling Playwright/Chrome như #88. #90 chưa thuộc phạm vi bản sửa này.

## Checkout chống tạo trùng (#88)

Hai API POST `checkout` và `checkout-buy-now` bắt buộc có `idempotencyKey` ngẫu nhiên 32–80 ký tự `[a-zA-Z0-9_-]`, cho **một ý định mua**. Gửi lại cùng user/key/payload chuẩn hóa trả ID cũ, kể cả giỏ đã clear; đổi payload/mode với cùng key trả 409. User khác không thể dùng key để đọc đơn của người trước. Key mới cho phép mua lại hợp lệ. Không đổi key theo từng lần bấm hoặc timeout.

**Nâng cấp:** apply `014_checkout_intents.sql` bằng `scripts/update.ps1`/`update.sh` hoặc `npm run backend:migrate` trước khi dùng backend/frontend mới, trên đúng DB cấu hình `.env`. Không sửa migration đã apply. Client cũ thiếu key nhận 422 và cần tải bundle mới. Migration chỉ được thử trên `_test` trong PR; chưa apply DB thật. Không xóa bản ghi intent theo TTL vì sẽ mất khả năng replay lịch sử.

Khóa unique user/key và transaction lưu đơn/items/inventory/cart/profile/intent nguyên tử; khóa owner và kiểm quyền lại trước FK insert để tránh vòng chờ giữa các phiên checkout đồng thời. Buy Now không đọc/sửa giỏ. Checkout giỏ nhận `cartItems` đã chốt từ FE, kiểm tra với giỏ bị khóa; client có key nhưng không gửi danh sách giữ nghĩa checkout giỏ hiện tại ở lần đầu. Giá/phí vẫn tính ở server. Payload được chuẩn hóa từ các trường được chấp nhận, không dùng giá tùy ý của client.

FE giữ ID POST thành công dù refresh snapshot503; nút thử tải lại chỉ tải dữ liệu. Nếu chưa biết kết quả POST, sessionStorage lưu draft/key theo user và replay nguyên nội dung sau reload; không mở form tạo ý định mới trong lúc chờ. Chọn “Tiếp tục mua sắm — bắt đầu đơn mới” để kết thúc draft và cho lần mua mới. Draft chỉ trong phiên tab, gồm thông tin nhận hàng, không có password/token phiên. Đóng tab/xóa storage có thể mất khả năng khôi phục draft; kiểm tra lịch sử đơn trước khi mua lại. Không dùng localStorage.

Kiểm tra: `npm run backend:test-db`, build rồi `npm run backend:test-checkout` (DB riêng `_test`, Playwright/Chrome; đặt `CHECKOUT_BROWSER_ROOT`/`PHP_BINARY` nếu cần). Xem [đối chiếu AC và hướng dẫn chạy lại](../frontend/tests/evidence/checkout-88/README.md), [report theo SHA](../frontend/tests/evidence/checkout-88/report.json) và ảnh trong cùng thư mục. #89/#90 chưa thuộc bản sửa này.

## SEO public (#87)

Các trang public được PHP render metadata và nội dung chính trước JavaScript; React tiếp quản giao diện hiện có sau khi tải bundle. URL sạch `/products/{slug}`, `/services`, `/news/{id}`… mở trực tiếp và reload được; điều hướng SPA dùng href thật và History API, vẫn nhận liên kết hash cũ. `/product/{id}` trực tiếp chuyển 301 sang slug. Bài viết giữ metadata CMS riêng. Xem [ma trận URL, AC và evidence](../frontend/tests/evidence/seo-87/README.md), [report theo SHA](../frontend/tests/evidence/seo-87/report.json).

**Cấu hình và triển khai:** đặt `APP_URL` trong `backend/.env` thành origin public tin cậy, ví dụ `http://localhost:8443` cho Vite hoặc `https://shop.example.com` khi triển khai. Không thêm path/query/fragment/user/password; không lấy canonical từ Host header. Khởi động PHP (`npm run dev:backend`) và frontend (`npm run dev`), hoặc dùng `scripts/run.ps1`/`run.sh` cho cả hai. Vite chuyển tiếp HTML public sang PHP, giữ status/meta và thêm entry React/HMR; PHP chưa chạy thì trả 503 có hướng dẫn khởi động, không fallback dữ liệu giả. Nếu backend khác cổng, đặt `BACKEND_URL` cho Vite.

Production chạy `npm run build`, phục vụ qua webroot `backend/public` với rewrite về front controller (`.htaccess` có sẵn cho Apache; Nginx cần cấu hình tương đương). PHP đọc manifest `frontend/dist/.vite/manifest.json` và phục vụ bundle qua `/admin-assets`. Chỉ host tĩnh `frontend/dist` hoặc chạy `npm run preview` không cung cấp HTML SEO từ PHP. Không có migration mới cho #87.

`/sitemap.xml` là sitemap index; `/sitemap/pages.xml` gồm trang public và danh mục active, các chunk `/sitemap/products/{page}.xml` và `/sitemap/news/{page}.xml` tối đa 100 URL/chunk, truy vấn sản phẩm active thuộc danh mục active và bài đã xuất bản đến thời điểm hiện tại. Không đưa filter/search/private/hash hoặc lastmod giả vào sitemap. Trang ẩn/mất trả 404 và bị loại; query sai kiểu trả 422. Phân trang hợp lệ có canonical/title riêng; tìm kiếm và các bộ lọc ngoài category/page dùng noindex,follow và canonical tự tham chiếu.

Robots cho phép asset JS/CSS, ảnh public và API cần để render; chặn crawl admin/private API/avatar. JSON trả `X-Robots-Tag: noindex`. Login/register/cart/checkout/account/favorites/order trả shell public noindex, không có dữ liệu cá nhân kể cả có cookie; API tiếp tục kiểm quyền/CSRF. Không chặn crawl các shell này để crawler đọc được noindex. Robots không thay bảo mật truy cập.

Kiểm tra tập trung bằng `npm run backend:test-seo` sau khi build; cần DB riêng `_test`, Playwright/Chrome (có thể đặt `SEO_BROWSER_ROOT`, `PHP_BINARY`). Runner kiểm 34 HTML cases, sitemap XML, no-JS, SPA/reload/Back/hash, link Mua ngay giữ lựa chọn và Vite frontend origin; tự dọn fixture. Nu HTML Checker trên 34 artifact: **0 lỗi, 12 thông báo info** về dấu `/` ở `<br />`. Đây không phải nghiệm thu W3C toàn site; lỗi CSS #85 vẫn còn. Chưa cấu hình domain thật/Search Console và chưa có bằng chứng Google index/thứ hạng.

PHP 8.3 thuần/OOP, MVC và PDO MySQL theo [rules](../rules.md) và [spec](../spec.md). Không framework/ORM. Backend phục vụ React qua JSON theo quyết định chuyển tiếp DB-03; catalog PHP server-rendered tiếp tục hoạt động. Xem [schema và ownership](database/README.md).

## Evidence W3C (#85)

PR #91 đã merge theo xác nhận của người dùng; #85 vẫn mở để theo dõi 48 lỗi CSS do validator báo. Việc merge phần HTML/evidence không đồng nghĩa nghiệm thu CSS hoặc đóng #85.

Đã thêm `npm run backend:test-w3c` và [báo cáo HTML/CSS có input/log trước–sau](../frontend/tests/evidence/w3c-85/README.md). HTML trong bộ template/trạng thái đã kiểm trả 0 error; vẫn có warning. CSS Tailwind còn 48 error do Nu báo; chưa đủ điều kiện nghiệm thu W3C toàn site hoặc đóng #85. Không lọc lỗi hay tự miễn trừ. Xem report để biết công cụ/checksum, coverage guest/member/admin, cách chạy lại và quyết định CSS còn cần người dùng xác nhận.

## Quảng bá trang chủ qua CMS (#86)

Admin → **Trang chủ, logo & banner** có thêm hai nhóm **Thẻ quảng bá GPU** và **Thẻ quảng bá màn hình**. Mỗi nhóm quản lý bật/tắt, chữ phụ, tiêu đề nhiều dòng, ảnh, alt, nhãn và đích CTA. Chọn ảnh thư viện hoặc upload rồi **Lưu nội dung public** để đổi ảnh đang dùng trên trang chủ; Hủy không upload/lưu. Gỡ ảnh không tạo `src` rỗng; CTA thiếu nhãn/đích không hiện; thẻ đã tắt hoặc hoàn toàn trống không render. Desktop thu gọn grid khi tắt cả hai; giữ cách ẩn quảng bá trên viewport ≤1000px của thiết kế hiện tại.

API cũ `POST /api/store/admin-presentation-save` và `GET /api/store` được mở rộng thêm 14 key `promo-{gpu|monitor}-{enabled|title|description|image|image-alt|cta-label|cta-url}`. `enabled` là chuỗi `0`/`1`; giới hạn tương ứng 1/200/200/255/200/100/500 ký tự. Text không nhận HTML; CTA chỉ nhận đường dẫn nội bộ theo allowlist; ảnh phải là đường dẫn an toàn và file thật trên server. Giữ admin/CSRF, transaction toàn bộ cấu hình và ngăn bypass qua CMS settings. Ảnh còn được bất kỳ thẻ nào tham chiếu, kể cả thẻ đang ẩn, không được xóa khỏi thư viện.

Migration mới **`013_home_promotions.sql`** dùng bảng `site_settings` hiện có, khởi tạo nội dung/ảnh/CTA tương đương hai thẻ cũ, không ghi đè cấu hình đã có. Không sửa migration cũ. Trước khi chạy app sau cập nhật, kiểm tra bằng `scripts/check.ps1`/`.sh`, rồi áp dụng bằng `scripts/update.ps1`/`.sh` hoặc `npm run backend:migrate`. Nếu chưa có cấu hình, API trả trạng thái tắt an toàn; frontend không tự tạo nội dung mẫu.

[Bảng mapping, phạm vi và evidence #86](../frontend/tests/evidence/promotions-86/README.md) ghi rõ nội dung đã nối và phần kinh doanh còn cố định ngoài hai thẻ này. Không tuyên bố CMS toàn site đã hoàn thiện. Các bảng validation/evidence #70/#72 bên dưới là mốc lịch sử; allowlist hiện tại đã tăng từ 16 lên 30 key.

## Mua ngay độc lập với giỏ hàng (#83)

Nút **Mua ngay** mở `#/checkout?buyNow=<productId>&quantity=<quantity>`, không gọi `cart-add`. Lựa chọn được giữ trong URL khi tải lại hoặc đăng nhập; URL không hợp lệ hiển thị lỗi, không chuyển sang thanh toán giỏ cũ. Sản phẩm được tải trực tiếp theo ID, kể cả khi nằm ngoài trang danh sách hiện tại.

`POST /api/store/checkout-buy-now` nhận `productId`, `quantity` (số nguyên 1–10000), cùng `name`, `phone`, `address`, `note`, `coupon`, `expectedTotal` như checkout. API yêu cầu đăng nhập/CSRF, chỉ đặt một sản phẩm theo lựa chọn; PHP kiểm tra tồn kho và tính lại giá/khuyến mãi/phí giao hàng trong transaction. Hoàn tất hoặc thất bại đều giữ nguyên các dòng hàng, revision và trạng thái xử lý của giỏ cũ. `POST /api/store/checkout` tiếp tục thanh toán và xóa giỏ như trước. Không có migration mới.

Kiểm tra tập trung: `npm run backend:test-buy-now` dùng database riêng có hậu tố `_test`, tạo/dọn fixture. Kiểm tra thêm thao tác Chrome bằng cách đặt `BUY_NOW_BROWSER` trỏ đến thư mục `.tools/portal-browser` đã cài Playwright rồi chạy cùng lệnh sau `npm run build`. Có thể đặt `PHP_BINARY` để chọn PHP 8.3.

Evidence ngày 01/12/2026: build, typecheck, 24 test frontend, PHP lint/unit, `backend:test-buy-now` (API và Chrome), `backend:test-carts` đều pass. Ca chính: giỏ A × 3 + B × 1, Mua ngay A × 2 tạo đơn chỉ A × 2, trừ kho 2 và giữ nguyên giỏ/trạng thái xử lý; Chrome kiểm tra bấm nút → reload → xác nhận COD thành công, không phát sinh `cart-add`. Kiểm tra đầu vào sai/quyền/CSRF/tồn kho/giá/mã ưu đãi giữ nguyên dữ liệu; checkout giỏ và Mua ngay khi giỏ trống vẫn hoạt động.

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

### Ticket #72 — ma trận validation và evidence

Kiểm kê ngày **29/11/2026**, React + PHP 8.3.36/MySQL **8.4.13 local**, integration chỉ dùng DB đuôi `_test` và tự dọn fixture. Không có migration mới. `assignment.pdf` hiện là file local chưa được theo dõi Git; nhóm cần lưu bản đề trong hồ sơ nghiệm thu trước khi đóng ticket. Căn cứ: trang 2 mục 3 (kiểm tra bằng JavaScript và PHP), trang 4 ghi chú b (tất cả form).

Quy ước: `T(a..b)` là chuỗi UTF-8 trim hai đầu, giới hạn **code point**, không phải số byte hay UTF-16; chuỗi ghi TEXT thêm giới hạn **65535 byte**. `M` là tiền không âm, tối đa 13 chữ số nguyên/2 thập phân, không nhận boolean/array/NaN/exponent. `ID` là số nguyên dương tối đa 18 chữ số. Mật khẩu giữ nguyên khoảng trắng, **8–72 byte**, không NUL, xác nhận trùng. Số nguyên không ép boolean/float thành int. PHP tra uniqueness, tồn tại, quyền, tồn kho, giá hiện tại và chuyển trạng thái; client không quyết định các điều kiện này.

Client ghi: `frontend/src/validation.ts` chạy trong `service.ts` trước request; native required/type/pattern bổ trợ. Với form ghi, InputField/TextareaField không dùng native maxlength/minlength đếm UTF-16 để thay quy tắc code point/byte. `fields.tsx` hiển thị lỗi cạnh trường + tổng hợp, aria-invalid/describedby và focus lỗi đầu; state form chỉ xóa sau thành công. `useShopState.act` khóa submit bằng ref ngay trong cùng lượt sự kiện. Lỗi API 422/409 giữ `errors`; lỗi không gắn trường dùng `_form`. 401/403 vẫn giữ ý nghĩa xác thực/quyền, không chuyển thành 422. Consumer cũ vẫn nhận `success/data/message/errors`.

| Form/action, vị trí frontend | Field/rule client và PHP | PHP sở hữu rule nghiệp vụ | Evidence đã chạy |
| --- | --- | --- | --- |
| Login, `context.tsx`, `login` | email T(3..254), định dạng email; password raw 1..72 byte | UserService: password hash, active, rate limit; sai credentials 401 | `npm test`: hợp lệ/sai rule; member/avatar HTTP: login thành công và khóa/session |
| Register, `context.tsx`, `register` | name T(2..150), email; password/confirmation theo quy ước | UserService: email unique 409, role luôn member | frontend valid/invalid; validation HTTP tạo/login member và từ chối NUL; ảnh UI bên dưới |
| Profile, `StorePages.tsx`, `profile` | name T(2..150), phone optional T(0..30), bỏ whitespace để kiểm `(0 hoặc +84) + 9..10 số`; address T(0..2000) | UserService: chỉ user hiện tại | frontend valid/invalid; validation HTTP: lưu hợp lệ, phone sai bị từ chối |
| Avatar, `AvatarForm.tsx`, `avatar-upload` | file image JPG/PNG/WebP 1 byte..5 MB, đuôi khớp MIME, mỗi chiều ≤2048; decode trước Save | Uploader/UserService: finfo + decode GD/re-encode, session owner, rollback/dọn file | avatar HTTP: đủ 5 nhóm pass, gồm valid/reload, giả MIME/đuôi/oversize, trái quyền |
| Đổi/reset password, `PasswordForm.tsx` | currentPassword raw 1..72 byte với tự đổi; ID với reset; password/confirmation theo quy ước | UserService: kiểm mật khẩu hiện tại; Admin chỉ reset Member, vô hiệu phiên cũ | frontend valid/invalid; validation HTTP sai byte/short; member HTTP và unit kiểm credentials; chưa thao tác reset thành công bằng UI trong đợt này |
| Sửa thành viên, `MemberEditor.tsx`, `admin-user-save` | ID, name/email/phone/address như profile | UserService: allowlist, email unique, không đổi role/status/hash, giữ orders | member HTTP 4 nhóm pass: hợp lệ, sai input, conflict, reload, atomic/ownership |
| Toggle/xóa thành viên, `Admin.tsx` | ID; thao tác xác nhận, khóa nút khi busy | UserService: Admin/self/admin cuối, soft delete, preserve orders | member HTTP gồm race, cấm tự xóa, order snapshots và session revoke |
| Giỏ: thêm/đổi lượng/yêu thích, `StorePages.tsx` | productId ID, quantity int 1..10000 khi thêm, 0..10000 khi sửa | CartService/Catalog/User: trạng thái hàng, tồn kho, session owner, giá server | frontend valid/invalid; validation HTTP boolean/negative/ID array; cart HTTP valid/edit/merge |
| Coupon, `StorePages.tsx` | coupon T(0..40), uppercase/trim; lựa chọn theo snapshot | OrderService tra lại coupon và tính tiền khi checkout | frontend quote test; checkout/cart HTTP; không có form CRUD coupon hiện tại |
| Checkout, `StorePages.tsx`, `checkout` | name T(2..150), phone bắt buộc như trên, address T(10..2000), note T(0..2000), coupon T(0..40), expectedTotal M | OrderService: Member, khóa cart/stock, tính giá/discount/shipping server, transaction | frontend valid/invalid; validation HTTP sai phone DB không đổi; cart HTTP checkout/race thành công |
| Bình luận, `ContentPages.tsx`, `comment` | articleId ID, body T(1..10000) | CommentService: Member, bài public, user từ session, trạng thái pending | frontend valid/invalid; validation HTTP articleId sai; chưa chạy luồng bình luận thành công trong browser đợt này |
| Liên hệ/newsletter, `ContentPages.tsx`/`App.tsx` | contact name T(2..150), email, body T(10..20000); newsletter email | ContactService: unique subscriber 409 | frontend valid/invalid; validation HTTP type sai/array; chưa gửi hợp lệ bằng browser để tránh ghi dữ liệu thật |
| Sản phẩm, `Admin.tsx`, `admin-product-save` | ID optional (chỉ bỏ qua missing/chuỗi rỗng); name T(2..200), brand T(1..100), category T(1..180), price/oldPrice M, stock int 0..100000000, description T(0..20000); featured boolean; specs list ≤50, mỗi dòng ≤300 code point/tổng ≤65535 byte; image đường dẫn nội bộ ≤255; gallery list ≤12, ảnh chính trong gallery; status active/hidden/discontinued; sku T(1..80), slug T(1..220), lowercase/digit/hyphen nếu gửi | CatalogService: category tồn tại, SKU/slug unique, không tin giá khi checkout | frontend valid/invalid; fixture tạo sản phẩm hợp lệ; validation HTTP stock boolean/spec quá dài không ghi DB |
| Danh mục, `CategoryAdmin.tsx` | ID optional; name T(2..150), slug T(1..180) lowercase/digit/hyphen, short_name T(0..100), detail T(0..255), sort_order int 0..100000, status active/hidden | CatalogService: slug unique, xóa có FK trả 409 | frontend valid/invalid; validation HTTP sort boolean; seed/fixtures có danh mục hợp lệ; chưa kiểm thao tác lưu UI đợt này |
| Bài viết/metadata, `Admin.tsx` | ID optional; title T(1..200), body T(1..100000)/≤400000 byte MEDIUMTEXT, extra(section) T(0..150), image nội bộ; status published/pending/hidden; summary≤3000, keywords≤255, seoTitle≤200, metaDescription≤320, optional giữ giá trị cũ nếu omitted | ArticleService: status mapping, metadata omitted/empty, escape PHP views, public visibility | article HTTP 5 nhóm pass + frontend valid/invalid + validation HTTP enum |
| Quản trị bình luận/liên hệ, `Admin.tsx` | ID; comment body T(1..10000), status published/pending/hidden; contact title T(1..150), extra(email), body T(1..20000), status new/read/resolved; tên/comment articleId chỉ đọc, PHP bỏ qua | CommentService/ContactService: Admin, ID record; comment author không sửa | frontend valid/invalid; validation HTTP enum; chưa chạy thành công trên UI đợt này |
| FAQ, `Admin.tsx` | ID optional, title(question) T(1..255), body(answer) T(1..50000)/TEXT bytes, status published/hidden | FaqService: enum sai bị từ chối, không tự đổi thành hidden | frontend valid/invalid; validation HTTP enum/pending bị từ chối |
| Giới thiệu, `Admin.tsx` | ID optional, title T(1..200), body T(1..50000)/≤200000 byte MEDIUMTEXT, extra T(0..2000), image nội bộ; status published/pending/hidden | SiteService: page tồn tại, pending→draft | frontend valid/invalid; validation HTTP enum |
| Dịch vụ/bảng giá, `Admin.tsx` | ID optional; title T(1..200), body T(1..50000)/TEXT bytes; service extra(price label) T(0..150), pricing extra M; image nội bộ; status published/hidden | SiteService: dùng chung services, pending không được âm thầm đổi thành hidden | frontend valid/invalid; service-search HTTP tạo/sửa/search hợp lệ; validation HTTP byte overflow/pending |
| Settings/media, `Admin.tsx` | settings id chuỗi≤100, title T(1..150), body T(1..50000), extra T(0..2000); shipping keys body M; media ID optional, title T(1..200), body T(1..50000), extra≤2000, image bắt buộc; status published/hidden | SiteService: protected presentation keys đi qua PresentationFields, ảnh đang dùng không được xóa | frontend valid/invalid; presentation HTTP bảo vệ cấu hình/media; validation HTTP enum |
| Upload ảnh sản phẩm/media/banner, `Admin.tsx`/`SitePresentationForm.tsx`, `admin-upload` | image JPG/PNG/WebP 1 byte..5 MB, decode, ≤40 triệu pixel; gallery≤12 | Uploader: file thật multipart/uploaded_file, finfo/getimagesize, size từ file thật, random filename; Admin/CSRF | presentation HTTP upload hợp lệ/media; avatar HTTP giả MIME/trái quyền; PHP lint; chưa UI upload tất cả vị trí |
| CMS public presentation, `SitePresentationForm.tsx` | 16 key allowlist: brand-name100, brand-logo255, setting-phone30, setting-email254, setting-address2000, setting-hours200, home-intro500, hero-eyebrow100, hero-title200, hero-description1000, hero-image255, hero-cta-label100, hero-cta-url500, about-title200, about-intro1000, about-image255; tất cả optional empty để gỡ, plain text không HTML; hotline/email/CTA allowlist nội bộ; 3 image key đường dẫn nội bộ | PresentationFields/SiteService: file tồn tại trên server, transaction tất cả key | frontend valid/invalid; presentation HTTP 4 nhóm pass, rollback/đọc lại/legacy bypass |
| Phí giao hàng, `Admin.tsx`, `admin-shipping` | fee/freeFrom M | SiteService: DECIMAL canonical | frontend valid/invalid; validation HTTP exponent; cart HTTP đọc shipping khi checkout |
| Xử lý giỏ/đơn, `CartAdmin.tsx`/`Admin.tsx` | ID; cart version int≥0, status unprocessed/processing/processed; order pending/confirmed/shipping/completed/cancelled | CartService version conflict 409, không sửa stock; OrderService transition matrix, hoàn kho đúng một lần | frontend valid/invalid; cart HTTP 4 nhóm pass, validation HTTP enum/quyền |
| Xóa sản phẩm/danh mục/content, các modal Admin | ID; content group allowlist và id chuỗi≤100 (settings dùng key) | PHP kiểm quyền, FK, media reference/protected settings; product discontinue | frontend valid/invalid; member/presentation HTTP kiểm trường hợp bảo toàn dữ liệu; chưa bấm mọi modal trong browser |
| Tìm kiếm/filter/phân trang React, `App.tsx`, `StorePages.tsx`, `ContentPages.tsx`, Admin/CategoryAdmin/CartAdmin | q≤100; service URL trim/code point≤100, page nguyên dương; các select chỉ có options cố định, trang reset khi đổi query; input giữ nguyên khi lỗi | Input/Page/repositories kiểm kiểu/q/page/perPage; search public chỉ published; read-only, không có ghi DB | service-search frontend 3 test + HTTP 4 nhóm pass; các list có empty/loading/error/retry |
| Catalog PHP GET, `frontend/resources/views/public/products.php`, `frontend/public/catalog.js` | q optional≤100, native maxlength + JS reportValidity trước fetch; page 1..1000000 | ProductController/ProductQueryService kiểm kiểu, length, page, escape render; hoạt động khi tắt JS | PHP unit escaping/search form pass; chưa chụp riêng browser catalog |

Kết quả Actual: `npm run build`, `npm run typecheck`, `npm test` (**20 test**), `backend:lint`, `backend:test`, `backend:test-validation`, `backend:test-members`, `backend:test-articles`, `backend:test-carts`, `backend:test-presentation`, `backend:test-service-search`, `backend:test-avatar` đều pass. `backend:test-validation` gồm **31 request lỗi**, checksum các bảng nghiệp vụ trước/sau giống nhau, 401/403 và field-error envelope đúng. Bộ frontend dùng bảng valid/invalid cho từng mutation ở trên; đây là test rule, không thay thế UI end-to-end cho từng form.

Chrome headless 1280×900: mở `/#/register`, nhập email giả và password 19 emoji (76 byte), submit; Actual: chặn, focus `password`, `aria-invalid=true`, giữ password và email. Ảnh: [validation-register.png](../frontend/tests/evidence/validation-register.png). Không gửi tài khoản thật, ảnh không chứa token/cookie/password rõ. Chưa chạy browser/mobile cho mọi form và chưa chạy toàn bộ `backend:test-http` cũ; không đánh dấu các ca đó pass. UI/layout TailAdmin/PHP Views còn thuộc #73; không có form khác chưa tồn tại được tính là đã hoàn thành ở đây. PR chờ người dùng review/accept, chưa đóng #72.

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

Đã kết nối các luồng React với PHP/MySQL, gồm đổi/reset mật khẩu, danh mục, avatar và portal TailAdmin Free ở #73. Catalog và cổng `/admin` dùng PHP Views; form CRUD vẫn dùng React/PHP JSON theo DB-03, không tuyên bố đã chuyển toàn bộ form sang PHP templates. Nghiệm thu assignment toàn site (gồm SEO/W3C ngoài portal) cần đối chiếu riêng. Chưa tích hợp email, thanh toán online hoặc giao hàng bên thứ ba.

## Ticket #73 — portal TailAdmin Free

Nguồn chính thức: [TailAdmin Free React](https://github.com/TailAdmin/free-react-tailwind-admin-dashboard/tree/445ac9d6c6f67be9f12a0b7ae8c9532f6f8dc0d5), package **2.4.0**, revision **445ac9d6c6f67be9f12a0b7ae8c9532f6f8dc0d5**. [MIT gốc](https://github.com/TailAdmin/free-react-tailwind-admin-dashboard/blob/445ac9d6c6f67be9f12a0b7ae8c9532f6f8dc0d5/LICENSE.md) được giữ tại `frontend/src/tailadmin/LICENSE.md`; revision lưu riêng trong `REVISION`. Chỉ dùng code Free, không tài nguyên Pro, không nhập mock data hoặc backend Node. Bản này dùng layout/components của template thay cho việc chỉ import Table trước đây.

| Nguồn upstream (tính từ src/) | Source TechZone đang dùng | Điều chỉnh |
| --- | --- | --- |
| layout/AppLayout.tsx, AppSidebar.tsx, AppHeader.tsx, Backdrop.tsx | frontend/src/tailadmin/AppLayout.tsx, portal.css | Sidebar fixed 290/90px, header sticky, backdrop/drawer; bỏ React Router Outlet để giữ hash router sẵn có, menu nghiệp vụ tiếng Việt, TechZone blue, không notification/avatar giả hoặc quảng cáo Pro |
| context/SidebarContext.tsx | tailadmin/upstream/SidebarContext.tsx | Giữ provider/state expanded/mobile; đồng nhất breakpoint 1024px với layout |
| components/ui/button/Button.tsx | tailadmin/upstream/Button.tsx + controls.tsx | Giữ TailAdmin variants/classes, thêm native type/aria/onClick để không mất contract submit/accessibility; adapter cho các màn hình sẵn có |
| components/ui/badge/Badge.tsx, alert/Alert.tsx | tailadmin/upstream/Badge.tsx, Alert.tsx | Badge trạng thái và thông báo từ thao tác thật, bỏ dependency router khỏi link Alert |
| components/common/ComponentCard.tsx | tailadmin/upstream/ComponentCard.tsx | Card hoạt động bán hàng/việc cần xử lý lấy SQL metrics thật |
| components/form/input/InputField.tsx, TextArea.tsx, form/Select.tsx | tailadmin/Fields.tsx, controls.tsx, portal.css | Style input/textarea/select TailAdmin; giữ controlled state/validation #72, label nối input, native select, không fallback dữ liệu |
| components/ui/modal/index.tsx | tailadmin/controls.tsx PortalModal | Giữ modal/card/backdrop TailAdmin; dùng native dialog để trap focus, Escape, restore focus; title và footer theo màn hình |
| components/ui/table/index.tsx, bảng/pagination Free | tailadmin/Table.tsx, RemotePager.tsx | Giữ table primitives, thêm scope cho th; pager theo số trang SQL, prev/next/pages, loading/error/retry |

`PortalContext` chỉ bật giao diện TailAdmin trong quản trị. Các component dùng chung (OrderCard, PasswordForm, RemotePager, fields) tiếp tục dùng Astra ở cửa hàng. Sidebar không bị remount khi đổi module; form/list được chuyển tại content bên phải. Filter/search/page được lưu vào hash URL bằng `usePortalFilter`, refresh/deep link/Back đọc lại; khi xóa hàng cuối trang thì quay về trang còn tồn tại. Thao tác xóa sản phẩm/thành viên bảo toàn order history, khóa tài khoản có xác nhận, không có nút tạo order/cart/member giả trong admin.

### Chạy và route/assets

- Dev như trước: `npm run dev` + `npm run dev:backend`, mở `http://localhost:8443/#/admin` hoặc `/#/admin/products`. Các request dữ liệu đi PHP API, gate Admin ở PHP. Vite chỉ phục vụ SPA shell, không tự quyết định quyền dữ liệu.
- PHP entry: chạy `npm run build`, rồi mở `http://localhost:8000/admin` hoặc `/admin/{section}` với session Admin. `AdminController` kiểm quyền **trước** khi render `frontend/resources/views/admin/portal.php`: Guest 401, Member 403; chưa build 503 có hướng dẫn; section không tồn tại 404. Trang HTML no-store/noindex, không nhúng token/credentials hoặc dữ liệu admin vào bundle.
- Vite xuất `frontend/dist/.vite/manifest.json`; PHP đọc entry để gắn CSS/JS. `/admin-assets/{file}` chỉ phục vụ file build allowlist từ `frontend/dist/assets/`, không cần copy SQL/code backend vào public. Relative dynamic imports giữ trong prefix này. Production cần triển khai `frontend/dist/` cạnh backend và cấu hình mọi URL không phải file thực đi `backend/public/index.php` như `.htaccess` hiện có.
- `/#/admin/...` và `/admin/...` dùng cùng React màn hình/PHP services, không nhân đôi CRUD. PHP catalog `/products` tiếp tục hoạt động. Link tài khoản trong portal mở profile/avatar trong cùng SPA; logout bỏ session và cache dữ liệu riêng. Khi DB/API lỗi, hiện lỗi/retry, không hiển thị số liệu giả hoặc âm thầm chuyển sang mock.

### Mapping màn hình và kiểm nghiệp vụ

Màn hình cũ `/#/admin/{section}` giữ nguyên section. Bổ sung entry PHP `/admin/{section}`, dùng chung bảng sau. `*` là POST `/api/store/{action}`; danh sách dùng GET `/api/store/list/{resource}?admin=1`, tìm/lọc/phân trang SQL, không cắt mảng frontend để giả pagination.

| Menu / section | API/module và thao tác | Evidence |
| --- | --- | --- |
| Tổng quan / dashboard | snapshot metrics Catalog/Order/Contact/User/Comment; 7 ngày và recent orders thực, link tới màn hình xử lý | Browser: 4 metrics, chart/empty state, 3 viewport × 3 browser; HTTP snapshot quyền |
| Sản phẩm / products | products; admin-product-save/delete; nhiều ảnh admin-upload, chọn ảnh chính, active/hidden/discontinued, SKU/slug/stock/price | Browser tạo/upload/sửa/reload/ngừng bán; PHP HTTP kiểm URL ảnh sai, stock/checkout/rollback |
| Danh mục / categories | categories; admin-category-save/delete; sửa/ẩn/thứ tự, FK bảo vệ danh mục có hàng | Browser tạo/sửa/xóa và search SQL; validation API không nhận sort boolean |
| Giỏ hàng / carts | carts list/item; admin-cart-status với version; xem owner/items/tổng tiền, processing/reset | Browser xem chi tiết/processing; cart HTTP: transitions, stale conflict, Member edit reset, race |
| Đơn hàng / orders | orders list/item; admin-order-status; chi tiết, confirm→ship→complete, hủy có xác nhận/hoàn kho | Browser trạng thái và reload; full HTTP checkout/cancel/concurrency; không có tạo/xóa order ngoài nghiệp vụ |
| Thành viên / users | users; admin-user-save/toggle/delete/password-reset; soft delete, giữ đơn, bảo vệ self/admin cuối | Browser sửa/reset/khóa xác nhận/mở khóa/xóa; member HTTP quyền/atomic/đơn hàng/race |
| Bài viết & SEO / articles | articles; admin-content-save/delete group articles; summary/keywords/seoTitle/metaDescription, published/pending/hidden | Browser CRUD/reload; article HTTP metadata/API/PHP head escaping/public visibility |
| Bình luận / comments | comments; admin-content-save/delete; duyệt/ẩn/xóa, không tạo giả hoặc đổi tác giả | Browser duyệt/reload bình luận Member; HTTP moderation/quyền |
| Liên hệ / contacts | contacts; admin-content-save/delete; đọc/sửa/trạng thái new/read/resolved, không tạo inbox giả từ admin | Browser xử lý/reload; HTTP contact/newsletter scoped access |
| Câu hỏi / faqs | faqs; admin-content-save/delete; CRUD/hiện/ẩn | Browser CRUD/reload; validation enum sai bị từ chối |
| Trang chủ/logo/banner / presentation | admin-presentation-save, admin-upload, media; 16 vị trí nội dung/ảnh/CTA đã nối public | Browser đổi hero text và ảnh, save/reload/public snapshot; presentation HTTP atomic rollback/protected keys/media in-use |
| Giới thiệu / company | pages qua content company; CRUD/nháp/ẩn/hiện | Browser CRUD/reload |
| Dịch vụ / services | services; CRUD/ẩn/hiện/ảnh, title/description/price label | Browser CRUD/reload; service-search HTTP và FE giữ public published-only |
| Bảng giá / pricing | cùng services, form extra là decimal price | Browser CRUD decimal/reload, không nhân đôi bảng dữ liệu |
| Thư viện ảnh / media | admin-upload, content media; file thật JPEG/PNG/WebP≤5MB/40Mpx, metadata, sửa/ẩn/xóa đúng reference | Browser upload/CRUD/reload; PHP upload sai/ảnh đang dùng bị chặn |
| Cấu hình & giao hàng / settings | admin-content-save/delete settings, admin-shipping; tiền decimal, bảo vệ key trình bày/shipping | Browser CRUD setting; PHP kiểm fee validation và presentation bypass |
| Tài khoản Admin / account?tab=profile | profile/password-change/avatar-upload của chính session; avatar header thật | Browser avatar upload/reload; avatar/member HTTP về quyền/rollback/session |

### Nghiệm thu AC và giới hạn

Ngày kiểm **29/11/2026**, Windows, Node 22, PHP **8.3.36**, MySQL local **8.4.13**, DB riêng `computer_store_test`. Không thử ghi/xóa dữ liệu người dùng thật, không migration mới. Browser runner tạo account/fixture ngẫu nhiên, tự khôi phục cấu hình presentation và dọn fixture/file. Không ghi password/token/cookie vào ảnh/report.

| AC | Expected / Actual và evidence |
| --- | --- |
| AC-1 | TailAdmin Free thật: source/revision/MIT và mapping trên; layout/provider/card/button/badge/form/modal/alert/table/pager được dùng trong portal, blue tokens; build pass |
| AC-2 | 16 menu truy cập, sidebar DOM giữ nguyên, không reload document; PHP deep link/refresh có nội dung, filter lưu URL; browser không có JS exception |
| AC-3 | CRUD/upload/trạng thái ghi qua PHP/MySQL và đọc lại sau reload; pager SQL, module checklist trên; không fallback mock |
| AC-4 | Guest/Member direct route/admin API bị chặn 401/403; CSRF sai 403, upload sai 422, session hết hạn bỏ portal/cache; DB lỗi thật trả 503 không lộ SQL/credentials, browser giả lập API 503 có thông báo và retry phục hồi |
| AC-5 | Chrome **158.0.8127.38**, Edge **158.0.4370.45**, Playwright Firefox **159.0**; 360/768/1280 không overflow trang; drawer/Escape/focus; form dialog trap/restore focus; HTML vi, một main, ID không trùng, th có scope. Ảnh/report bên dưới; đây là kiểm HTML cấu trúc các màn hình chính, không tuyên bố W3C toàn site |
| AC-6 | Checklist đầy đủ và tận dụng các module #66–72; dependency validation #72 qua PR #80 đã MERGED khi chốt PR. Tại thời điểm đối chiếu, issues #66–73 vẫn OPEN dù một số PR đã merge. Các ticket lịch sử #22/#30/#32/#36/#38/#43 OPEN, #1 CLOSED; không tự sửa trạng thái để thay evidence |

Kết quả **33 nhóm kiểm tra** và phiên bản browser chính xác được ghi tại [report.json](../frontend/tests/evidence/portal-73/report.json). [navigation.json](../frontend/tests/evidence/portal-73/navigation.json) bổ sung Actual: SQL trang 2/refresh, search reset page, Back phục hồi filter, xóa query từ PHP deep link không xuất hiện lại sau reload. Chạy riêng bằng biến môi trường `PORTAL_NAVIGATION_ONLY=1` với cùng `backend:test-portal`. Ảnh đại diện: [dashboard 1280](../frontend/tests/evidence/portal-73/chrome-dashboard-1280.png), [dashboard 360](../frontend/tests/evidence/portal-73/chrome-dashboard-360.png), [sidebar 360](../frontend/tests/evidence/portal-73/chrome-sidebar-360.png), [bảng 768](../frontend/tests/evidence/portal-73/chrome-table-768.png), [form 360](../frontend/tests/evidence/portal-73/chrome-form-360.png), [giỏ chi tiết](../frontend/tests/evidence/portal-73/chrome-cart-detail.png). Thư mục cùng tên chứa ảnh ở đủ viewport và ba browser. Khi kiểm ảnh đã phát hiện transition của content khi đổi breakpoint làm capture tràn ngang; đã bỏ transition ở mobile và kiểm lại chiều rộng document cho cả bảng/form 360/768/1280.

Các command nghiệm thu: `npm run build`, `npm run typecheck`, `npm test` (21 tests), `backend:lint`, `backend:test`, `backend:test-http` (8 nhóm), `backend:test-portal-http` (PHP gate/build/assets/CSRF/upload + DB connection failure thật), `backend:test-portal` (browser walkthrough). Các bộ `backend:test-validation`, `backend:test-members`, `backend:test-articles`, `backend:test-carts`, `backend:test-presentation`, `backend:test-service-search`, `backend:test-avatar` kiểm các dependency và được ghi Actual trong PR. `order-worker.php` được sửa fixture để có credential fingerprint như session thật; trước đó concurrency test sai do worker không còn là session hợp lệ. Fixture cleanup thêm FAQ/category theo prefix; không thay đổi nghiệp vụ production cho mục đích test.

Browser runner không thêm Playwright vào dependencies ứng dụng. Chuẩn bị một lần từ root: `npm install --prefix .tools/portal-browser --no-audit --no-fund playwright@1.65.1`, cài Chrome/Edge, đặt `PLAYWRIGHT_BROWSERS_PATH` tới `.tools/browser-binaries`, chạy `node .tools/portal-browser/node_modules/playwright/cli.js install firefox`. Sau đó `npm run build` và `npm run backend:test-portal`. Có thể đặt `PHP_BINARY`/`DB_TEST_DATABASE`; runner từ chối DB không có đuôi `_test` và vẫn cần thông số kết nối trong `backend/.env` riêng tư.

Portal đang chờ review/accept trước khi đóng #73, không tự merge PR triển khai này. PR #80 đã được người dùng merge; PR #73 so sánh trực tiếp với main. Bản `assignment.pdf` local chưa được theo dõi Git vẫn giữ nguyên; nhóm cần lưu trong hồ sơ nghiệm thu. `rules.md`/`spec.md` không có trong checkout này; phần chuyển tiếp áp dụng DB-03 được mô tả trong AGENTS.md, không thay baseline backend PHP hoặc sao chép framework CMS.
