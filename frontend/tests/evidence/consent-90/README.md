# Evidence đồng bộ điều khoản checkout — #90

Kiểm tra **01/12/2026**, Windows, Node22.23.4, PHP8.3.36, MySQL Docker local8.4.13, Chrome158.0.8127.38. `report.json/sourceCommit` ghi SHA mã được kiểm; commit sau chỉ lưu tài liệu/evidence. Chỉ dùng DB `computer_store_test`, account/sản phẩm/coupon fixture; tự dọn trong finally, không ghi DB thật.

## Cách sửa và quy tắc đồng ý

Checkbox native trong wrapper hiện có nhận `checked` từ React. State chỉ lưu định danh quote/ngữ cảnh mà người dùng đã đồng ý; `checked`, `onChange`, nút và submit handler dùng cùng điều kiện. Không dùng defaultChecked hoặc lưu consent vào browser storage.

- Snapshot refresh/focus, kể cả GET503: giữ quote đang hiển thị và đồng ý tương ứng, checkbox vẫn có dấu chọn và nút khớp. Không mất name/phone/address/note. Nếu server đã đổi giá, checkout vẫn kiểm lại và đi qua flow #89.
- Quote loading/error/chưa xác nhận: không cho đặt; quote mới hoặc xác nhận lại giá yêu cầu tích điều khoản lại. Không tự khôi phục dấu chọn cũ, kể cả retry trả về cùng giá.
- Đổi quantity/product/coupon/cart mode: giữ form cùng user nhưng reset consent và yêu cầu quote/xác nhận tương ứng. Hook chỉ đánh dấu quote ready khi response thuộc đúng tham số hiện tại; không dùng quote cũ trong khoảng render trước effect tải dữ liệu mới.
- Đổi user hoặc rời checkout rồi mount lại: reset consent; user mới không nhận thông tin người nhận đang nhập của user trước. Reload không lấy consent cũ từ storage.
- Submit handler chặn khi chưa đồng ý, busy hoặc quote chưa hợp lệ; disabled button không phải lớp bảo vệ duy nhất. Guard working của #88 vẫn chặn hai submit cùng lượt sự kiện.
- Màn hình khôi phục #88 tiếp tục replay **ý định đã được xác nhận trước đó**, nguyên key/payload, để nhận kết quả POST chưa rõ. Không biến retry này thành ý định mua mới hoặc tự áp quote mới.

## Đối chiếu tiêu chí

| AC | Expected / Actual | Evidence |
| --- | --- | --- |
| AC1 | Checkbox chưa chọn: Enter và form.requestSubmit không phát checkout; chọn + quote hợp lệ mới đặt được | `report.json/states`, 2 nhóm Buy Now/cart |
| AC2 | Tab khác→quay lại + focus refresh200/503: checked=true, submitEnabled=true với quote hiện tại; request count không đổi; form giữ nguyên | `before-focus.png`, `after-focus.png`, trạng thái focus trong report |
| AC3 | Space bỏ chọn→Enter/requestSubmit không bypass; lúc busy checkbox disabled, nút disabled, hai submit cùng lượt chỉ1 POST/1 order | Trạng thái unchecked/busy và nhóm double-submit trong report |
| AC4 | Loading/quote503/retry/price confirmation không giữ consent ẩn. Đổi quantity/product/coupon/cart mode và user reset đồng ý; form chỉ reset khi đổi user/remount | Các trạng thái quote/selection/user; `new-quote-consent.png` là sau khi đã xác nhận và tích lại |
| AC5 | Cả Buy Now/cart: click label, Space toggle, Tab tới link điều khoản hoạt động; checkout hợp lệ giữ semantics giỏ của #88 | 4 nhóm đầu và regression #88/#89 |

`report.json` có **7 nhóm / 29 trạng thái** checked/submitEnabled/checkoutRequests, không pageerror. Request count là số POST checkout cộng dồn: hai đơn hợp lệ trong ca double-submit và một POST409 khi mô phỏng đổi giá; request quote/snapshot không tính là đặt hàng. Các trạng thái bỏ chọn/đợi quote không phát thêm checkout.

Kiểm tra focus mở một tab Chrome thật và đưa checkout về trước; sau đó dispatch focus để kích hoạt refresh một cách xác định trong headless. Runner đổi tên profile fixture rồi đợi header nhận tên mới để chứng minh snapshot đã được áp dụng, đồng thời assert form không mất dữ liệu. Đây là kiểm tra browser local, không tuyên bố đã quay video thao tác Alt+Tab trên mọi hệ điều hành.

## Kiểm tra và chạy lại

- `npm run build`, `npm run typecheck`: pass.
- `npm test`: **29/29** pass.
- `npm run backend:test-consent`: **7 nhóm / 29 trạng thái** pass.
- Regression `backend:test-requote`: **10 nhóm** pass, helper được cập nhật để tích lại điều khoản sau xác nhận quote.
- Regression `backend:test-checkout`: **7 nhóm** pass, gồm concurrency/rollback/POST200+GET503/mất POST response và reload.

Chuẩn bị PHP, DB `_test` với migrations hiện hành và Playwright/Chrome như #88/#89. Có thể đặt `PHP_BINARY`, `CHECKOUT_BROWSER_ROOT` tới thư mục tooling Playwright. Build rồi chạy `npm run backend:test-consent`; runner tự mở PHP cổng trống và dọn fixture. Không có dependency runtime, migration hoặc backend nghiệp vụ mới. Các artifact #88/#89 sinh lại khi regression không được đưa vào PR này.

Phạm vi là trạng thái đồng ý tại UI và kiểm soát submit, không thêm cơ chế lưu bằng chứng pháp lý/consent trong DB hay đổi hợp đồng checkout. Chưa triển khai production hoặc merge PR. WIP báo cáo/migration của người dùng giữ nguyên trong checkout gốc.
