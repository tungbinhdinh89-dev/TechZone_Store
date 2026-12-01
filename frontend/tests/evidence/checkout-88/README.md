# Evidence sửa lỗi tạo trùng đơn — #88

Kiểm tra ngày **01/12/2026**, Windows, Node 22.23.4, PHP 8.3.36, MySQL Docker local 8.4.13, Chrome 158.0.8127.38. `report.json/sourceCommit` là SHA mã được kiểm; commit sau chỉ bổ sung tài liệu/evidence. Mọi ghi dữ liệu trên `computer_store_test`, tự dọn fixture/trigger. Không apply migration lên DB production/NAS.

## Nguyên nhân và cách sửa

Trước đây `mutate()` đợi GET snapshot rồi mới trả ID đơn; GET 503 khiến Promise reject dù POST đã commit. Form hiện lại và cho đặt lần nữa. Nay checkout giữ `{id, refreshError}` riêng: POST thành công luôn chuyển tới màn hình thành công, có ID và cảnh báo tải dữ liệu. Nút **Thử tải lại dữ liệu** chỉ GET, không gửi checkout.

Mỗi ý định mua có `idempotencyKey` ngẫu nhiên. PHP chuẩn hóa và hash payload hợp lệ, lưu hash khóa/nội dung cùng user/order trong `checkout_intents`; unique `(user_id,key_hash)` và transaction bảo vệ cả đơn/items/kho/giỏ/profile/intent. Replay được xử lý trước kiểm kho/giỏ nên giỏ đã clear hoặc hàng vừa hết không làm mất đơn cũ. Cùng mã khác nội dung/mode trả 409. Token cùng chuỗi ở user khác thuộc namespace khác và không thể lấy đơn của user trước.

Checkout khóa và kiểm tra lại owner trước khi ghi FK/intent rồi mới khóa giỏ/sản phẩm. Đây là thứ tự khóa cần thiết: thử đồng thời đã phát hiện vòng chờ giữa FK shared lock và cập nhật profile; khóa owner trước loại vòng chờ đó. Các worker chạy PHP session riêng, không dựa vào việc PHP dev server hoặc session lock tuần tự hóa request.

Frontend lưu draft gồm key và đúng payload trong **sessionStorage**, riêng theo user, trước POST. Không dùng localStorage, không lưu password/cookie/CSRF. Lỗi mạng/503/kết quả không rõ giữ draft và chuyển sang màn hình kiểm tra, không cho gửi một ý định mới từ form. Reload dùng lại đúng payload/key; lỗi validation/stock/price được server từ chối và rollback thì cho sửa form. Conflict key/payload giữ màn hình kiểm tra để tránh tạo đơn khác. Storage không đọc/ghi được thì dừng trước gửi đơn mới. Draft có thông tin nhận hàng, tồn tại trong phiên tab và được bỏ khi chọn **Tiếp tục mua sắm — bắt đầu đơn mới**; không phải giỏ hàng lưu cục bộ.

Khi checkout giỏ, FE gửi `cartItems` chốt lựa chọn. Server chuẩn hóa thứ tự/id/quantity và so với giỏ bị khóa, từ chối nếu thay đổi. API tương thích client có key nhưng không gửi `cartItems`: hiểu là checkout giỏ hiện tại ở lần đầu; replay luôn trả giao dịch cũ của intent đó. Giá/phí vẫn do server tính, không tin giá gửi từ client.

## Đối chiếu AC

| AC | Expected / Actual | Evidence |
| --- | --- | --- |
| AC1 | POST commit + GET503 vẫn có ID/thành công; retry tải dữ liệu không thêm POST; khi backend phục hồi cảnh báo biến mất | `committed-refresh-503.png`, nhóm Chrome trong `report.json`, unit service |
| AC2 | 4 request cùng key/payload chạy đồng thời trả cùng ID, chỉ 1 đơn/kho trừ một lần; response POST mất rồi reload/retry giữ key và lấy đơn cũ | 2 nhóm concurrent DB workers (Buy Now và cart), `lost-response-recovery.png`, report |
| AC3 | Chuẩn hóa tên/điện thoại/số lượng tương đương replay được; đổi quantity/mode/cartItems với cùng key bị 409; user khác không xem được đơn; key mới mua lại được | Nhóm HTTP và new intent trong report |
| AC4 | A tồn 5, Mua ngay A2: sau replay vẫn tồn 3, 1 dòng order_items quantity2 và giỏ cũ A3 giữ nguyên. Cart checkout A2: tồn 3, clear giỏ một lần; replay khi giỏ rỗng vẫn đúng ID | Số liệu thực trong report, assertions trong runner |
| AC5 | Stock/price/cart sai và lỗi DB cố tình ở bước complete intent sau create/items/profile/clear đều rollback; token không bị chiếm sau lỗi, retry cùng key có thể thành công | Nhóm late failure trong report; `014_checkout_intents.sql` |

`report.json` gồm **7 nhóm**, không có pageerror. Ca browser đầu gửi form 2 lần trong cùng lượt sự kiện, xác nhận chỉ 1 POST. Các key không ghi ra artifact; runner chỉ so sánh bằng nhau trong bộ nhớ. Ảnh chỉ chứa account/địa chỉ/sản phẩm fixture, không dữ liệu người dùng thật.

## Lệnh và kết quả

- `npm run build`, `npm run typecheck`: pass.
- `npm test`: **28/28** pass, gồm unit giữ ID khi refresh503 và refresh không ghi đơn.
- `npm run backend:lint`: **91** PHP file pass; `backend:test`: **9** nhóm pass.
- `npm run backend:test-db`: **10** nhóm pass, migration mới và chạy lại migration không thay đổi.
- `npm run backend:test-http`: **8** nhóm pass (bao gồm chống oversell và hủy/hoàn kho đồng thời).
- `npm run backend:test-buy-now` với Chrome: **4** nhóm pass, giữ giỏ và checkout thường.
- `npm run backend:test-checkout`: **7** nhóm HTTP/concurrency/rollback/Chrome pass; xem SHA trong report.

Chạy lại: cấu hình `.env` riêng, `DB_TEST_DATABASE` hậu tố `_test`, apply migrations cho DB test bằng `backend:test-db`; build rồi chạy `backend:test-checkout`. Có thể đặt `PHP_BINARY`, `CHECKOUT_BROWSER_ROOT` tới thư mục tooling có Playwright/Chrome (như portal). Runner mở cổng PHP trống và dọn dữ liệu/trigger theo token sở hữu. Không chạy song song các runner ghi cùng fixture.

## Nâng cấp và giới hạn

Apply migration **014** trước khi chạy backend/frontend bản mới: `scripts/update.ps1` hoặc `scripts/update.sh`, hoặc `npm run backend:migrate`. Chọn DB qua `.env` đúng môi trường. Không sửa migration đã apply; `012_addmigration.sql` WIP của người dùng không được mang vào PR.

Client checkout giờ bắt buộc gửi key 32–80 ký tự chữ/số/`_`/`-`; FE dùng UUID ngẫu nhiên. Client cũ thiếu key nhận 422, cần tải lại bundle mới. Bản ghi intent có FK bảo vệ lịch sử, không tự xóa theo TTL; không xóa intent để cho retry mua lại, phải tạo key mới. Không thay token chỉ vì timeout. Session draft không bảo đảm khôi phục sau khi đóng tab/xóa browser storage; trước khi mua lại trong tình huống đó cần kiểm tra Đơn hàng của tôi. Server không suy đoán hai ý định mua mới có nội dung giống nhau là trùng.

Chưa triển khai production, không tự apply DB thật hoặc merge PR. #89 (giá cũ) và #90 (checkbox) không nằm trong phạm vi bản sửa này.
