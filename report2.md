# TechZone Store — Danh mục Công nghệ theo Tính năng & Kịch bản Thuyết trình BTL (20 phút)

Tài liệu này gồm 2 phần chính phục vụ buổi báo cáo trực tiếp tại phòng Lab tuần 50 (không dùng slide) và nộp hồ sơ trên LMS môn **Lập trình Web (HCMUT)**:
1. **Danh mục đầy đủ công nghệ, thư viện, package và kỹ thuật** áp dụng cho từng tính năng.
2. **Kịch bản thuyết trình & demo chi tiết 20 phút**, kèm checklist chuẩn bị trước giờ báo cáo và bộ câu hỏi Q&A thường gặp.

---

## Phần 1: Tổng quan Công nghệ & Thư viện theo từng Tính năng

### 1.1. Tổng quan Tech Stack & Phiên bản sử dụng

| Lớp | Công nghệ / Thư viện | Phiên bản | Vai trò chính |
|---|---|---|---|
| **Frontend Runtime** | `react`, `react-dom` | `19.2.4` | Xây dựng giao diện SPA Storefront & Admin Portal |
| **Ngôn ngữ Frontend** | `typescript` | `^5.7.0` | Kiểm tra kiểu tĩnh (`tsc --noEmit`) |
| **Build Tool & Dev Server** | `vite`, `@vitejs/plugin-react` | `^8.0.5` / `^6.0.0` | Bundling, HMR, proxy `/api`, `/assets`, `/uploads` sang PHP |
| **CSS Framework** | `tailwindcss`, `@tailwindcss/vite` | `^4.0.0` | Utility-first CSS v4, responsive layout, design tokens |
| **UI Component Kits** | `@figma/astraui`, `@figma/astraui-kit` | `1.0.0` / `0.1.3` | Primitives cho Storefront (Button, Input, Modal, ThemeProvider) |
| **Admin UI & Template** | **TailAdmin Free** (isolated trong `admin/ui/tailadmin/`) + **shadcn/ui Zinc tokens** | Pinned `REVISION` | Layout/primitives gốc từ TailAdmin, tinh chỉnh thẩm mỹ tối giản Zinc monochrome theo chuẩn shadcn/ui |
| **Icon Library** | `lucide-react` | `0.487.0` | Hệ thống icon SVG nhẹ, thống nhất `strokeWidth` |
| **Phân trang** | `react-paginate` | `^8.3.0` | Điều khiển phân trang đồng bộ URL và SQL pagination |
| **Code Formatter** | `oxfmt` | `^0.2.0` | Chuẩn hóa định dạng mã nguồn Frontend |
| **Backend Runtime** | **PHP 8.3** (`~8.3.0`) + **Composer PSR-4** | `8.3` | Modular Monolith MVC, REST/JSON API, SSR public & SEO |
| **PHP Extensions** | `ext-pdo`, `ext-pdo_mysql`, `ext-gd`, `ext-fileinfo`, `ext-mbstring` | Built-in | Kết nối MySQL, xác thực/xử lý ảnh upload, xử lý chuỗi UTF-8/tiếng Việt |
| **Cơ sở dữ liệu** | **MySQL 8.x** | `8.x` | Lưu trữ quan hệ, ACID transaction, `FOR UPDATE` locking, migration forward-only |
| **Kiểm thử tự động** | Node.js `node:test`, PHP CLI tests, Playwright | Built-in / Local | Unit test frontend (34 test), PHP unit test (9 test), HTTP & Browser E2E test |

---

### 1.2. Danh sách Công nghệ, Thư viện & Package theo từng Tính năng

| STT | Tính năng | Công nghệ / Thư viện / Package sử dụng | Tệp mã nguồn chính |
|---|---|---|---|
| **1** | **Thông báo (Toast / Notification)** | React State + Context (`ShopProvider`), `lucide-react` (`CheckCircle`, `AlertCircle`, `X`), ARIA `role="status"` / `role="alert"`, CSS fixed toast region | `frontend/src/shared/components/Notification.tsx`, `frontend/src/shared/state/ShopProvider.tsx` |
| **2** | **Đa ngôn ngữ (Tiếng Việt / English)** | React Context (`PreferencesProvider`), bộ từ điển song ngữ `VI / EN` (`translations`), đồng bộ `document.documentElement.lang`, lưu tùy chọn bằng Cookie (`tz_lang`, không dùng `localStorage`), icon `Globe` (`lucide-react`) | `frontend/src/shared/state/preferences.tsx`, `frontend/src/App.tsx`, `frontend/src/admin/layout/AdminLayout.tsx` |
| **3** | **Giao diện Sáng / Tối (Light / Dark Theme)** | CSS Custom Properties (`:root` và `:root[data-theme="dark"]`), đồng bộ `@figma/astraui` `useTheme()`, Tailwind CSS v4, lưu tùy chọn bằng Cookie (`tz_theme`), icon `Sun` / `Moon` (`lucide-react`) | `frontend/src/shared/state/preferences.tsx`, `frontend/src/index.css`, `frontend/src/admin/ui/portal.css` |
| **4** | **Điều hướng & Clean URL Routing** | Browser History API (`pushState`, `replaceState`, `popstate`), React `lazy()` + `Suspense` (code-splitting theo khu vực Storefront / Content / Admin), PHP custom `Router` cho SSR & fallback | `frontend/src/shared/utils/routing.ts`, `frontend/src/App.tsx`, `backend/routes/web.php`, `backend/app/Core/Router.php` |
| **5** | **Danh mục, Tìm kiếm & Lọc sản phẩm** | Fetch API adapter (`service.ts`), custom hook `useRemoteList`, URLSearchParams đồng bộ bộ lọc (Khoảng giá, Thương hiệu, Danh mục, Còn hàng, Sắp xếp), SQL `LIKE ... ESCAPE '!'` với Prepared Statements (chống SQL Injection) | `frontend/src/storefront/StorePages.tsx`, `frontend/src/shared/state/useRemoteData.ts`, `backend/app/Modules/Product/` |
| **6** | **Phân trang (Pagination)** | `react-paginate` (`^8.3.0`), custom component `RemotePager`, đồng bộ query `?page=` trên URL, SQL `LIMIT / OFFSET` và `COUNT(*)` | `frontend/src/shared/components/RemotePager.tsx`, `backend/app/Support/Page.php` |
| **7** | **Giỏ hàng & Tiến trình mua hàng (Cart & Stepper)** | React Context + PHP Session (khách vãng lai) & MySQL `carts`/`cart_items` (tự merge khi đăng nhập), thanh tiến trình 3 bước (*Giỏ hàng → Thanh toán → Hoàn tất*), tính toán tiền tệ chính xác theo đơn vị nhỏ nhất (`Money::minor`) | `frontend/src/storefront/StorePages.tsx`, `backend/app/Modules/Cart/`, `backend/app/Support/Money.php` |
| **8** | **Thanh toán COD, Mua ngay & Chống đặt trùng (Checkout)** | **Idempotency Key** (`checkout_intents` + `SHA-256` payload hash), **Server-authoritative Quote** (`checkout-quote` + fingerprint kiểm tra biến động giá/tồn kho), MySQL Transaction (`BEGIN / COMMIT / ROLLBACK`) + Pessimistic Lock (`SELECT ... FOR UPDATE`) | `frontend/src/storefront/checkout/*`, `backend/app/Modules/Order/Services/OrderService.php` |
| **9** | **Mã giảm giá (Coupon) & Giảm giá riêng từng sản phẩm** | Bảng MySQL `coupons` (`basis_points` 1–10000, `max_discount`, `active`), API CRUD Coupon cho Admin, công cụ tính `%` giảm giá nhanh và modal giảm giá riêng trên `products.price` / `products.old_price`, tự động đồng bộ trang Khuyến mãi (`/products?sale=1`) | `frontend/src/admin/features/coupons/CouponAdmin.tsx`, `frontend/src/admin/AdminApp.tsx`, `backend/app/Modules/Order/` |
| **10** | **Xác thực, Phân quyền & Hồ sơ cá nhân (Auth & Account)** | PHP Session Cookie (`HttpOnly`, `SameSite=Lax`), `password_hash()` / `password_verify()` (bcrypt/argon2), phân quyền `GUEST / MEMBER / ADMIN`, tách riêng tab *Thông tin cá nhân* và *Bảo mật tài khoản* (có nút hiện/ẩn mật khẩu `Eye`/`EyeOff`), trang lỗi 403/401 riêng cho `/admin` | `frontend/src/storefront/account/*`, `backend/app/Modules/User/`, `backend/public/index.php` |
| **11** | **Upload Ảnh đại diện & Thư viện Media** | `FormData` multipart upload, PHP `ext-fileinfo` (kiểm tra MIME thật từ nội dung file), `ext-gd` (kiểm tra kích thước/tính hợp lệ ảnh JPG/PNG/WebP), giới hạn dung lượng 5MB và chống path traversal | `frontend/src/storefront/account/AvatarForm.tsx`, `backend/app/Support/Uploader.php` |
| **12** | **Tin công nghệ, Bình luận, Dịch vụ, Bảng giá, FAQ & Liên hệ** | `useRemoteList` / `useRemoteItem`, chuẩn hóa hiển thị chi phí thống nhất giữa Dịch vụ & Bảng giá (`price` + `priceLabel`), tìm kiếm dịch vụ an toàn tiếng Việt/ký tự đặc biệt, icon riêng theo từng dịch vụ (`lucide-react`) | `frontend/src/storefront/ContentPages.tsx`, `frontend/src/storefront/services/service-search.ts`, `backend/app/Modules/Site/` |
| **13** | **Trang quản trị Admin Portal (`/admin`)** | **TailAdmin Free** (tách riêng trong `admin/ui/tailadmin/`) kết hợp **shadcn/ui Zinc theme** (`portal.css`), Sidebar **Collapsible Accordion 2 cấp** (8 nhóm cấp cao), Dashboard biểu đồ + bộ lọc thời gian (*Hôm nay / 7 ngày / 30 ngày*), Cài đặt chia tab nghiệp vụ (*Thông tin cửa hàng / Giao hàng & Khuyến mãi / Cấu hình nâng cao*), Native `<dialog>` Modal có focus trap | `frontend/src/admin/AdminApp.tsx`, `frontend/src/admin/layout/AdminLayout.tsx`, `frontend/src/admin/ui/*`, `frontend/src/admin/features/*` |
| **14** | **Validation (Client & Server)** | Bộ kiểm tra tập trung trước khi gửi request (`validation.ts` — giới hạn ký tự, byte UTF-8, định dạng email/SĐT/tiền tệ/URL nội bộ) + xác thực độc lập phía PHP (`Input.php`, `PresentationFields.php`), trả lỗi theo từng trường (HTTP `422`) | `frontend/src/shared/api/validation.ts`, `frontend/src/shared/components/FormFields.tsx`, `backend/app/Support/Input.php` |
| **15** | **SEO & Server-Side Metadata** | Dynamic `<title>`, `meta description`, `keywords`, `Open Graph`, `canonical URL` (`/api/seo`), tự động sinh `/sitemap.xml`, `/sitemap/pages.xml`, `/sitemap/products/{page}.xml`, `/sitemap/news/{page}.xml`, `/robots.txt`, URL slug thân thiện `/products/{slug}` và trang HTML SSR dự phòng không cần JS | `frontend/src/shared/components/SeoMetadata.tsx`, `backend/app/Http/PublicController.php`, `backend/app/Modules/Site/Services/SeoService.php` |
| **16** | **Bảo mật cơ bản (Security)** | **CSRF Token** (`X-CSRF-Token` cho mọi thao tác ghi `POST`), **SQL Injection** (100% PDO Prepared Statements), **XSS** (`View::escape()` với `htmlspecialchars` + React auto-escaping), **Brute-force/Rate limit** (`auth_attempts`), **Clickjacking** (`X-Frame-Options: DENY`), không lưu token/mật khẩu trong `localStorage` | `backend/app/Core/Session.php`, `backend/app/Core/View.php`, `backend/app/Http/StoreController.php` |
| **17** | **Quản lý Migration & Seed CSDL** | Hệ thống `Migrator` tự viết bằng PHP kiểm tra checksum `SHA-256` trên bảng `schema_migrations`, migration forward-only (18 file `.sql`), seeder có MySQL advisory lock (`GET_LOCK`) tránh seed trùng | `backend/app/Core/Migrator.php`, `backend/console.php`, `backend/database/migrations/*` |
| **18** | **Kiểm thử tự động (Testing)** | `node:test` (34 unit test frontend), PHP CLI test (9 unit test core/domain), Playwright browser test kiểm tra responsive (320px/390px/768px/1280px), phân trang, portal 16 module, checkout idempotency | `frontend/tests/*.test.mjs`, `backend/tests/*` |

---

## Phần 2: Kiến trúc Mã nguồn, Design Patterns & Thiết kế CSDL

### 2.1. Cấu trúc mã nguồn (Feature-based Frontend + Modular Monolith Backend)

- **Frontend (`frontend/src/`)** được tách rõ thành 3 lớp độc lập thay vì cấu trúc phẳng:
  - `shared/`: Lớp dùng chung (`api/`, `state/`, `types/`, `utils/`, `components/`).
  - `storefront/`: Toàn bộ nghiệp vụ phía khách hàng (`StorePages.tsx`, `ContentPages.tsx`, `checkout/`, `account/`, `services/`).
  - `admin/`: Toàn bộ nghiệp vụ quản trị (`AdminApp.tsx`, `layout/`, `hooks/`, `features/{articles,carts,categories,coupons,members,presentation}`, `ui/`). Toàn bộ mã nguồn bên thứ ba của TailAdmin được cô lập trong `admin/ui/tailadmin/` kèm `LICENSE.md` và `REVISION` để dễ bảo trì hoặc thay đổi UI kit sau này.
- **Backend (`backend/`)** theo mô hình **PHP 8.3 Modular Monolith MVC**:
  - `app/Core/`: Hạ tầng lõi (`Database`, `Router`, `Response`, `Session`, `View`, `Migrator`, `Environment`).
  - `app/Http/`: Tầng điều phối HTTP (`StoreController`, `AdminController`, `PublicController`).
  - `app/Modules/`: Chia theo miền nghiệp vụ (`Product`, `Order`, `Cart`, `User`, `Editorial`, `Communication`, `Site`), mỗi module có `Services/` và `Repositories/` riêng.
  - `app/Support/`: Tiện ích dùng chung (`Input`, `Money`, `Page`, `Uploader`).

### 2.2. Các Design Patterns đã áp dụng

1. **MVC & Layered Architecture (Controller → Service → Repository):** Tách rõ xử lý HTTP, logic nghiệp vụ và truy vấn SQL.
2. **Repository Pattern:** Mọi câu lệnh PDO/SQL nằm trong `Repositories/`, Service không phụ thuộc trực tiếp vào câu query thô.
3. **Composition Root / Dependency Injection (`Application.php`):** Khởi tạo và tiêm các dependency tập trung tại một điểm duy nhất.
4. **Adapter Pattern:** `shared/api/service.ts` đóng vai trò Fetch adapter kèm memory cache và đồng bộ CSRF; `admin/ui/AdminControls.tsx` bọc component TailAdmin/AstraUI dưới một API thống nhất.
5. **Context / Provider Pattern:** Quản lý trạng thái toàn cục bằng `ShopProvider`, `PreferencesProvider`, `PortalContext`, `SidebarContext`.
6. **Idempotency Key Pattern:** Lưu `checkout_intents` để đảm bảo retry khi mạng chập chờn không bao giờ tạo 2 đơn hàng trùng lặp.
7. **State Machine Pattern (`OrderStatus`):** Kiểm soát chuyển trạng thái hợp lệ của đơn hàng (`pending → confirmed → shipping → completed`, hoặc hủy và hoàn tồn kho đúng 1 lần trước khi giao).

### 2.3. Thiết kế Cơ sở dữ liệu (MySQL 8)

CSDL được chuẩn hóa và quản lý qua 18 file SQL migration (`backend/database/migrations/`), chia thành 6 nhóm bảng chính:
- **Định danh & Bảo mật:** `users`, `auth_attempts`, `user_favorites`.
- **Danh mục & Sản phẩm:** `categories`, `products`, `product_images`.
- **Bán hàng & Khuyến mãi:** `carts`, `cart_items`, `orders`, `order_items`, `checkout_intents`, `coupons`.
- **Biên tập & Tương tác:** `articles`, `article_comments`, `faqs`.
- **Liên hệ & Chăm sóc khách hàng:** `contacts`, `newsletter_subscribers`, `services`.
- **Cấu hình Website & Hệ thống:** `pages`, `site_settings`, `site_media`, `schema_migrations`, `data_seeds`.

---

## Phần 3: Kịch bản Thuyết trình & Demo trực tiếp (20 phút — Không dùng Slide)

> **Lưu ý quy định môn học (Lab tuần 50):**
> - Thời lượng tối đa **20 phút**, trình bày trực tiếp trên ứng dụng web (không cần slide).
> - Phải demo **Desktop / Tablet / Mobile** và trên **2 trình duyệt web khác nhau** (ví dụ: **Google Chrome** và **Microsoft Edge / Firefox**).
> - **In và nộp quyển báo cáo trước khi demo**.
> - **Hạn nộp LMS (`Nộp Bài tập lớn (Lần 2)`):** hết ngày **Thứ 6 (11/12/2026)** — gồm báo cáo bản mềm, mã nguồn, và file export CSDL `.sql` (1 thành viên đại diện nộp).

### 3.1. Checklist chuẩn bị trước giờ vào demo (làm trước 15 phút)

1. **Khởi động hệ thống sẵn sàng:**
   - Chạy backend + frontend: `$env:PORT = 8444; ./scripts/run.ps1` (hoặc port `8443` nếu trống).
   - Kiểm tra nhanh `http://127.0.0.1:8000/api/health` trả về `{"database":true,"schemaReady":true}`.
2. **Mở sẵn 2 trình duyệt web:**
   - **Trình duyệt 1 (Google Chrome):** Mở `http://localhost:8444/` (đã đăng nhập sẵn 1 tài khoản **Member** hoặc sẵn sàng thao tác đăng nhập), mở sẵn DevTools (`F12` → Toggle Device Toolbar) ở 1 tab để chuyển nhanh Desktop / Tablet (768px) / Mobile (390px).
   - **Trình duyệt 2 (Microsoft Edge hoặc Firefox):**
     - Tab 1: Mở `http://localhost:8444/admin` (đã đăng nhập tài khoản **Admin**).
     - Tab 2 (Ẩn danh / Guest): Mở sẵn `http://localhost:8444/admin` để demo trang **401/403 Access Denied**.
     - Tab 3: Mở `http://127.0.0.1:8000/sitemap.xml` và `/robots.txt` để demo SEO.
3. **Mở sẵn VS Code** ở thư mục gốc `TechZone_Store` để trình bày nhanh cấu trúc thư mục (`frontend/src/`, `backend/app/`) và file migration SQL khi đến phần kiến trúc.

---

### 3.2. Kịch bản phân bổ 20 phút chi tiết

#### Mốc 1 (00:00 – 01:30 | 1.5 phút): Giới thiệu tổng quan dự án
- **Màn hình hiển thị:** Trang chủ TechZone trên **Google Chrome** (Desktop).
- **Nội dung trình bày:**
  - Chào giảng viên, giới thiệu tên nhóm và đề tài: **TechZone Store** — hệ thống thương mại điện tử bán linh kiện máy tính, dịch vụ kỹ thuật và cổng quản trị Admin Portal.
  - Nêu nhanh tech stack: Frontend **React 19 + TypeScript + Vite + Tailwind CSS v4**, Admin tích hợp **TailAdmin** kết hợp phong cách tối giản **shadcn/ui Zinc**; Backend **PHP 8.3 Modular Monolith MVC + MySQL 8**.
  - Giới thiệu bố cục demo: Demo Storefront & Responsive trên **Chrome**, sau đó demo Admin Portal & kiểm chứng đa trình duyệt trên **Edge/Firefox**, cuối cùng trình bày mã nguồn, Design Pattern, CSDL, SEO và bảo mật.

#### Mốc 2 (01:30 – 07:30 | 6 phút): Demo đầy đủ các Module Storefront (trên Chrome)
1. **Trang chủ, Giao diện & Tiện ích (1 phút):**
   - Chỉ bố cục 3 cột (Danh mục – Hero Banner – 2 Banner phụ), thanh điều hướng tinh gọn, danh mục trực quan, Deal khuyến mãi có đồng hồ đếm ngược, Sản phẩm nổi bật, Tin công nghệ.
   - Bấm nút **Dark / Light Theme** (`Sun`/`Moon`) và nút chuyển ngôn ngữ **VI / EN** ngay trên Header để chứng minh giao diện phản hồi tức thì và lưu tùy chọn qua Cookie (không dùng `localStorage`).
2. **Danh sách sản phẩm, Tìm kiếm, Lọc & Phân trang (1.5 phút):**
   - Vào `/products`: Demo tìm kiếm theo tên/từ khóa, lọc theo **Khoảng giá**, **Thương hiệu**, checkbox **Chỉ hiển thị còn hàng**, lọc theo **Danh mục**, sắp xếp theo giá.
   - Chỉ URL tự cập nhật query params (`?category=...&brand=...&page=2`) — bấm `F5` (reload) chứng minh bộ lọc và trang hiện tại được giữ nguyên từ SQL pagination.
   - Vào chi tiết 1 sản phẩm (`/products/{slug}`): Chỉ thông số kỹ thuật, giá gốc/giá giảm, tồn kho, nút yêu thích và nút **Thêm vào giỏ hàng** / **Mua ngay**.
3. **Luồng Giỏ hàng → Mã giảm giá → Thanh toán COD → Đặt hàng thành công (2 phút):**
   - Thêm sản phẩm vào giỏ → thấy thông báo Toast góc màn hình và số lượng trên icon Giỏ hàng cập nhật.
   - Vào `/cart`: Chỉ thanh tiến trình 3 bước (**1. Giỏ hàng → 2. Thanh toán → 3. Hoàn tất**), bảng giỏ hàng có cột Sản phẩm / Đơn giá / Số lượng / Thành tiền.
   - Nhập mã giảm giá `TECHZONE5` (hoặc mã vừa tạo) → bấm **Áp dụng** → chứng minh giảm giá và miễn phí vận chuyển được tính tự động.
   - Bấm **Tiến hành thanh toán** → nhập/kiểm tra thông tin nhận hàng → xác nhận đặt hàng → xem trang **Đặt hàng thành công** (hiển thị mã đơn, tổng thanh toán, COD, trạng thái Chờ xác nhận) → bấm **Xem chi tiết đơn hàng**.
4. **Tài khoản khách hàng, Dịch vụ, Bảng giá & Nội dung (1.5 phút):**
   - Mở Menu tài khoản góc trên phải → vào **Tài khoản của tôi** (`/account?tab=profile`):
     - Demo **Thông tin cá nhân** & upload/xóa **Ảnh đại diện**.
     - Chuyển sang tab **Bảo mật tài khoản** (`/account?tab=security`): chỉ form đổi mật khẩu tách biệt có nút hiện/ẩn mật khẩu.
   - Vào **Dịch vụ** (`/services`) và **Bảng giá** (`/pricing`): chỉ icon riêng cho từng dịch vụ, giá hiển thị nhất quán giữa 2 trang, tìm kiếm dịch vụ và nút **Đặt lịch**.
   - Lướt nhanh **Tin công nghệ** (`/news` + bình luận bài viết), **FAQ** (`/faq`), **Liên hệ** (`/contact` — gửi 1 lời nhắn thử để lát qua Admin thấy ngay).

#### Mốc 3 (07:30 – 09:30 | 2 phút): Demo Responsive (Desktop / Tablet / Mobile) & Trình duyệt thứ 2
- **Trên Chrome (DevTools Responsive):**
  - Chuyển sang **Tablet (`768px`)** trên trang Sản phẩm & Giỏ hàng → chỉ lưới sản phẩm tự co giãn, không tràn ngang.
  - Chuyển sang **Mobile (`390px`)** → bấm nút **Mở menu**, bấm nút **Bộ lọc** (mở drawer lọc trượt từ phải), kiểm tra trang Chi tiết sản phẩm & Giỏ hàng hiển thị gọn gàng.
- **Chuyển sang Trình duyệt 2 (Microsoft Edge / Firefox):**
  - Mở Storefront và trang Sản phẩm trên trình duyệt thứ 2 để chứng minh hiển thị đồng nhất, không lỗi CSS/JS trên cả 2 engine/trình duyệt.

#### Mốc 4 (09:30 – 14:00 | 4.5 phút): Demo Admin Portal (`/admin`) trên Trình duyệt thứ 2
1. **Phân quyền & Trang lỗi 401/403 (0.5 phút):**
   - Mở tab ẩn danh truy cập `/admin` → hiện trang **401/403 Access Denied** đồng bộ giao diện TechZone (có nút *Quay về trang chủ* và *Đăng nhập bằng tài khoản khác*), không lộ dữ liệu quản trị.
2. **Tổng quan Dashboard & Điều hướng Accordion + shadcn/ui (1 phút):**
   - Chuyển sang tab đã đăng nhập **Admin** (`/admin/dashboard`):
     - Giới thiệu **Sidebar Accordion 2 cấp** (gom 16+ chức năng thành 8 nhóm gọn gàng, thu gọn được), giao diện tối giản **shadcn/ui Zinc** (chuyển thử Dark/Light và VI/EN ngay trên header Admin).
     - Chỉ 4 thẻ thống kê, **biểu đồ đơn hàng** có bộ lọc **Hôm nay / 7 ngày / 30 ngày** và khung **Việc cần xử lý** (nhấn vào đơn chờ xác nhận hoặc liên hệ mới vừa gửi).
3. **Quản lý Sản phẩm & Giảm giá riêng cho từng sản phẩm (1 phút):**
   - Vào **Danh mục & Sản phẩm → Sản phẩm** (`/admin/products`):
     - Bấm icon **`%` (Giảm giá riêng)** trên 1 sản phẩm → chọn nhanh `-15%` → bấm **Lưu giảm giá** → chỉ badge `-15%` hiện ngay trên bảng và sản phẩm tự động xuất hiện ở trang Khuyến mãi bên Storefront.
4. **Quản lý Mã giảm giá / Coupon (0.75 phút):**
   - Vào **Bán hàng → Mã giảm giá & Chiết khấu** (`/admin/coupons`):
     - Bấm **Tạo mã giảm giá** (ví dụ `DEMO10`, chiết khấu `10%`, giảm tối đa `300.000₫`, kích hoạt ngay) → lưu và bật/tắt trạng thái ngay trên bảng.
5. **Quản lý Đơn hàng & Cài đặt hệ thống (1.25 phút):**
   - Vào **Bán hàng → Đơn hàng** (`/admin/orders`): Tìm đơn hàng vừa đặt ở Mốc 2 → bấm **Xác nhận đơn** (hoặc demo hủy đơn sẽ hoàn tồn kho đúng 1 lần).
   - Vào **Cài đặt** (`/admin/settings`): Chỉ 3 tab nghiệp vụ (**Thông tin cửa hàng**, **Giao hàng & Khuyến mãi**, **Cấu hình nâng cao**) giúp người không rành kỹ thuật chỉnh sửa dễ dàng mà không phải sửa bảng key-value thô.
   - Lướt nhanh **Giao diện Website → Trang chủ, logo & banner** (`/admin/presentation`) và **Khách hàng → Liên hệ** (thấy tin nhắn vừa gửi từ Storefront).

#### Mốc 5 (14:00 – 18:00 | 4 phút): Trình bày Kiến trúc Mã nguồn, Design Patterns, CSDL, SEO & Bảo mật
- **Mở VS Code (2 phút):**
  - Trình bày cây thư mục `frontend/src/` (`shared/`, `storefront/`, `admin/`, cách tách biệt `admin/ui/tailadmin/`).
  - Trình bày cây thư mục `backend/app/` (`Core/`, `Http/`, `Modules/`, `Support/`) và giải thích các **Design Patterns** chính (MVC, Repository, Adapter, Provider, Idempotency Key, State Machine).
- **Thiết kế CSDL (1 phút):**
  - Mở thư mục `backend/database/migrations/` (chỉ cơ chế migration forward-only + checksum `schema_migrations`) và nêu nhanh 6 nhóm bảng chính + quan hệ khóa ngoại (Products–Categories, Orders–OrderItems–Users, Coupons, CheckoutIntents).
- **SEO & Bảo mật cơ bản (1 phút):**
  - Mở nhanh `/robots.txt`, `/sitemap.xml` và View Page Source trên `/products/{slug}` để chỉ thẻ `<title>`, `meta description`, `canonical`, `og:title`.
  - Chốt 5 điểm bảo mật: CSRF token (`X-CSRF-Token`), PDO Prepared Statements chống SQL Injection, `View::escape()` chống XSS, `password_hash()` + Session Cookie `HttpOnly`, kiểm tra MIME/GD khi upload ảnh.

#### Mốc 6 (18:00 – 20:00 | 2 phút): Tổng kết & Q&A
- Nhắc lại ngắn gọn kết quả kiểm thử tự động (`npm test` 34/34 pass, `backend:test` 9/9 pass, `backend:lint` 92 file PHP OK) và mời giảng viên đặt câu hỏi.

---

### 3.3. Bộ Câu hỏi Q&A Thường gặp & Gợi ý Trả lời Ngắn gọn

1. **Hỏi: Vì sao không dùng `localStorage` để lưu giỏ hàng hoặc token đăng nhập?**
   - *Trả lời:* Lưu token/dữ liệu nhạy cảm trong `localStorage` dễ bị đánh cắp nếu xảy ra XSS. Dự án lưu phiên đăng nhập bằng **PHP Session Cookie (`HttpOnly`, `SameSite=Lax`)** và dữ liệu giỏ hàng/tài khoản được đồng bộ trực tiếp với MySQL qua API; ngay cả tùy chọn UI như ngôn ngữ/theme cũng dùng cookie nhẹ thay vì `localStorage`.
2. **Hỏi: Hệ thống chống SQL Injection và XSS như thế nào?**
   - *Trả lời:* Toàn bộ truy vấn MySQL dùng **PDO Prepared Statements** với placeholder `?` (kể cả tìm kiếm `LIKE ... ESCAPE '!'` và phân trang). Về XSS, phía PHP luôn escape qua `View::escape()` (`htmlspecialchars` với `ENT_QUOTES | ENT_SUBSTITUTE`), phía React tự động escape nội dung JSX và backend chặn thẻ HTML trong các trường cấu hình.
3. **Hỏi: CSRF được xử lý ra sao?**
   - *Trả lời:* Backend sinh `csrfToken` gắn với session hiện tại và trả về qua `/api/store`. Mọi request `POST` thay đổi dữ liệu đều bắt buộc gửi header `X-CSRF-Token` và được `Session::protect()` kiểm tra bằng `hash_equals()`.
4. **Hỏi: Nếu khách bấm nút "Đặt hàng" 2 lần liên tiếp hoặc mạng rớt giữa chừng thì có bị tạo 2 đơn không?**
   - *Trả lời:* Không. Frontend sinh `idempotencyKey` và backend ghi nhận vào bảng `checkout_intents` trong transaction kèm khóa `FOR UPDATE`. Nếu cùng key được gửi lại, hệ thống trả về đúng mã đơn đã tạo thay vì tạo đơn mới hoặc trừ tồn kho 2 lần.
5. **Hỏi: Nếu giá sản phẩm hoặc tồn kho thay đổi ngay lúc khách đang ở trang Thanh toán thì sao?**
   - *Trả lời:* Trước khi đặt hàng, frontend gọi `checkout-quote` nhận báo giá và `fingerprint` từ server. Khi gửi `checkout`, server tính lại giá trong transaction và so sánh với `expectedQuote` — nếu lệch giá hoặc hết hàng, server rollback và trả mã lỗi `409` để khách xác nhận lại giá mới.
6. **Hỏi: Nhóm áp dụng TailAdmin theo yêu cầu đề bài như thế nào?**
   - *Trả lời:* Các component gốc của TailAdmin Free (`Alert`, `Badge`, `Button`, `ComponentCard`, `SidebarContext`) cùng `LICENSE.md` và `REVISION` được giữ nguyên và cô lập trong `frontend/src/admin/ui/tailadmin/`. Phía trên đó, nhóm xây dựng lớp adapter `AdminControls.tsx`, bố cục Sidebar Accordion 2 cấp và tinh chỉnh bảng màu/icon tối giản theo phong cách **shadcn/ui Zinc** để dễ thao tác hơn.
7. **Hỏi: Tại sao lại tách `frontend/src/` thành `shared/`, `storefront/`, `admin/`?**
   - *Trả lời:* Để tách biệt rõ ràng hai miền nghiệp vụ khác nhau (khách hàng mua sắm vs nhân viên quản trị), tránh cấu trúc phẳng khó bảo trì khi dự án lớn lên, và cô lập thư viện UI bên thứ ba để không phụ thuộc cứng vào tên template.
8. **Hỏi: Nếu người dùng tắt JavaScript hoặc Googlebot vào trang sản phẩm thì có đọc được nội dung SEO không?**
   - *Trả lời:* Có. Backend PHP có `PublicController` và các view trong `frontend/resources/views/public/` render sẵn HTML, thẻ `<title>`, `meta description`, `canonical`, `Open Graph`, cùng `/sitemap.xml` và `/robots.txt`.
9. **Hỏi: Cơ chế phân quyền cho trang `/admin` hoạt động như thế nào?**
   - *Trả lời:* Không chỉ ẩn nút trên giao diện — mọi route `/admin`, `/api/admin` và mọi API `admin-*` đều gọi `$this->users->requireAdmin()` ở phía PHP. Khách chưa đăng nhập nhận HTTP `401`, tài khoản `MEMBER` nhận HTTP `403` kèm trang Access Denied.
10. **Hỏi: Khi upload ảnh đại diện hoặc ảnh sản phẩm, nhóm kiểm tra an toàn file bằng cách nào?**
    - *Trả lời:* `Uploader.php` kiểm tra dung lượng (tối đa 5MB), dùng `ext-fileinfo` kiểm tra MIME thực tế của file (chỉ nhận JPG/PNG/WebP, chặn SVG/PHP), dùng `ext-gd` xác nhận ảnh giải mã được và giới hạn độ phân giải, sau đó đặt tên file ngẫu nhiên để tránh ghi đè hoặc path traversal.
