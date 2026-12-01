# Evidence cập nhật báo giá checkout — #89

Kiểm tra **01/12/2026** trên Windows, Node22.23.4, PHP8.3.36, MySQL Docker local8.4.13, Chrome158.0.8127.38. `report.json/sourceCommit` ghi SHA mã triển khai được chạy; commit sau chỉ thêm tài liệu/evidence. Chỉ ghi `computer_store_test`; runner khôi phục cấu hình giao hàng và dọn account/product/coupon fixture. Không dùng hoặc sửa DB production/NAS.

## Hành vi và hợp đồng API

`POST /api/store/checkout-quote` yêu cầu đăng nhập và CSRF, nhận `{mode: "buy-now" | "cart", productId?, quantity?, coupon}`. Cart luôn lấy giỏ của session hiện tại; Buy Now chỉ đọc lựa chọn gửi lên. Backend khóa owner/giỏ/sản phẩm, đọc giá/config shipping/khuyến mãi và dùng chung hàm tính tiền với checkout; không reserve kho, ghi đơn, đổi profile hoặc chỉnh số lượng giỏ. Quote trả `items`, `subtotal/discount/shipping/total` dạng decimal string, config áp dụng và fingerprint.

Checkout gửi `expectedTotal`, `expectedQuote`, `expectedPricing` và key của #88. Các trường expected chỉ mô tả báo giá khách đã xem; không quyết định tiền phải thu. Server luôn tính lại từ DB trong transaction. So fingerprint phát hiện cả thay đổi thành phần dù tổng không đổi. Phân loại lỗi qua trường JSON `code`:

| Code | Ý nghĩa / hướng xử lý |
| --- | --- |
| `CHECKOUT_PRICE_CHANGED` | Tiền hàng thay đổi; lấy quote và xác nhận lại |
| `CHECKOUT_SHIPPING_CHANGED` | Phí giao hàng thay đổi; lấy quote và xác nhận lại |
| `CHECKOUT_PROMOTION_CHANGED` | Giảm giá thay đổi; lấy quote và xác nhận lại |
| `CHECKOUT_QUOTE_CHANGED` | Nhiều thành phần/config thay đổi, hoặc client cũ chỉ có tổng/fingerprint; lấy quote và xác nhận lại |
| `CHECKOUT_COUPON_INVALID` | Coupon hết hiệu lực/không hợp lệ; có nút bỏ mã rồi xem lại giá |
| `CHECKOUT_STOCK_CHANGED` | Không đủ kho; chặn submit, dẫn về nơi điều chỉnh số lượng |
| `CHECKOUT_PRODUCT_UNAVAILABLE` | Sản phẩm/danh mục ẩn/ngừng bán; dẫn về danh sách sản phẩm |
| `CHECKOUT_CART_CHANGED` / `CHECKOUT_CART_EMPTY` | Giỏ khác lựa chọn đã chốt/rỗng; xem lại giỏ và quote |
| `CHECKOUT_INTENT_CONFLICT` | Key đã dùng với payload khác; giữ cơ chế kiểm tra đơn của #88, không tạo key mới tự động |

Frontend tải quote khi mở checkout; không dựa vào snapshot cũ để quyết định `expectedTotal`. Sau rejection có code phù hợp, FE bỏ intent đã rollback, lấy quote mới và hiển thị bảng trước/hiện tại. Nút đặt hàng bị khóa trong lúc loading/lỗi/chưa xác nhận; cả submit handler cũng chặn, không chỉ disabled button. Bấm xác nhận quote chỉ mở bước đặt hàng, không gửi checkout tự động. Sau đó khách bấm đặt hàng với **key mới và quote mới**. Recipient/phone/address/note và selection được giữ, form không bị tháo khỏi DOM trong lúc gửi POST thông thường.

Kết quả POST chưa rõ do network/503 vẫn giữ **nguyên key/payload** của #88, không đi qua nhánh đổi giá. Replay đơn đã commit được xử lý trước tính quote và không bị giá hiện tại làm mất đơn. Giữ hash contract cũ khi request không có expectedQuote/expectedPricing; draft #88 chưa lưu breakdown chỉ có tổng cũ thì hiển thị tổng đó và dấu `—` cho phần không biết, không dựng giá cũ giả.

## Đối chiếu AC

| AC | Expected / Actual | Evidence |
| --- | --- | --- |
| AC1 | Mua ngay 100.000→110.000: UI nhận quote mới tại chỗ, subtotal110.000 + shipping30.000 = total140.000; document không reload | `price-before.png`, `price-after-review.png`, report nhóm Chrome Buy Now |
| AC2 | Lần đầu POST expected130000 trả409; form.requestSubmit khi chưa xác nhận không phát thêm POST/order. Sau xác nhận, key mới POST expected140000 trả200; chỉ1 đơn/kho5→4 | `report.json/checkoutResponses`, nhóm Chrome, assertions trong runner |
| AC3 | Name/phone/address/note còn nguyên; Mua ngay giữ cart A3, chọn A1; checkout giỏ clear đúng sau đơn thành công | Nhóm Chrome Buy Now/cart, ảnh sau quote |
| AC4 | Giá tăng/giảm có cents, shipping decimal, promo rate/expired coupon, stock0/product hidden trả code rõ; quote503 khóa submit, có retry; bỏ coupon không mất form | Nhóm HTTP/Chrome trong report, `quote-refresh-failed.png` |
| AC5 | Cả Buy Now và cart dùng cùng calculator PHP/Money; decimal string được gửi nguyên, tiền trong đơn đúng quote; replay sau đổi giá tiếp vẫn trả đơn cũ | Nhóm HTTP decimal/replay và Chrome cart; regression #88 |

## Kết quả và chạy lại

- `npm run build`, `npm run typecheck`: pass.
- `npm test`: **29/29** pass, gồm quote decimal string/code và không refresh snapshot ngoài ý định.
- `npm run backend:lint`: **91** file; `backend:test`: **9** nhóm pass.
- `npm run backend:test-requote`: **10** nhóm HTTP/decimal/Chrome pass, không pageerror. Mã response, expectedTotal và kết quả theo SHA trong `report.json`; key được che.
- Regression `backend:test-checkout`: **7** nhóm pass (concurrency, rollback, POST200+GET503, mất POST response/reload); `backend:test-http`: **8** nhóm pass (gồm chống oversell/hủy đồng thời). Không đưa các artifact #88 được sinh lại vào thay đổi #89.

Chuẩn bị DB test `_test` với migrations hiện hành (cần014 của #88), PHP và tooling Playwright/Chrome như #88; đặt `PHP_BINARY`/`CHECKOUT_BROWSER_ROOT` nếu cần. Build rồi chạy `npm run backend:test-requote`. Runner tự mở PHP ở cổng trống, tạo fixture, mô phỏng lỗi quote503 qua browser route và khôi phục/dọn dữ liệu trong finally. Không chạy các runner ghi cấu hình shipping đồng thời trên cùng test DB.

Không migration mới trong #89. Build/backend/frontend cần triển khai đồng bộ để dùng code lỗi và API quote mới. Giá vẫn có thể đổi lần nữa sau khi khách xác nhận: server tiếp tục từ chối và yêu cầu quote/xác nhận mới; không cam kết giữ giá. Tiền giữ decimal ở backend và payload; UI định dạng VND như project hiện tại. Checkbox đồng bộ focus của #90 không được tuyên bố đã xử lý ở ticket này. PR chờ người dùng review/approve, chưa merge hoặc triển khai production.
