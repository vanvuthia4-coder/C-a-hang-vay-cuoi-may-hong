# Minh họa Mây Hồng v8

Ba tệp PNG là các ảnh đã được tạo và duyệt trong cuộc trò chuyện. Chúng được đưa vào game nguyên bản, không vẽ lại hoặc làm mất chi tiết khi đóng gói.

| Tệp | Kích thước | Cách sử dụng |
| --- | --- | --- |
| `poster-v8.png` | 1024 × 1536 | Hiển thị trọn ảnh bằng `object-fit: contain` ở màn đầu và mặt tiền tiệm |
| `intro-chibi-v8.png` | 1254 × 1254 | Lấy 6 vùng tranh cho 6 cảnh mở đầu |
| `chapters-chibi-v8.png` | 1024 × 1536 | Lấy 3 vùng tranh, mỗi chương dùng 1 tranh cho 3 cảnh văn bản |

Tạo hình Minh Anh theo mẫu: dáng chibi, tóc nâu gợn sóng, nơ hồng, váy hoa pastel, tạp dề kem, thước dây vàng, giày hồng. Tranh dùng màu ấm và các biểu cảm phù hợp cốt truyện.

Hai bảng tranh có tiêu đề và chú thích trong ảnh. Khi mở từng cảnh, `drawStoryScene()` dùng `sourceRect` trong `story-data.js` để chỉ lấy phần minh họa. Phần lời kể và tiêu đề cảnh là HTML với font trong `typography.css`. Không chia hai bảng ảnh thành các ô đều nhau vì vị trí dải chữ và khoảng cách giữa các ô khác nhau.

Nếu thay tranh bằng ảnh có bố cục khác, cập nhật `imageSize` và `sourceRect` tương ứng. Tọa độ `sourceRect` là phần tỉ lệ của ảnh gốc; không phải vị trí trên màn hình điện thoại.
