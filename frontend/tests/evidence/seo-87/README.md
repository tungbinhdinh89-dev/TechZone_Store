# Evidence SEO public — #87

Căn cứ assignment trang 1, mục 3: “Tìm hiểu về SEO và ứng dụng vào sản phẩm.” Các tiêu chí bên dưới cụ thể hóa ticket, không phải trích thêm yêu cầu từ assignment.

Kiểm tra ngày **01/12/2026**. SHA mã triển khai được ghi tại `report.json/sourceCommit`; commit tiếp theo chỉ lưu evidence và tài liệu. Môi trường Windows, Node 22.23.4, PHP 8.3.36, MySQL local 8.4.13, Chrome 158.0.8127.38. Mọi fixture ghi vào `computer_store_test`, dọn theo token sở hữu. Không ghi dữ liệu production, không tạo migration. Token/host chạy thử đã thay thế trong artifact; `shop.example.test` là origin thử nghiệm, không phải domain triển khai.

## Ma trận URL và chính sách index

| Trang | URL đại diện | Chính sách và HTML server |
| --- | --- | --- |
| Trang chủ | `/` | Index; CMS hero, logo, quảng bá GPU/màn hình và sản phẩm nổi bật |
| Sản phẩm | `/products` | Index; danh sách public từ SQL, link sản phẩm slug |
| Danh mục | `/products?category=...` | Index; chỉ danh mục active; sai/ẩn trả 404 |
| Phân trang | `/products?page=2` | Index; canonical riêng, title/description có số trang; trang 1 chuẩn hóa bỏ page |
| Chi tiết sản phẩm | `/products/{slug}` | Index; tên/giá/thông số/tồn kho; `/product/{id}` HTTP 301 sang slug |
| Giới thiệu | `/about` | Index; nội dung CMS published |
| Dịch vụ / bảng giá | `/services`, `/pricing` | Index; nội dung và giá dịch vụ published |
| Tin tức / bài viết | `/news`, `/news/{id}` | Index; giữ seoTitle/metaDescription/keywords đã có, fallback nội dung |
| FAQ | `/faq` | Index; câu hỏi và trả lời published trong HTML |
| Liên hệ | `/contact` | Index; điện thoại/email/địa chỉ/giờ làm CMS |
| Chính sách | `/policies` | Index; giao hàng, phí cấu hình, COD, bảo hành, hủy đơn và quyền riêng tư |
| Tìm kiếm/bộ lọc | `q`, `brand`, `sort`, `stock`, `sale`, `minPrice`, `maxPrice`, `section` | Noindex,follow; canonical tự tham chiếu các tham số được chấp nhận; không đưa sitemap |
| Tài khoản/mua hàng | `/login`, `/register`, `/cart`, `/checkout`, `/account`, `/favorites`, `/order/{id}` | Noindex,follow; HTML chung, không truy vấn/lộ tài khoản hoặc đơn hàng; API vẫn kiểm quyền |
| Không tồn tại / ẩn | URL sai, category/product hidden, article pending/future | HTTP 404, noindex, không canonical; không còn trong sitemap |
| Query sai kiểu | `/products?q[]=invalid` | HTTP 422, noindex, không canonical |

Tham số không hỗ trợ không được đưa canonical. Trang danh sách chỉ đưa URL cơ sở và danh mục vào sitemap; URL phân trang được phát hiện qua liên kết prev/next. Không tự tạo `lastmod` giả.

## Đối chiếu tiêu chí và bằng chứng

| AC | Expected / Actual | Evidence |
| --- | --- | --- |
| AC1 | 12 trang đại diện có title/description riêng, canonical từ APP_URL, một h1 và nội dung PHP trước JavaScript. Chrome tắt JS đọc được tất cả template public. | `report.json/matrix`, `home.html`, `product.html`, `article.html`, `product-no-js.png` và các HTML cùng thư mục |
| AC2 | href public mở trực tiếp được; React chuyển trang giữ document, cập nhật metadata; reload/Back và hash cũ hoạt động. Search giữ query và noindex; Vite origin cũng trả PHP HTML/status rồi mount React/HMR. | `report.json/checks`, `service-spa.png`, `backend/tests/seo-http.mjs` |
| AC3 | XML được parse bằng DOMDocument; index/chunks đúng namespace, URL public không fragment/private. Canonical không đổi khi Host giả. Robots cho phép JS/CSS, ảnh public, API phục vụ render; JSON có X-Robots-Tag noindex. | `sitemap.xml`, `sitemap-*.xml`, `robots.txt`, `host-header.html` |
| AC4 | Category/product hidden, article draft/lịch tương lai bị loại sitemap và trả 404. HTML public dù có cookie member vẫn không chứa tên riêng. | `hidden-*.html`, `draft.html`, `future.html`, `private-authenticated.html`, `report.json` |
| AC5 | Build/typecheck/frontend unit và kiểm tra PHP tập trung qua; không dựa Lighthouse để suy ra được index. | Các lệnh bên dưới; `report.json`, `nu-html.json` |

Runner cũng kiểm tra link Mua ngay với giỏ cũ: query giữ đúng sản phẩm/số lượng sau reload và tab mới; giỏ cũ không bị gộp. `/account?tab=profile` giữ tab khi truy cập trực tiếp. Form GET và link phân trang PHP không được chứa đường dẫn filesystem/template.

## Chạy lại

1. Cấu hình `backend/.env` riêng, DB thử nghiệm hậu tố `_test`; `APP_URL` là origin công khai tin cậy (không có path/query). Build frontend trước.
2. Chuẩn bị PHP 8.3 và Playwright/Chrome như hướng dẫn portal trong `backend/README.md`. Có thể đặt `PHP_BINARY`, `SEO_BROWSER_ROOT` (thư mục chứa package Playwright), `DB_TEST_DATABASE`.
3. Chạy `npm run backend:test-seo`: runner tự mở PHP/Vite cổng trống, tạo/dọn fixture và xuất HTML/XML/report/ảnh.
4. Chạy Nu HTML Checker: `java -jar <vnu.jar> --format json --stdout frontend/tests/evidence/seo-87/*.html`. `nu-html.json` lưu thông điệp gốc với đường dẫn file được rút về tên artifact; không chỉnh sửa HTML để giấu lỗi.

Các kiểm tra đã chạy: `npm run build`, `npm run typecheck`, `npm test` (**27**), `npm run backend:lint` (**90** file), `npm run backend:test` (**9** nhóm), `backend:test-seo` (**34** HTML cases + XML/no-JS/SPA/Vite/private bookmarks). Regression: `backend:test-http` (**8** nhóm), `backend:test-buy-now` (**4** nhóm), `backend:test-presentation` (**6** nhóm), `backend:test-articles` (**5** nhóm). Các bộ regression dùng cùng thay đổi điều hướng, trước bước sửa riêng link template và robots; bộ SEO cuối bao phủ hai bước sửa này.

## Giới hạn

Nu HTML Checker 26.11.28 trên 34 artifact: **0 lỗi, 12 thông báo info** về dấu `/` ở `<br />` do `nl2br` tạo ra; chi tiết nguyên thông điệp trong `nu-html.json`.

Đây là evidence crawl/HTML/status và hành vi trình duyệt local, chưa phải Google index/thứ hạng. Không tạo domain, Search Console hay triển khai production. Nu chỉ kiểm HTML artifact trong ticket này; không thay nghiệm thu W3C toàn site. **48 lỗi CSS của #85 vẫn thuộc ticket đó**, không tuyên bố đã giải quyết ở #87.

Tham khảo thiết kế từ tài liệu chính thức Google: [JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), [robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/robots_txt). Robots là hướng dẫn crawl, không thay kiểm quyền; noindex chỉ có thể được đọc khi URL không bị chặn crawl.
