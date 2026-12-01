# Kiểm tra W3C cho ticket #85

## Kết luận thực tế

**Chưa đủ căn cứ đóng #85 hoặc tuyên bố HTML/CSS toàn site đạt W3C.** HTML đã được sửa và Nu trả **0 lỗi** trên bộ artifact sau sửa. CSS build Tailwind vẫn có **48 lỗi do validator báo**, không được lọc, đổi thành warning hoặc miễn trừ tự động. Cần người dùng quyết định cách xử lý trước khi nghiệm thu/merge phần việc này.

Căn cứ assignment do người dùng cung cấp: trang 1, mục 3, “Tất cả mã HTML5/CSS3 phải được kiểm tra và sửa lỗi theo chuẩn W3C.”

## Công cụ, dữ liệu và khả năng tái hiện

- Nu Html Checker chính thức: **26.11.28 (a0cdb41)**; SHA-256 jar: `b9f00d0500e39e7550c527aa650f4486635d1e4f511b41a04c06b03b82e49dc4`.
- Java 21.0.12; Node 22.23.4; PHP 8.3.36; Chrome 158.0.8127.38; Windows. MySQL local, DB riêng `_test`; không dùng NAS/application DB để ghi test. Fixture sinh ngẫu nhiên và dọn sau mỗi lần chạy.
- [Hướng dẫn Nu](https://validator.github.io/validator/docs/vnu.1.html), [nguồn/release chính thức](https://github.com/validator/validator). Kiểm tra thực hiện local, không gửi HTML phiên đăng nhập đến dịch vụ ngoài.
- Không có `--filterpattern`, `--filterfile`, `--errors-only` hay `--exit-zero-always`. HTML và CSS dùng cấu hình mặc định của Nu, có lưu đầy đủ cảnh báo. Không gán nhãn “CSS3 pass” cho chế độ CSS của Nu.
- `before/report.json` ghi commit trước sửa; `after/report.json` ghi checkpoint mã sửa được kiểm tra. Các commit tiếp theo bổ sung evidence/runner và trường hợp biên; xem lịch sử PR để xác định SHA bàn giao. Artifact không tự chứa SHA của chính commit đang lưu nó.
- HTML PHP lấy trực tiếp qua HTTP. React DOM lấy bằng Chrome sau network idle. Chỉ HTML shell Vite được phục vụ qua interceptor ở đường dẫn `/__w3c`; API, session, truy vấn và tài nguyên build là PHP thật. Đây là harness local để kiểm tra React/PHP cùng origin, không phải evidence SEO SSR.
- Token fixture, mật khẩu và host local được làm sạch trong HTML/log; tên/email hiện trong ảnh là dữ liệu kiểm tra. Không lưu cookie hoặc CSRF header. File JSON lỗi bài viết 404 được lưu riêng với content-type JSON, không đưa nhầm vào HTML validator.

Chuẩn bị ngoài dependencies ứng dụng: Java 17+, PHP 8.3, Playwright/Chrome và jar Nu đúng checksum; copy `.env` riêng theo hướng dẫn backend. Chạy `npm run build`. Đặt `VNU_JAR` là đường dẫn tuyệt đối tới jar, `W3C_TOOLING_ROOT` tới thư mục cài Playwright, `PHP_BINARY` nếu cần; sau đó chạy:

```text
npm run backend:test-w3c
```

Mặc định ghi lại `after/` và trả exit code 1 nếu HTML/CSS có lỗi hoặc có JavaScript exception. Chỉ được xóa/thay thư mục phase bên trong `frontend/tests/evidence/w3c-85` sau khi kiểm đường dẫn. `W3C_PHASE=before` dành cho chạy trên checkout baseline. `W3C_EXTRA_ONLY=1` giữ bộ input hiện có, bổ sung form inbox/password-reset/order detail và validate lại toàn bộ. Có thể chạy hai chế độ liên tiếp; ma trận dùng tên case duy nhất.

Có thể kiểm chứng offline không cần DB bằng cùng jar:

```text
java -jar <VNU_JAR> --format json --stdout --skip-non-html frontend/tests/evidence/w3c-85/after/html
java -jar <VNU_JAR> --format json --stdout --css frontend/tests/evidence/w3c-85/after/css
```

## Kết quả và coverage

| Bộ evidence | Input | Kết quả HTML | Kết quả CSS |
| --- | --- | --- | --- |
| Trước sửa | 74 case: 73 HTML + 1 JSON; 3 stylesheet | 38 lỗi, 91 cảnh báo; exit 1 | 48 lỗi; exit 1 |
| Sau sửa | 83 case duy nhất: 82 HTML + 1 JSON; 3 stylesheet | 0 lỗi, 44 cảnh báo; exit 0 | 48 lỗi; exit 1 |

Số sau sửa là kết quả checkpoint đã lưu; nếu mở rộng input, xem số cập nhật ở `after/report.json`. Ma trận chi tiết có route, role, state, kind, artifact và số lỗi/cảnh báo từng HTML trong [report sau sửa](after/report.json). Báo cáo thô: [HTML trước](before/html-results.json), [HTML sau](after/html-results.json), [CSS trước](before/css-results.json), [CSS sau](after/css-results.json). Các HTML/CSS đầu vào nằm trong thư mục phase tương ứng; không chỉ lưu ảnh hoặc tổng số.

| Nhóm | Phạm vi kiểm tra |
| --- | --- |
| PHP | Catalog có/trống, chi tiết/404, bài viết/404 JSON, admin shell/401; CSS catalog độc lập |
| Guest | Trang chủ, sản phẩm/phân trang/trống/mất, giỏ trống, checkout cần login/URL sai, account/favorites, giới thiệu, dịch vụ/tìm kiếm trống, bảng giá, bài viết/chi tiết, FAQ, liên hệ, chính sách, trang không tồn tại, popup login/register, admin bị chặn, API 503 |
| Member | Hồ sơ/avatar/mật khẩu, đơn trống/có/chi tiết, yêu thích trống/có, giỏ có hàng, checkout giỏ/Mua ngay, form bình luận, admin bị chặn |
| CMS | Đủ 16 menu: dashboard, products, categories, orders, carts, users, articles, comments, contacts, faqs, presentation, company, services, pricing, media, settings; tài khoản admin |
| Trạng thái CMS | Form tạo sản phẩm/danh mục/bài viết/FAQ/company/services/pricing/media/settings; sửa member/comment/contact; reset mật khẩu; chi tiết giỏ/giao hàng; danh sách trống/trang 2; form lỗi validation; drawer mobile 360px |

Đây là kiểm theo template/trạng thái, không phải crawl từng bản ghi trong DB. Các bản ghi/trang phân trang dùng cùng template được đại diện bằng bản ghi fixture và trang 2; không tuyên bố đã kiểm mọi nội dung do người dùng có thể nhập trong tương lai. Cần chạy lại khi thêm template, field hoặc UI library thay đổi.

## Thay đổi mã

- ProductImage dùng phần tử phrasing `span`, phù hợp wrapper `span` của Button thư viện; ảnh tùy chọn không render `src` rỗng. News card chỉ render ảnh khi có đường dẫn.
- Loading placeholder dùng `div role=status`, tránh main dư được React giữ lại trong DOM khi Suspense chuyển trạng thái.
- Dùng heading HTML thực, Title chọn cấp phù hợp storefront/portal; CSS selector giữ kiểu chữ cũ. Sửa heading dashboard/CMS/password; Alert dùng paragraph thay heading cấp 4 không phù hợp ngữ cảnh.
- Adapter checkbox dùng input/label/span hợp lệ; badge dùng span và nút gỡ có SVG trực tiếp, không giữ div bên trong label/button. Không sửa node_modules. Đây là sửa markup; logic tái xác nhận điều khoản vẫn thuộc #90.
- Trang lỗi PHP 503 trả document HTML đầy đủ, giữ nguyên JSON API và thông báo không lộ dữ liệu kết nối.

## Cảnh báo HTML còn lại

Nu vẫn trả **44 warning**, gồm: 15 section thiếu heading; 10 article thiếu heading; 11 khuyến nghị vị trí h1; 8 document có heading nhưng không có h1 cấp 1. Các container nhóm nội dung/order card, màn hình rỗng/đăng nhập và các biến thể heading được liệt kê theo file/line trong log. Đây là cảnh báo cấu trúc/ngữ nghĩa, **chưa được coi là đã sửa hết**. Nu HTML exit 0 chỉ thể hiện không có error trong input đã kiểm, không thay kiểm accessibility/SEO đầy đủ. Không ẩn warning trong output.

## 48 lỗi CSS và giới hạn nghiệm thu

Ba stylesheet gồm build `index-*.css`, `catalog.css`, stylesheet Google Fonts thực sự được browser tải (tên theo hash). Cả 48 lỗi nằm trong CSS build; hai stylesheet còn lại không có error trong lần kiểm. CSS inline được Nu kiểm trong HTML input.

| Số lỗi | Thông báo/nguồn | Đối chiếu và xử lý |
| --- | --- | --- |
| 46 | Unrecognized at-rule `@property`, Tailwind sinh | Có trong [CSS Properties and Values API Level 1](https://www.w3.org/TR/css-properties-values-api-1/#at-property-rule), là đặc tả Working Draft; Chrome parse đủ 46 CSSPropertyRule. Validator vẫn trả error, không tính thành pass. |
| 1 | `transition-property` không chấp nhận `--tw-gradient-from` | [CSS Transitions](https://www.w3.org/TR/css-transitions-1/#transition-property-property) định nghĩa danh sách property; kiểm `CSS.supports` trên Chrome trả true cho custom property. Chỉ là đối chiếu hỗ trợ, không tự miễn trừ lỗi validator. |
| 1 | `margin-trim` trong feature query Tailwind | Có trong [CSS Box Level 4 Editor’s Draft](https://drafts.csswg.org/css-box-4/#margin-trim), không phải cam kết CSS3. Chrome kiểm `CSS.supports` trả false; query là phép dò hỗ trợ của thư viện, không phải declaration margin trực tiếp trên layout. Validator vẫn báo lỗi. |

[Kết quả CSSOM Chrome](after/css-browser-support.json) chỉ bổ sung giải thích; **không thay thế validator W3C/Nu**. Không xóa `@property`, xóa feature query hoặc đổi tool để làm đẹp số liệu: những thay đổi ấy có thể đổi fallback/animation của Tailwind, cần phạm vi và xác nhận riêng.

AC2 về không còn lỗi HTML/CSS **chưa đạt**. Người dùng cần chọn giữ stack hiện tại và ghi ngoại lệ/tiếp tục ticket CSS, hoặc yêu cầu một thay đổi build/CSS lớn hơn để nhắm profile được giảng viên chấp nhận. Không tự quyết định thay người dùng; #85 tiếp tục mở.

## Kiểm tra hồi quy

Build, typecheck, 24 test frontend, PHP lint 86 file/unit 9 nhóm, HTTP portal/503 và Buy Now API/Chrome đều pass trong lượt triển khai. Buy Now giữ giỏ, đúng số lượng, COD thành công với checkbox mới. Capture không có pageerror; kiểm drawer và checkout ở 360px không overflow trang; Space chọn/bỏ chọn checkbox và nút submit bị khóa khi chưa chọn. [Ảnh drawer](after/admin-mobile.png), [ảnh checkout](after/checkout-mobile.png) là kiểm smoke bổ sung, không phải kết quả validator. Bộ input cuối bổ sung ảnh sản phẩm trống và HTML 503 do lỗi kết nối DB thật.

Chưa tuyên bố audit W3C này là kiểm accessibility/SEO toàn site, tương thích mọi browser, hay nghiệm thu toàn bộ assignment. Không thay đổi database schema/migration, nội dung CMS còn thiếu hoặc logic retry checkout của #86–90.
