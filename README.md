# Triết ơi! — Luyện vấn đáp tại máy

Mở [phòng luyện](http://127.0.0.1:3864/) bằng Orca hoặc Chrome. Nếu máy chủ đã dừng, mở PowerShell tại OralExam và chạy `node server.mjs`. Giữ cửa sổ đó mở. Dùng Ctrl+C để dừng máy chủ chạy trong cửa sổ này. Dùng Node.js 22 trở lên. Không cần npm install.

## Một lượt luyện

1. Chọn **Ngân hàng câu** hoặc **Bốc thăm**. Bốc thăm cho 5 phút chuẩn bị trên giấy. Có thể bắt đầu sớm. Hết giờ không tự gửi bài.
2. Đọc hoặc nhấn **Nghe câu hỏi**. Giọng tiếng Việt tùy hệ điều hành. Nhấn **Nhấn để nói**, cho phép mic nếu muốn, nói rồi chọn **Dừng nói**. Kiểm tra bản ghi hoặc gõ trực tiếp. Nếu nhận giọng nói lỗi, thử Chrome hoặc dùng ô nhập.
3. Chọn **Gửi cho AI**. Xem ý đúng, thiếu, sai và cách nói lại. Chọn **Trả lời lại** để sửa. Mỗi lần gửi dùng một yêu cầu chấm, có thể thêm một lượt dự phòng. Không gửi các thông tin riêng tư.
4. Chọn **Luyện vận dụng** sau khi nhận xét. Máy chủ chọn một trong ba tình huống AI biên soạn cho mục đó. Nêu dữ kiện, liên hệ khái niệm, đề xuất cách làm và giải thích hệ quả. AI chấm theo tình huống, chấp nhận cách xử lý khác nếu hợp lý. Chọn **Tình huống khác** để tiếp tục hoặc **Câu tiếp** để đổi chủ đề.
5. Mở **Ý chính** và mở rộng bản trích để đối chiếu. Câu hỏi do AI biên soạn theo 8 mục khoanh đỏ trong ảnh. Phần trích dẫn chép nguyên văn từng đoạn ngắn. Tình huống có nhãn AI là giả định. Đánh giá có thể sai, không phải điểm thi chính thức.
6. **Lưu câu** đưa chủ đề vào **Ôn lại**. Trình duyệt chỉ lưu mã câu đã luyện và đã đánh dấu. Đổi câu hoặc tải lại sẽ mất bản nháp và phản hồi. Số đã luyện không biểu thị số câu đã thành thạo.

## Kết nối và dữ liệu

Máy chủ chỉ nghe trên 127.0.0.1:3864. Đặt ZAI_API_KEY và OPENROUTER_API_KEY trong .env bên cạnh server.mjs hoặc trong môi trường máy chủ. Không chia sẻ tệp này. Thư mục OneDrive có thể đồng bộ cả .env. Khởi động lại khi đổi khóa. Máy chủ ưu tiên glm-4.7-flash của Z.ai. Nếu thiếu khóa, quá 30 giây, gặp lỗi hoặc nhận phản hồi không hợp lệ, máy chủ thử openrouter/free một lần. Model dự phòng có thể thay đổi từng lượt. Câu trả lời, câu hỏi, ý chấm và các lựa chọn hỏi phụ được gửi đến dịch vụ chấm tương ứng. Khi hết hạn mức, dùng Ý chính để tự ôn.

Nhận dạng giọng nói do trình duyệt xử lý, có thể dùng dịch vụ trực tuyến. Máy chủ OralExam không nhận âm thanh. Dữ liệu nằm trong thư mục OneDrive nên có thể được đồng bộ theo cấu hình máy.

## Luyện và thi thử

- **Đổi câu cùng mục** lần lượt mở ba câu lý thuyết. Sau khi gửi bài, **Hỏi tiếp** mở câu phụ do AI chọn theo nội dung trả lời. Nếu AI không trả về số lựa chọn hợp lệ, máy chủ dùng câu phụ đầu tiên trong danh sách còn lại. Mỗi lượt chấm độc lập, không lưu lịch sử hội thoại.
- **Thi thử** chọn hai mục khác nhau và một câu lý thuyết ngẫu nhiên mỗi mục. Trả lời câu thứ nhất rồi chọn **Sang câu chính 2**. Sau hai lượt chấm, có thể kết thúc hoặc chọn câu phụ và tình huống của từng mục. **Kết thúc thi** hiển thị gợi ý cho hai câu chính. **Thoát thi thử** trở về luyện. Tải lại sẽ mất lượt thi đang mở.
- Tiến độ tính theo mục đã nhận phản hồi. Giữ mã và phiên bản của tám chủ đề tương ứng để dùng lại dữ liệu trình duyệt cũ. Các mục khác không hiện và không bị xóa khỏi bộ nhớ.

## Cập nhật tài liệu

Máy chủ chỉ đọc `data/de-cuong.json` khi khởi động. Các tệp NTU cũ không tham gia chấm. Đối chiếu [ghi chú nguồn](DOI-CHIEU-DE-CUONG-TRIET.md) và ảnh gốc trước khi thay đổi. Mỗi bộ ba trong `criteria` ghi trang in, ý chấm và trích đoạn. Giá trị null chỉ đánh dấu tiêu đề nối trang. Trích đoạn minh họa một phần của ý, không thay thế toàn trang.

Mỗi mục có câu tổng hợp, hai biến thể, ba câu phụ và ba tình huống. Sau khi cập nhật, khởi động lại máy chủ, tải lại trang rồi chạy `node check.mjs` để kiểm tra dữ liệu và HTTP. Kiểm tra tự động không đọc ảnh và không gọi AI.

- Để xác định máy chủ nền, chạy `Get-NetTCPConnection -LocalPort 3864 -State Listen`. Kiểm tra PID và lệnh chạy trong Task Manager trước khi dừng đúng tiến trình Node của OralExam.

Giao diện tham khảo [TENMIN](https://tenmin.ai/). Nhận xét được tạo sau khi gửi, không chấm phát âm hay nghe liên tục.
