# Wise Thinker Admin UI - Hướng Dẫn Sử Dụng

Tài liệu này dành cho operator và admin nội bộ sử dụng Wise Thinker Admin UI hằng ngày.

## 1. Admin UI dùng để làm gì?

Wise Thinker Admin UI là control plane nội bộ để:

- theo dõi sức khỏe vận hành của hệ thống
- tra cứu user, workspace, request, run, và error cluster
- điều tra sự cố từ request sang run rồi sang error cluster
- quản lý runtime catalog gồm provider, model, và release
- xem lại các thao tác quản trị trong audit log

## 2. Trước khi bắt đầu

- Bạn cần đăng nhập bằng tài khoản nội bộ có quyền phù hợp.
- Thanh điều hướng nằm bên trái; click vào từng mục để mở màn hình tương ứng.
- Mọi timestamp trong admin UI được hiển thị theo `UTC`.
- Phần lớn màn hình là tra cứu dữ liệu. Các thao tác ghi dữ liệu hiện có gồm:
  - cập nhật trạng thái error cluster
  - cập nhật trạng thái alert trong System
  - manual provider sync
  - chỉnh model/field overlay trong Catalog
  - publish catalog release
  - rollback release

## 3. Màn hình nào dùng khi nào?

### `Overview`

Dùng khi bạn cần nhìn nhanh sức khỏe chung của hệ thống:

- số user, workspace, request, run
- failed runs trong 24 giờ
- open error clusters
- top providers
- audit gần nhất

Đây là điểm bắt đầu tốt nhất khi chưa biết phải vào màn hình nào trước.

### `Users`

Dùng để tra cứu người dùng:

- email
- số workspace
- số project
- lần hoạt động gần nhất
- platform roles

Click vào một user để xem chi tiết membership, recent requests, và recent runs.

### `Workspaces`

Dùng để tra cứu tenant/workspace:

- owner
- số thành viên
- số project
- hoạt động gần nhất

Click vào một workspace để xem member list, projects, requests, và runs gần đây.

### `Requests`

Dùng để điều tra một request cụ thể:

- request ID
- route và method
- status code
- actor và workspace
- linked run
- linked error cluster nếu hệ thống đã gán `error_fingerprint_id`

Nếu bạn đang debug một lỗi từ phía API hoặc UI app, đây thường là điểm bắt đầu đúng.

### `Runs`

Dùng để tra execution record:

- run ID
- request liên quan
- node type / node ID
- workspace / project
- model đang chạy
- linked error cluster nếu có

Nếu bạn đang xem lỗi ở tầng AI execution hoặc workflow engine, vào đây trước.

### `Errors`

Dùng để quản lý error clusters:

- xem các cluster lỗi đã được nhóm
- lọc theo status, severity, provider, node type, ngày
- mở detail cluster để xem recent requests, recent runs, và operator notes
- cập nhật status hoặc severity
- ghi resolution notes

Đây là màn hình chính để theo dõi incident ở mức cụm lỗi thay vì từng log đơn lẻ.

### `Audit`

Dùng để xem lịch sử thao tác quản trị:

- publish
- rollback
- update error
- provider sync
- các admin write khác

Nếu cần biết "ai đã làm gì, khi nào", hãy vào `Audit`.

### `System`

Dùng để theo dõi operational health:

- health status tổng quát
- critical alerts
- provider sync failures
- providers needing attention
- open error clusters
- failed runs trong 24 giờ

Màn hình này còn có:

- `Alert Feed` để xem alert đang mở
- action inline để đổi trạng thái alert
- `Provider Health`
- `Provider Sync Timeline`

### `Catalog Providers`

Dùng để theo dõi và sync provider registry:

- trạng thái provider
- model count
- last sync
- sync state
- recent sync operations

Bạn có thể:

- bấm `Sync all providers` để refresh toàn bộ registry
- bấm `Sync now` ở từng dòng để sync một provider cụ thể

Lưu ý: đây là registry refresh từ nguồn catalog phía server, không phải live health check với vendor bên ngoài.

### `Catalog Models`

Dùng để quản lý draft catalog:

- xem model nào đang có trong draft
- xem publish readiness
- xem validation errors / warnings
- mở từng model để chỉnh display, visibility, field overlays
- publish draft mới

Nếu publish đang bị block, hãy xem phần validation issues trước.

### `Catalog Releases`

Dùng để làm việc với các bản release đã publish:

- xem release history
- xem snapshot summary
- xem publish notes
- compare release này với release trước
- rollback một snapshot cũ thành release live mới

Trong release detail, bạn có thể dùng `?compareTo=` thông qua form compare để so sánh snapshot hiện tại với một release khác.

## 4. Các luồng công việc phổ biến

### Luồng 1: Điều tra một incident đang xảy ra

1. Mở `Overview` hoặc `System` để xem có alert, failed runs, hoặc open error clusters tăng bất thường không.
2. Vào `Errors` để mở cluster liên quan.
3. Trong error detail, xem:
   - `Recent Requests`
   - `Recent Runs`
   - `Operator Notes`
4. Từ request hoặc run, mở detail tương ứng để xem trace đầy đủ.
5. Nếu đã có owner hoặc mitigation, cập nhật status và ghi note ngay trên error cluster.

### Luồng 2: Trace một request bị lỗi từ đầu đến cuối

1. Vào `Requests`.
2. Mở request ID cần kiểm tra.
3. Ở request detail, xem:
   - route
   - actor
   - workspace
   - linked run
   - request error cluster
4. Nếu có linked run, click sang run detail để xem event timeline và output summary.
5. Nếu có error cluster link, mở sang `Errors` để xem cluster đó đã lặp lại ở request/run khác chưa.

### Luồng 3: Trace một run bị fail

1. Vào `Runs`.
2. Mở run ID cần kiểm tra.
3. Xem:
   - execution summary
   - request liên quan
   - event timeline
   - input/output summary
   - run error cluster
4. Nếu run gắn với request và request cũng có cluster riêng, màn hình sẽ hiện cả hai link để bạn đối chiếu.

### Luồng 4: Theo dõi provider sync và catalog health

1. Vào `System` để xem provider nào cần attention.
2. Nếu cần thao tác, vào `Catalog Providers`.
3. Kiểm tra:
   - `Last Sync`
   - `Sync State`
   - `Sync Operations`
4. Chạy:
   - `Sync all providers` nếu muốn refresh toàn bộ
   - `Sync now` nếu chỉ một provider cần cập nhật
5. Quay lại `System` để xem alert hoặc health state có thay đổi không.

### Luồng 5: Publish catalog draft mới

1. Vào `Catalog Models`.
2. Kiểm tra `Publish Readiness`.
3. Nếu đang `blocked`, xử lý validation errors trước.
4. Khi sẵn sàng, nhập release notes và publish.
5. Sau khi publish, mở `Catalog Releases` để xác nhận snapshot mới đã xuất hiện.

### Luồng 6: So sánh hoặc rollback release

1. Vào `Catalog Releases`.
2. Ở `Release History`, click release muốn xem.
3. Dùng form `Compare Snapshot` để chọn release base.
4. Xem:
   - số model added / removed / changed
   - thay đổi field
   - model-change timeline
5. Nếu cần quay lại snapshot cũ, dùng `Rollback This Snapshot`.

Lưu ý: release diff so sánh giữa các snapshot đã publish, không so sánh với draft hiện tại.

## 5. Ý nghĩa một số trạng thái quan trọng

### Error cluster status

- `open`: lỗi đang mở, chưa được xử lý
- `acknowledged`: đã có người nhận xử lý
- `mitigated`: đã giảm ảnh hưởng nhưng chưa xử lý dứt điểm
- `fixed`: đã xử lý xong
- `ignored`: chấp nhận bỏ qua

Error cluster chỉ không còn tính vào open-error metric khi đã là `fixed` hoặc `ignored`.

### Run status

- `queued`: đang chờ chạy
- `running`: đang chạy
- `done`: chạy xong thành công
- `failed`: chạy lỗi
- `cancelled`: đã bị hủy

### Provider sync status

- `not_synced`: chưa có sync run nào được ghi nhận
- `running`: đang sync
- `ok`: sync thành công
- `failed`: sync thất bại

## 6. Những điều cần nhớ để tránh hiểu sai

- Timestamp luôn hiển thị theo `UTC`.
- Link sang error cluster chỉ hiện khi record đã có `error_fingerprint_id` được lưu trong database.
- Admin UI không tự đoán cluster từ message text.
- Provider sync ở `Catalog Providers` là refresh registry từ nguồn catalog phía server.
- Release diff chỉ dùng snapshot JSON đã publish.
- Một số bảng có thể còn ít dữ liệu nếu môi trường chưa phát sinh đủ traffic hoặc admin actions.

## 7. Mẹo sử dụng nhanh

- Nếu chưa biết bắt đầu ở đâu, vào `Overview`.
- Nếu đang debug lỗi sản phẩm, bắt đầu ở `Errors` hoặc `Requests`.
- Nếu đang debug AI execution, bắt đầu ở `Runs`.
- Nếu đang kiểm tra vấn đề catalog hoặc model availability, bắt đầu ở `Catalog Models`.
- Nếu đang kiểm tra provider sync, bắt đầu ở `System` rồi chuyển sang `Catalog Providers`.
- Nếu cần biết thay đổi quản trị nào đã xảy ra, mở `Audit`.

## 8. Tài liệu liên quan

- `README.md`: thông tin repo cơ bản và lối vào các tài liệu khác
- `ADMIN-UI-TRACKER.md`: trạng thái implementation nội bộ, không phải tài liệu thao tác cho operator
