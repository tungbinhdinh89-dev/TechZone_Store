# TechZone — Nội dung báo cáo và phân công demo BTL

**Môn:** Lập trình Web · **Lớp:** L02 · **Giảng viên:** Nguyễn Hữu Hiếu  
**Ngày đối chiếu mã nguồn:** 07/12/2026 · **Thời lượng:** 20 phút, báo cáo trực tiếp tại lớp, không cần slide.

Tài liệu dùng để mở cùng mã nguồn và ứng dụng khi trình bày. Thông tin thành viên và phân chia phần việc kế thừa từ [metadata báo cáo](report/metadata.tex) và [bảng phân công hiện có](report/sections/00-frontmatter.tex). Lịch nói và nhiệm vụ chuẩn bị dưới đây là đề xuất cho buổi demo, không phải xác nhận thêm về đóng góp thực tế.

## 1. Tổng quan sản phẩm và mức độ hoàn thành

TechZone là website giới thiệu doanh nghiệp kết hợp bán máy tính, linh kiện và phụ kiện. Hệ thống có ba vai trò: Guest, Member và Admin; hỗ trợ mua hàng COD, quản trị dữ liệu và nội dung website.

Quy ước đánh giá: **Có hiện thực** nghĩa là tìm thấy luồng xử lý trong mã nguồn; **Có evidence** nghĩa là có kết quả kiểm thử lưu trong repository ở phiên bản được ghi trong artifact. Hai mức này không đồng nghĩa đã kiểm thử lại toàn bộ phiên bản hiện tại. Khi soạn tài liệu này chỉ kiểm tra mã nguồn và evidence, chưa chạy lại ứng dụng hoặc test.

| Nhóm giao diện / tính năng | Nội dung đã hiện thực | Căn cứ đối chiếu | Đánh giá / việc cần làm trước demo |
| --- | --- | --- | --- |
| Trang chủ, thương hiệu và liên hệ — phần #1 | Trang chủ, logo/banner/CTA qua cấu hình, form liên hệ, quản trị trạng thái liên hệ, newsletter | `App.tsx`, `ContentPages.tsx`, `SitePresentationForm.tsx`, `SiteService.php`, `ContactService.php`; evidence `promotions-86`, `editorial-97`, `portal-73` | Có hiện thực và evidence theo phạm vi từng bộ; một số nội dung tĩnh chưa đưa vào CMS. Newsletter lưu đăng ký, chưa gửi email thực |
| Giới thiệu, FAQ, dịch vụ/bảng giá — phần #2 | Nội dung giới thiệu, danh sách/tìm kiếm/phân trang dịch vụ và FAQ; quản trị thêm/sửa/xóa/ẩn/hiện theo loại nội dung | `ContentPages.tsx`, `Admin.tsx`, `FaqService.php`, `SiteService.php`; evidence `portal-73`, `editorial-97` | Có hiện thực; kiểm tra lại dữ liệu hiển thị và thao tác lưu/reload trước buổi báo cáo |
| Sản phẩm và bán hàng — phần #3 | Tìm kiếm/lọc/phân trang, chi tiết sản phẩm, danh mục, nhiều ảnh/upload, yêu thích, giỏ hàng, Mua ngay, COD, lịch sử/chi tiết đơn; admin xử lý giỏ và trạng thái đơn | `StorePages.tsx`, `CategoryAdmin.tsx`, `CartAdmin.tsx`, các module Product/Cart/Order; evidence `checkout-88`, `requote-89`, `consent-90`, `portal-73` | Có hiện thực và evidence; checkout có chống trùng, báo giá lại và xác nhận điều khoản. Chưa tích hợp cổng thanh toán hoặc hãng vận chuyển |
| Tin tức và bình luận — phần #4 | Danh sách/tìm kiếm/phân trang bài viết, đọc chi tiết, bình luận thành viên, quản trị bài và metadata SEO, bình luận tự hiển thị, admin xóa bình luận vi phạm | `ContentPages.tsx`, `Admin.tsx`, `ArticleMetadata.tsx`, các module Article/Comment; evidence `portal-73`, `seo-87` | Có hiện thực và evidence; cần chuẩn bị bài công khai và bình luận công khai để demo |
| Tài khoản và phần chung | Đăng ký/đăng nhập/đăng xuất, hồ sơ, đổi mật khẩu, avatar; quản trị thành viên, khóa/mở khóa/reset mật khẩu/xóa mềm | `UserService.php`, `MemberEditor.tsx`, `PasswordForm.tsx`, `AvatarForm.tsx`; hướng dẫn backend và evidence portal | Có hiện thực; kiểm tra tài khoản demo và quyền thực tế trước giờ báo cáo |
| Quản trị TailAdmin | Layout, sidebar, dashboard, bảng, form, modal, tìm kiếm/phân trang và các module quản trị nối PHP/MySQL | `frontend/src/tailadmin/`, `Admin.tsx`, `AdminController.php`; evidence `portal-73` | Có tích hợp TailAdmin Free thật; PHP kiểm quyền và render entry, React xử lý giao diện tương tác |
| Responsive và đa trình duyệt | Layout thích ứng, sidebar mobile; có evidence portal ở 360/768/1280 px trên Chrome/Edge/Firefox | [Portal evidence](frontend/tests/evidence/portal-73/report.json) và phần portal trong `backend/README.md` | Có evidence theo màn hình/luồng đã kiểm; không suy rộng thành toàn bộ storefront đã đạt. Chạy thử lại trên ít nhất hai trình duyệt |
| SEO | PHP render nội dung chính và metadata public, URL sạch, canonical, sitemap, robots, noindex vùng riêng tư | `PublicController.php`, `SeoService.php`, PHP Views; [SEO evidence](frontend/tests/evidence/seo-87/README.md) | Có hiện thực và evidence; phải chạy cùng PHP và cấu hình `APP_URL`, không dùng riêng static preview để chứng minh SSR |
| W3C, hiệu năng và nghiệm thu toàn site | Có runner và artifact kiểm HTML/CSS | [W3C evidence](frontend/tests/evidence/w3c-85/README.md) | Chưa đạt nghiệm thu toàn site: bộ HTML sau sửa ghi 0 lỗi nhưng CSS build còn 48 lỗi do validator báo ở lần kiểm đã lưu; chưa có căn cứ khẳng định tải lớn/hiệu năng toàn hệ thống đạt |

**Không tự ghi “hoàn thành 100%”.** Phần chức năng chính có mã nguồn và nhiều bộ kiểm thử; phần tuân thủ W3C CSS và kiểm tra lại toàn bộ bản bàn giao cần được ghi riêng. Các tài liệu trong `doc/` có đoạn mô tả khoảng trống cũ; đối chiếu source, migration và evidence mới trước khi dùng làm kết luận hiện tại.

## 2. Số lượng giao diện và nhóm chức năng

### 2.1. Khu vực khách hàng: 18 loại màn hình

Đếm theo mục đích màn hình, không nhân theo số bản ghi, kích thước thiết bị, trình duyệt, modal hoặc trạng thái loading/error. Các tab hồ sơ/lịch sử đơn được gộp vào Tài khoản; danh sách và chi tiết được đếm riêng.

| STT | Màn hình | URL / vị trí | Chức năng chính |
| --- | --- | --- | --- |
| 1 | Trang chủ | `/` | Giới thiệu cửa hàng, sản phẩm, banner/CTA |
| 2 | Giới thiệu | `/about` | Thông tin doanh nghiệp, giá trị thương hiệu |
| 3 | Dịch vụ | `/services` | Tìm kiếm, phân trang dịch vụ |
| 4 | Bảng giá | `/pricing` | Giá dịch vụ; dùng cùng nguồn dữ liệu dịch vụ |
| 5 | Liên hệ | `/contact` | Thông tin cửa hàng, gửi yêu cầu |
| 6 | Hỏi đáp | `/faq` | Tra cứu câu hỏi thường gặp |
| 7 | Chính sách | `/policies` | Điều khoản và quyền riêng tư |
| 8 | Danh sách sản phẩm | `/products` | Tìm kiếm, lọc, sắp xếp, phân trang |
| 9 | Chi tiết sản phẩm | `/products/{slug}` | Ảnh, thông số, giá/tồn kho, thêm giỏ/Mua ngay |
| 10 | Danh sách tin | `/news` | Tìm kiếm, phân trang bài viết |
| 11 | Chi tiết tin | `/news/{id}` | Đọc bài, bình luận |
| 12 | Đăng nhập | `/login` | Xác thực phiên |
| 13 | Đăng ký | `/register` | Tạo tài khoản thành viên |
| 14 | Giỏ hàng | `/cart` | Sửa số lượng/xóa, xem tổng giỏ |
| 15 | Thanh toán | `/checkout` | Giỏ hoặc Mua ngay, báo giá/coupon, thông tin nhận hàng, COD |
| 16 | Tài khoản | `/account` | Hồ sơ, avatar, mật khẩu, lịch sử đơn theo tab |
| 17 | Yêu thích | `/favorites` | Lưu/xóa sản phẩm yêu thích |
| 18 | Chi tiết đơn | `/order/{id}` | Sản phẩm, tổng tiền, trạng thái đơn của mình |

`/product/{id}` là liên kết tương thích chuyển sang slug, không đếm thêm màn hình. Hai chế độ checkout dùng chung màn hình, không đếm thành hai giao diện.

### 2.2. Khu vực quản trị: 16 mục chính

| STT | Mục quản trị | Section tại `/api/admin/{section}` | Nhóm thao tác |
| --- | --- | --- | --- |
| 1 | Tổng quan | `dashboard` (entry `/api/admin`) | Số liệu, biểu đồ, đơn gần đây |
| 2 | Sản phẩm | `products` | Danh sách/tìm kiếm/phân trang, thêm/sửa/ngừng bán, ảnh |
| 3 | Danh mục | `categories` | Thêm/sửa/xóa theo ràng buộc, ẩn/hiện, thứ tự |
| 4 | Giỏ hàng | `carts` | Xem chi tiết, đánh dấu xử lý, kiểm tra version |
| 5 | Đơn hàng | `orders` | Xem, xác nhận, giao, hoàn thành, hủy/hoàn kho |
| 6 | Thành viên | `users` | Sửa, khóa/mở, reset mật khẩu, xóa mềm |
| 7 | Bài viết và SEO | `articles` | Nội dung, trạng thái xuất bản, metadata |
| 8 | Bình luận | `comments` | Tự hiển thị bình luận thành viên; admin xem và xóa vi phạm |
| 9 | Liên hệ | `contacts` | Đọc, cập nhật trạng thái, xóa |
| 10 | FAQ | `faqs` | Thêm/sửa/xóa/ẩn/hiện |
| 11 | Trang chủ/logo/banner | `presentation` | Cấu hình nội dung, ảnh, CTA |
| 12 | Giới thiệu | `company` | Quản trị trang nội dung |
| 13 | Dịch vụ | `services` | Nội dung/ảnh/trạng thái dịch vụ |
| 14 | Bảng giá | `pricing` | Giá dịch vụ, không tạo bảng CSDL trùng |
| 15 | Thư viện ảnh | `media` | Upload, metadata, kiểm tra ảnh đang dùng |
| 16 | Cấu hình và giao hàng | `settings` | Cấu hình chung, phí và ngưỡng miễn phí |

Tổng kiểm kê: **18 loại màn hình khách hàng + 16 mục quản trị = 34 đơn vị giao diện** theo quy ước trên; không phải 34 template độc lập. Tài khoản Admin dùng lại màn hình tài khoản, không đếm thêm. Chức năng được nhóm thành **9 module backend** (User, Product, Cart, Order, Site, Contact, Faq, Article, Comment); số module không phải số thao tác hay số màn hình.

## 3. Cấu trúc và cách sắp xếp mã nguồn

```text
E-commerceWebsitePrototype/
├── frontend/
│   ├── src/
│   │   ├── main.tsx, App.tsx        # Entry, shell và điều hướng
│   │   ├── StorePages.tsx          # Sản phẩm, giỏ, checkout, tài khoản/đơn
│   │   ├── ContentPages.tsx        # Giới thiệu, tin, FAQ, liên hệ, dịch vụ
│   │   ├── Admin.tsx               # Các màn hình quản trị
│   │   ├── tailadmin/              # Layout, UI adapter, upstream, license
│   │   ├── service.ts              # Fetch API, CSRF và cache bộ nhớ
│   │   ├── useRemoteData.ts        # Đọc danh sách/chi tiết từ PHP
│   │   ├── data.ts, validation.ts  # Types/nhãn/empty state, validation
│   │   └── index.css              # CSS toàn cục và Tailwind v4
│   ├── resources/views/           # PHP Views public/admin/layouts
│   ├── public/                    # Asset tĩnh
│   ├── tests/                     # Test frontend và evidence
│   └── vite.config.ts             # Build, alias, proxy sang PHP
├── backend/
│   ├── public/index.php           # Front controller, webroot PHP
│   ├── routes/web.php             # Route HTML/API/assets/SEO
│   ├── app/
│   │   ├── Application.php        # Khởi tạo và nối các service/repository
│   │   ├── Core/                  # Router, Session, DB, Response, View...
│   │   ├── Http/                  # Store/Public/AdminController
│   │   ├── Modules/               # 9 module nghiệp vụ
│   │   │   └── Product/           # Ví dụ: Controllers/Entities/Services/Repositories
│   │   └── Support/               # Money, Input, Page, Uploader
│   ├── config/                    # Cấu hình ứng dụng/CSDL
│   ├── database/migrations/       # SQL thay đổi schema/dữ liệu cấu hình
│   └── tests/                     # Unit, HTTP, DB và browser runner
├── scripts/                       # Chạy dev/build/setup/cập nhật
├── doc/                           # Quy tắc, đặc tả, luồng, schema, sơ đồ
├── report/                        # LaTeX, hình minh họa và PDF báo cáo
└── package.json                   # Điều phối workspace và lệnh kiểm tra
```

Nguyên tắc tổ chức: component trình bày thuộc frontend; quy tắc nghiệp vụ và phân quyền thuộc PHP; SQL nằm ở repository; mỗi module sở hữu dữ liệu của mình. Frontend không dùng localStorage làm database và không sinh mock khi API lỗi. `service.ts` chỉ là adapter giao tiếp; `data.ts` không phải nguồn dữ liệu mẫu thay MySQL. Các module không nhất thiết có đủ mọi thư mục như module Product.

## 4. Kiến trúc và design pattern thực sự sử dụng

| Kiến trúc / pattern | Vị trí minh họa | Cách giải thích khi báo cáo |
| --- | --- | --- |
| Modular Monolith | `backend/app/Modules/` | Một ứng dụng PHP, một CSDL; chia module theo nghiệp vụ để dễ quản lý và tích hợp |
| MVC tự tổ chức, kết hợp React và PHP Views | `routes/web.php`, `Http/`, `resources/views/`, các module | Controller nhận HTTP; model gồm entity/service/repository; PHP render HTML public/entry, React xử lý giao diện tương tác theo DB-03 |
| Front Controller | `backend/public/index.php` | Request đi qua một điểm vào rồi Router tìm handler |
| Service Layer | `OrderService.php`, `CatalogService.php`, `UserService.php` | Nơi kiểm quy tắc đặt hàng, tồn kho, trạng thái, quyền; tránh đưa nghiệp vụ vào JSX/Controller |
| Repository | `Modules/*/Repositories/` | Tập trung SQL/PDO và ánh xạ dữ liệu, tách khỏi thao tác HTTP và giao diện |
| Dependency Injection thủ công | `Application.php` | Truyền repository/service và cùng PDO qua constructor, không cần DI framework |
| Adapter | `frontend/src/service.ts`, `frontend/src/tailadmin/` | Chuyển hợp đồng PHP JSON sang dữ liệu UI và điều chỉnh component template cho dự án |

Transaction, khóa dòng, máy trạng thái đơn hàng và idempotency là kỹ thuật bảo đảm nghiệp vụ, không gọi tất cả là các GoF design pattern. Không có căn cứ mô tả dự án là microservices hoặc dùng ORM/Laravel.

**Luồng minh họa nên mở source:** Member đặt hàng → `service.ts` gửi Fetch kèm CSRF → `StoreController` ánh xạ action → `OrderService` kiểm quyền/dữ liệu và mở transaction → Catalog kiểm/khóa sản phẩm → repository ghi đơn, chi tiết, kho, giỏ và checkout intent → commit → trả JSON để UI cập nhật. Khi lỗi thì rollback các thay đổi trong transaction.

## 5. Thiết kế cơ sở dữ liệu

MySQL dùng InnoDB, utf8mb4 và PDO. DDL trong `backend/database/migrations/` là căn cứ chính cho schema hiện tại; [schema chi tiết](doc/schema-database.md) và [sơ đồ EERD](doc/diagrams/eerd.svg) hỗ trợ giải thích nhưng cần đối chiếu các migration mới.

| Nhóm dữ liệu | Các bảng | Mục đích |
| --- | --- | --- |
| Tài khoản | `users`, `user_favorites` | Danh tính/vai trò/trạng thái/hồ sơ và sản phẩm yêu thích |
| Danh mục/sản phẩm | `categories`, `products`, `product_images` | Phân loại, giá, tồn kho, SKU/slug, ảnh sản phẩm |
| Giỏ/đơn hàng | `carts`, `cart_items`, `orders`, `order_items`, `coupons`, `checkout_intents` | Giỏ, trạng thái xử lý, đơn COD, snapshot, giảm giá, chống đặt trùng |
| Nội dung | `articles`, `comments`, `pages`, `services` | Tin tức, quản lý bình luận tự duyệt, trang doanh nghiệp, dịch vụ/bảng giá |
| Chăm sóc khách hàng | `contacts`, `faqs`, `newsletter_subscribers` | Liên hệ, hỏi đáp, đăng ký nhận tin |
| Cấu hình và media | `site_settings`, `site_media` | Cấu hình hiển thị/giao hàng và thông tin tệp |
| Bảng kỹ thuật | `auth_attempts`, `data_seeds`, `schema_migrations` | Giới hạn đăng nhập, đánh dấu seed và lịch sử migration |

Danh mục trên gồm **23 bảng theo các khai báo tạo bảng trong source và bảng ledger của Migrator**; đây không phải kết quả kiểm đếm DB đang chạy. Các migration cấu hình không nhất thiết tạo thêm bảng.

```mermaid
erDiagram
    users ||--o| carts : owns
    carts ||--o{ cart_items : contains
    products ||--o{ cart_items : selected
    categories ||--o{ products : classifies
    products ||--o{ product_images : has
    users ||--o{ orders : places
    orders ||--|{ order_items : contains
    products ||--o{ order_items : referenced_by
    users ||--o{ checkout_intents : submits
    users ||--o{ user_favorites : saves
    products ||--o{ user_favorites : saved_in
    users ||--o{ articles : authors
    articles ||--o{ comments : receives
    users ||--o{ comments : writes
```

Sơ đồ rút gọn chỉ thể hiện các quan hệ chính. Điều kiện một đơn có ít nhất một dòng được service bảo đảm; FK riêng lẻ không bảo đảm điều đó.

Các điểm cần giải thích được khi giảng viên hỏi:

- Dùng PK/FK, UNIQUE và CHECK để bảo đảm liên kết, email/SKU/slug duy nhất theo schema, số lượng/giá trị hợp lệ. Một user tối đa một giỏ persistent, một sản phẩm một dòng trong mỗi giỏ.
- `order_items` lưu snapshot tên/giá/sản phẩm tại thời điểm mua: sửa giá catalog không đổi lịch sử đơn cũ.
- Tiền lưu DECIMAL; `Money.php` tính bằng số nguyên theo đơn vị nhỏ nhất, tránh sai số float. Server tính lại tổng và phí/giảm giá, không tin giá do client gửi.
- Checkout dùng transaction và khóa dòng, kiểm lại giá/tồn kho. `checkout_intents` ràng buộc user/key để gửi lại cùng ý định không tạo đơn thứ hai; đổi payload với cùng key bị từ chối.
- Đơn đi theo `pending → confirmed → shipping → completed`; Admin hủy ở `pending/confirmed` và hoàn kho một lần trong transaction. Trạng thái kết thúc không chuyển tùy ý.
- Trạng thái xử lý giỏ có kiểm version để phát hiện cập nhật cũ; không dùng đánh dấu giỏ như thay thế trạng thái đơn hàng.
- Giữ lịch sử đơn khi ngừng bán sản phẩm hoặc vô hiệu hóa/xóa mềm tài khoản. Không tùy tiện hard delete dữ liệu đang được tham chiếu.
- Migration có ledger/checksum, không sửa SQL đã áp dụng. CSDL test tách riêng với hậu tố `_test`.

## 6. Thư viện, framework CSS/JS và công nghệ

| Công nghệ | Phiên bản / nguồn trong dự án | Vai trò |
| --- | --- | --- |
| HTML5, CSS, JavaScript/TypeScript | JSX/PHP Views; TypeScript khai báo `^5.7.0` | Cấu trúc semantic, giao diện và tương tác có kiểm kiểu |
| React + React DOM | Manifest `^19.0.0` | Component, state/context, giao diện storefront và admin |
| Tailwind CSS | Manifest `^4.0.0`, `@tailwindcss/vite` | Utility CSS, responsive; import từ `frontend/src/index.css` |
| TailAdmin Free | Mã tích hợp ở `frontend/src/tailadmin/`; revision `445ac9d6c6f67be9f12a0b7ae8c9532f6f8dc0d5` | Template quản trị, layout/sidebar/card/button/badge/alert/table/form/modal; giữ MIT license |
| Lucide React | `0.487.0` | Icon giao diện |
| Astra UI / Figma kit | `@figma/astraui` 1.0.0, `@figma/astraui-kit` 0.1.3 trong manifest | Dependency của scaffold giao diện; không gọi Astra là TailAdmin |
| Vite và plugin React | Vite `^8.0.5`, plugin React `^6.0.0` | Dev server/HMR, bundle frontend, proxy PHP; không xử lý nghiệp vụ server |
| Native Fetch, History API | API trình duyệt | Gọi JSON cùng origin và điều hướng URL; không cần Axios/React Router cho luồng hiện có |
| PHP thuần OOP + PDO | Mục tiêu PHP 8.3 | HTTP, session, phân quyền, nghiệp vụ và SQL; không dùng PHP framework/CMS dựng sẵn |
| MySQL | Theo môi trường cài đặt; test lịch sử có MySQL local 8.4.13 | Lưu bền dữ liệu, transaction, khóa và ràng buộc |
| Node test runner, Playwright, Nu Html Checker | Runner/evidence trong frontend/backend tests | Kiểm unit, browser và HTML/CSS; công cụ kiểm thử tách khỏi runtime ứng dụng |
| oxfmt | Manifest `^0.2.0` | Định dạng mã nguồn |

Các số có dấu `^` là khoảng phiên bản khai báo trong manifest, không phải khẳng định phiên bản đã cài. Kiểm lockfile/môi trường demo khi cần số chính xác. Bootstrap, Chart.js, TinyMCE, SweetAlert2 là lựa chọn từng được đề xuất trong tài liệu; không kê là dependency đang dùng khi manifest/source chưa chứng minh.

### 6.1. Chứng minh sử dụng TailAdmin

Mở `frontend/src/tailadmin/REVISION` và `LICENSE.md`, rồi `upstream/ComponentCard.tsx`, `AppLayout.tsx`, `controls.tsx` và các import trong `Admin.tsx`. Trên giao diện, chỉ sidebar/drawer, card thống kê, bảng, phân trang và modal biểu mẫu đang thao tác với dữ liệu PHP/MySQL. Có adapter và phần tùy chỉnh riêng, không phải bê nguyên toàn bộ dashboard mẫu.

Mở thêm `AdminController.php` và `frontend/resources/views/admin/portal.php` để giải thích: PHP kiểm quyền trước khi trả HTML entry, sau đó tải bundle React từ manifest Vite. Không mô tả mọi trang quản trị đều là PHP template độc lập; kiến trúc kết hợp này cần được trình bày đúng với ngoại lệ DB-03 trong [quy tắc dự án](doc/rules.md).

### 6.2. SEO cơ bản

- PHP xuất nội dung chính và metadata trang công khai trước JavaScript; có title/description, canonical và metadata bài viết theo CMS.
- URL sản phẩm dùng slug; liên kết ID cũ có chuyển hướng 301; URL sạch mở trực tiếp/reload được.
- Có `/robots.txt`, `/sitemap.xml` và sitemap con; chỉ đưa nội dung đủ điều kiện công khai vào sitemap.
- Trang tài khoản/giỏ/checkout/đơn và API dùng noindex theo phạm vi; nội dung riêng vẫn phải kiểm quyền, robots không thay phân quyền.
- Demo bằng View Source hoặc request HTML: chỉ title/canonical/nội dung PHP, rồi mở sitemap. `APP_URL` phải là origin demo đúng và tin cậy.

### 6.3. Bảo mật cơ bản

| Vấn đề | Cách hiện thực | Minh chứng nên trình bày |
| --- | --- | --- |
| SQL Injection | PDO prepared statements; kiểm tra kiểu/phạm vi dữ liệu | Mở repository và `Support/Input.php` |
| Mật khẩu/phiên | `password_hash`/`password_verify`; đổi session ID khi đăng nhập, cookie HttpOnly/SameSite, Secure theo HTTPS; kiểm phiên/quyền phía PHP | `UserService.php`, `Core/Session.php`; không hiển thị hash/token/credentials |
| Brute force | Theo dõi lần đăng nhập sai và giới hạn tần suất | `auth_attempts`, `UserService.php` |
| CSRF | Token phiên và `X-CSRF-Token` cho mutation | `Session::protect()`; request thiếu/sai token bị chặn |
| Truy cập trái quyền / IDOR | Kiểm Guest/Member/Admin và ownership | Member không vào quản trị; chỉ đọc đơn của mình; không chỉ ẩn nút |
| XSS | Escape đầu ra PHP, React render văn bản và kiểm nội dung/URL theo trường | Mở PHP View/metadata và kiểm một payload vô hại trên DB test |
| Upload | Kiểm loại ảnh, kích thước/dữ liệu ảnh và đường dẫn; chỉ lưu tệp cho phép | `Uploader.php`, avatar/upload tests; không nhận đuôi file làm bằng chứng duy nhất |
| Sai lệch giá / bán vượt kho / đặt trùng | Tính lại phía server, transaction/khóa, idempotency và báo giá lại | `OrderService.php`, evidence checkout/requote |
| Rò rỉ cấu hình | `.env` ngoài webroot, không ghi secrets vào báo cáo; lỗi DB trả thông báo an toàn | `backend/public` là webroot, response lỗi không lộ SQL/mật khẩu |

Các biện pháp trên là bảo mật cơ bản đã tìm thấy trong source, không phải chứng nhận đã kiểm toán hoặc loại bỏ mọi lỗ hổng.

## 7. Phân vai trò và nhiệm vụ báo cáo

Giữ phân công #1–#4 từ báo cáo hiện có. Mỗi người trình bày cả màn hình khách hàng và thao tác quản trị thuộc phần mình, biết lần theo request tới PHP và bảng dữ liệu liên quan. Phần chung tất cả cùng chuẩn bị và trả lời được.

| Thành viên | Phần phụ trách và vai trò khi báo cáo | Mã nguồn/CSDL phải nắm | Nhiệm vụ chuẩn bị |
| --- | --- | --- | --- |
| **Nguyễn Thanh Tùng — 2449106** | **#3: Sản phẩm, giỏ, đơn**; dẫn phần kiến trúc/CSDL, auth/bảo mật/TailAdmin chung | `Application.php`, `StoreController.php`, Product/Cart/Order/User; bảng sản phẩm/giỏ/đơn/intent | Chuẩn bị máy chạy frontend + PHP + DB; tài khoản Member/Admin; sản phẩm đủ kho và file ảnh upload; source/SQL export; dẫn demo checkout → xử lý đơn |
| **Bùi Đức Phú Thịnh — 2014586** | **#1: Trang chủ, liên hệ**; demo CMS banner/thương hiệu, yêu cầu liên hệ và xử lý inbox | `App.tsx`, phần Contact trong `ContentPages.tsx`, `SitePresentationForm.tsx`, Contact/Site; `contacts`, `site_settings` | Chuẩn bị nội dung banner trước/sau và liên hệ mẫu; kiểm lại lưu/reload/public; rà hình và bản in báo cáo |
| **Nguyễn Đức Huy — 2311176** | **#2: Giới thiệu, FAQ, dịch vụ/bảng giá**; phụ trách thao tác responsive và trình duyệt thứ hai | `ContentPages.tsx`, `FaqService.php`, `SiteService.php`; `pages`, `faqs`, `services` | Chuẩn bị FAQ/dịch vụ để tìm kiếm/sửa; mở sẵn Chrome và Edge; kiểm desktop/tablet/mobile theo từng module; rà hướng dẫn cài đặt |
| **Hồ Sỹ Nguyên — 2312341** | **#4: Tin tức, bình luận**; trình bày metadata SEO, kiểm thử và các giới hạn còn lại | Article/Comment, `ArticleMetadata.tsx`, `PublicController.php`, `SeoService.php`; `articles`, `comments` | Chuẩn bị bài công khai/bình luận công khai; mở View Source/sitemap/evidence; tổng hợp kiểm thử và bộ file báo cáo mềm; theo dõi thời gian |

Không dùng bảng đề xuất này để tự thêm tên thành viên chưa tham gia thực hiện. Nếu phân công thực tế khác báo cáo cũ, sửa đồng bộ trước khi in. Nếu có người vắng, chuẩn bị ủy quyền và người thay nắm phần đó theo thông báo; quyền trình bày thay không tự bảo đảm điểm hoặc miễn quy định có mặt.

### 7.1. Kịch bản 20 phút, không cần slide

| Mốc thời gian | Người nói | Nội dung và thao tác |
| --- | --- | --- |
| 00:00–02:00 | Tùng | Giới thiệu đề tài, 3 vai trò; mở cây thư mục, `Application.php` và sơ đồ CSDL; nêu PHP MVC + React/PHP Views, TailAdmin |
| 02:00–05:00 | Thịnh | Trang chủ → liên hệ → Admin xử lý liên hệ; đổi một nội dung banner, lưu và xem lại public. Chuyển nhanh desktop/tablet/mobile của phần #1 |
| 05:00–08:00 | Huy | Giới thiệu → dịch vụ/bảng giá → FAQ; tìm kiếm và sửa một FAQ để thấy dữ liệu bền. Chỉ responsive phần #2 trên tablet/mobile và mở trình duyệt thứ hai |
| 08:00–13:00 | Tùng | Tìm sản phẩm → chi tiết → giỏ → Member checkout COD → xem đơn; Admin xử lý đơn và chỉ upload/quản trị sản phẩm. Nêu transaction, server tính tiền, chống trùng; chỉ responsive phần #3 |
| 13:00–16:00 | Nguyên | Tìm/đọc tin → gửi bình luận → public đọc ngay → Admin xóa bình luận vi phạm; chỉ metadata, View Source/sitemap, responsive phần #4 |
| 16:00–18:00 | Tùng + Nguyên | Chặn Member vào admin, validation hai phía, TailAdmin source/license; mở evidence và nói rõ W3C CSS còn tồn tại |
| 18:00–20:00 | Cả nhóm | Dự phòng trả lời câu hỏi, mở source tương ứng theo module; xác nhận bộ file nộp |

Đây là lịch 18 phút trình bày + 2 phút dự phòng. Luyện trước với dữ liệu và tab đã mở sẵn; nếu hết thời gian, ưu tiên luồng chính chạy thật và chuyển sang chỉ source/evidence cho các ca mở rộng, không cố chạy hết mọi bộ test tại lớp.

### 7.2. Ma trận demo thiết bị và hai trình duyệt

| Module | Desktop khoảng 1280 px | Tablet khoảng 768 px | Mobile khoảng 360 px | Hai trình duyệt |
| --- | --- | --- | --- | --- |
| #1 — Thịnh | Trang chủ, liên hệ, CMS/inbox | Hero/form không tràn | Menu, form liên hệ | Thử cùng luồng chính trên Chrome và Edge trước giờ; mở lại nhanh tại lớp |
| #2 — Huy | About, dịch vụ/bảng giá, FAQ/admin | Bố cục nội dung và danh sách | Tìm kiếm/FAQ/form quản trị | Chrome và Edge, kiểm cả public/admin liên quan |
| #3 — Tùng | Catalog, sản phẩm, giỏ, checkout, đơn/admin | Card/bảng/form | Giỏ/checkout, drawer admin | Chrome và Edge; lưu ý hai trình duyệt có session/giỏ Guest riêng |
| #4 — Nguyên | Tin, bài, bình luận/admin | Danh sách/nội dung bài | Form bình luận/modal | Chrome và Edge, kiểm lưu/reload, tự duyệt và xóa vi phạm |

Viewport mô phỏng chỉ chứng minh responsive ở kích thước đó; nếu có thiết bị thật thì dùng thêm và ghi đúng cách kiểm. Evidence cũ của portal không thay cho việc kiểm lại từng module trước demo.

### 7.3. Các câu hỏi mỗi thành viên cần trả lời được

- **Tùng:** Vì sao phải tính tiền ở server? Transaction/khóa kho và idempotency giải quyết những lỗi khác nhau nào? Hủy đơn hoàn kho ra sao? Sửa giá sản phẩm có đổi đơn cũ không?
- **Thịnh:** Nội dung nào lấy từ cấu hình, nội dung nào còn tĩnh? Liên hệ đi từ form tới bảng nào, ai được đọc? Newsletter hiện có gửi email không?
- **Huy:** Dịch vụ và bảng giá dùng chung bảng thế nào? Tìm kiếm/phân trang chạy ở SQL hay cắt mảng? Kiểm giao diện tablet/mobile, hai browser và W3C khác nhau ra sao?
- **Nguyên:** Trạng thái bài/bình luận ảnh hưởng nội dung public thế nào? Metadata lấy từ đâu? Crawler thấy gì khi chưa chạy JavaScript? Evidence chứng minh được đến phạm vi nào?
- **Cả nhóm:** Mở đúng Controller → Service → Repository; giải thích Guest/Member/Admin, CSRF, hash mật khẩu, upload ảnh và ranh giới PHP/React/TailAdmin.

## 8. Checklist trước demo và nộp bài

### Tài khoản và dữ liệu demo — cập nhật 07/12/2026

Đã chạy migration và seed trên database `computer_store` đang cấu hình trong `backend/.env` (MySQL 8.4.13). Schema có 17 migration đã áp dụng, không còn migration chờ hoặc lỗi checksum. Đã chạy `backend:seed-store` và `backend/database/seeders/demo-200.php`; seed giữ dữ liệu hiện có, không ghi đè nội dung đã chỉnh sửa. Tổng sau seed: **303 sản phẩm, 12 danh mục, 5 bài viết, 5 FAQ, 8 dịch vụ, 12 tài khoản**, gồm 200 sản phẩm và 10 thành viên thuộc bộ demo bổ sung.

Ứng dụng đăng nhập bằng **email**, không có username riêng. Hai tài khoản sau đã được kiểm tra mật khẩu bằng `password_verify`, trạng thái `active` và đúng vai trò trong database:

| Vai trò | Username / email đăng nhập | Password | Trang truy cập |
| --- | --- | --- | --- |
| Quản trị demo | `admin@demo.techzone.test` | Lưu tại máy demo | Đăng nhập tại `/login`, sau đó mở `/api/admin` |
| Thành viên demo | `member01@demo.techzone.test` | Lưu tại máy demo | Đăng nhập tại `/login`, sau đó mở `/account` |

Mật khẩu chỉ được giữ trong bản report nội bộ tại máy demo. Đây là thông tin tài khoản riêng cho buổi demo; không phải tài khoản quản trị thật hoặc mật khẩu kết nối database. Việc kiểm tra trên xác nhận hash, quyền và trạng thái trong DB; chưa thay thế kiểm thử đăng nhập qua trình duyệt.

Theo thông báo được cung cấp, hạn LMS là **hết thứ Sáu, 11/12/2026**. Cả nhóm cần có mặt; in và nộp quyển báo cáo **trước khi demo**. Chưa có ngày/giờ báo cáo cụ thể trong nội dung cung cấp, không suy ra lịch demo chính là ngày hạn nộp.

### 8.1. Chạy thử và kiểm tra bản bàn giao

- [ ] Chạy lại `npm run build`, `npm run typecheck`, `npm test`; lưu kết quả và commit được kiểm.
- [ ] Chạy `npm run backend:lint`, `npm run backend:test`; chạy test DB/HTTP liên quan trên DB riêng `_test` theo `backend/README.md`.
- [ ] Kiểm schema hiện có đủ migration cần thiết; kiểm đăng nhập, upload, checkout/quote/intent, CMS và reload. Không tự sửa migration đã áp dụng.
- [ ] Mở app với PHP và frontend: `npm run dev:backend` + `npm run dev` nếu chưa chạy; kiểm server đang có trước khi mở thêm. Với production build, dùng PHP entry và Vite manifest theo hướng dẫn backend.
- [x] Chuẩn bị Member/Admin demo hợp lệ và seed nội dung; thông tin đăng nhập demo nằm ở bảng trên theo yêu cầu. Không ghi mật khẩu thật, cookie, CSRF token hoặc nội dung `.env` vào tài liệu/phần quay màn hình.
- [ ] Mỗi thành viên chạy ma trận viewport và Chrome/Edge cho phần mình; ghi actual, ảnh và lỗi còn lại.
- [ ] Kiểm lại SEO bằng HTML PHP, URL trực tiếp, canonical/sitemap; không dùng riêng `npm run preview` để chứng minh SEO server.
- [ ] Đối chiếu kết quả W3C hiện tại; ghi trung thực lỗi CSS còn tồn tại nếu chưa xử lý.
- [ ] Luyện đủ lượt trong 18 phút; người nói mở sẵn tab ứng dụng, source và sơ đồ cần thiết.

### 8.2. Bộ file cần nộp

| Hạng mục | Người phụ trách đề xuất | Việc phải kiểm |
| --- | --- | --- |
| Quyển báo cáo in | Thịnh + Nguyên | Đúng họ tên/MSSV/phân công; hình rõ; nội dung phản ánh bản cuối; nộp trước demo |
| Báo cáo bản mềm | Nguyên | PDF trong `report/` khớp bản in; không coi `report.md` là thay thế quyển báo cáo đầy đủ |
| Mã nguồn | Tùng | Đủ frontend/backend/scripts, manifest/lockfile, hướng dẫn cài; loại `.env`, secrets, cache/log riêng và dữ liệu nhạy cảm |
| File export MySQL | Tùng, Huy kiểm phục hồi | Có schema và dữ liệu phù hợp để demo; thử import vào DB tách biệt; không nộp thông tin cá nhân/mật khẩu thật không cần thiết |
| Hướng dẫn chạy và evidence | Huy + Nguyên | Phiên bản môi trường, cài DB/migration, build, chạy PHP/frontend, tạo admin; ghi kết quả kiểm đúng phiên bản |
| Nộp LMS | Đề xuất Tùng đại diện | Tải đủ file, hoàn tất thao tác nộp và lưu xác nhận; cả nhóm kiểm tra trước hạn |

[Nộp Bài tập lớn (Lần 2) trên LMS](https://lms.hcmut.edu.vn/mod/assign/view.php?id=734151). Một thành viên đại diện nộp theo thông báo; không nộp đúng hạn hoặc không đến báo cáo dẫn đến 0 điểm cho nhóm theo quy định đã cung cấp. Kiểm tra trạng thái đã nộp trên LMS, không chỉ lưu file nháp.

## 9. Tài liệu mở nhanh khi trình bày

- [Quy tắc kiến trúc và ngoại lệ DB-03](doc/rules.md), [đặc tả](doc/spec.md).
- [Hướng dẫn backend và cập nhật tính năng](backend/README.md).
- [Cấu trúc kiến trúc](doc/structure-architecture.md), [schema](doc/schema-database.md), [EERD](doc/diagrams/eerd.svg).
- [Phân công gốc](report/sections/00-frontmatter.tex), [thông tin nhóm](report/metadata.tex), [báo cáo PDF hiện có](report/report.pdf).
- [Portal evidence](frontend/tests/evidence/portal-73/report.json), [SEO evidence](frontend/tests/evidence/seo-87/README.md), [W3C và giới hạn](frontend/tests/evidence/w3c-85/README.md).
- [Chống checkout trùng](frontend/tests/evidence/checkout-88/README.md), [báo giá lại](frontend/tests/evidence/requote-89/README.md), [điều khoản checkout](frontend/tests/evidence/consent-90/README.md), [CMS nội dung mới](frontend/tests/evidence/editorial-97/README.md).
