# Tiệm Váy Cưới Mây Hồng — v8.0.0

**Những điều được giữ lại** · Poster mở đầu và cốt truyện chibi

<img src="assets/story/poster-v8.png" width="320" alt="Poster Mây Hồng: Minh Anh chibi đứng trước tiệm váy cưới">

Đây là bản game đầy đủ, chạy bằng HTML, CSS và JavaScript trên GitHub Pages. Giải nén gói cập nhật rồi đưa nội dung vào thư mục xuất bản của game. Không cần cài npm, biên dịch hoặc dùng máy chủ xử lý phía sau.

## Có gì mới?

- Poster vừa vẽ xuất hiện ở màn hình đầu và màn hình mở cửa tiệm. Ảnh được hiển thị trọn vẹn, với các nút chơi thật nằm bên dưới.
- Minh Anh mang tạo hình chibi theo mẫu: tóc nâu, nơ hồng, váy hoa, tạp dề kem và thước dây vàng.
- Sáu khung tranh mở đầu và ba khung tranh chương thay cho minh họa cũ. Game lấy đúng vùng tranh từ hai bảng ảnh, bỏ vùng tiêu đề và chú thích của bản poster truyện khi hiển thị từng cảnh.
- Giữ đầy đủ 15 cảnh văn bản đã viết lại: 6 cảnh mở đầu và 3 chương, mỗi chương 3 cảnh. Ba cảnh trong cùng một chương dùng chung tranh chủ đề của chương đó.
- Lời kể là văn bản riêng, ưu tiên Times New Roman; có cuộn, chuyển trang, đọc sau và đọc lại.
- Form đăng nhập/tạo hồ sơ nằm trong mục mở rộng dưới poster. Nút **Chơi ngay** tiếp tục dùng hồ sơ Khách hiện có hoặc tạo lượt chơi mới nếu chưa có.
- Giữ lối chơi quản lý tiệm, phối Váy/Tóc/Voan, đơn cô dâu, album, nhân viên, nhiệm vụ và Catwalk từ bản trước.

## Đưa bản cập nhật lên GitHub Pages

### Cập nhật repository đang chạy game

1. Trong game hiện tại, vào **Xếp hạng → Xuất bản lưu đầy đủ** để giữ một bản JSON dự phòng.
2. Giải nén tệp ZIP trên máy. Gói đã đặt `index.html` ngay ở cấp đầu tiên.
3. Mở repository `vanvuthia4-coder/C-a-hang-vay-cuoi-may-hong` và nhánh đang xuất bản Pages.
4. Dùng **Add file → Upload files**, hoặc Git/GitHub Desktop, để đưa **toàn bộ tệp và thư mục đã giải nén** vào vị trí chứa `index.html` hiện tại. Ghi đè tệp trùng tên và giữ nguyên cấu trúc `assets/`, `vendor/`.
5. Commit thay đổi. Nếu game đang xuất bản từ `main` và `/(root)`, giữ đúng thiết lập đó. Nếu game dùng `/docs`, đưa nội dung gói vào `/docs`.
6. Chờ lần triển khai Pages hoàn tất rồi mở lại địa chỉ game. Màn hình đầu sẽ có poster chibi và dòng **v8 · Những điều được giữ lại**.

**Tải các tệp sau khi giải nén; không chỉ tải tệp ZIP lên repository.** Nếu chọn cả một thư mục bọc ngoài, hãy kiểm tra `index.html` vẫn nằm đúng ở đầu thư mục xuất bản, không bị lồng thêm một cấp.

Gói có sẵn `.nojekyll` để dùng như website tĩnh. Tệp này có thể bị ứng dụng giải nén hoặc quản lý tệp ẩn đi; hãy giữ nó trong thư mục xuất bản. Không cần thay đổi workflow nếu cấu hình Pages hiện tại đang hoạt động với thư mục này.

### Nếu cần thiết lập Pages từ đầu

Trong repository, chọn **Settings → Pages → Build and deployment → Source: Deploy from a branch**. Chọn nhánh chứa game, ví dụ `main`, chọn **/(root)** nếu `index.html` ở gốc, rồi bấm **Save**.

Địa chỉ dự kiến khi giữ nguyên repository:

https://vanvuthia4-coder.github.io/C-a-hang-vay-cuoi-may-hong/

Bản cập nhật này là gói để bạn tải lên; việc tạo gói không tự thay đổi website đang công khai.

## Cách đi qua phần truyện

Hồ sơ mới sẽ vào 6 cảnh mở đầu, sau đó tới vị khách hướng dẫn Hà Vy. Có thể chọn **Đọc sau** để chơi ngay. Khi đang đọc, ca chơi được tạm dừng.

Hồ sơ đã chơi có thể chọn **Đọc lời mở đầu** ở màn ngoài tiệm, hoặc vào **Album → Nhật ký tiệm**. Đọc lại không đặt lại ngày, đồng hồ, tiền, tim hay khách đang phục vụ.

| Phần truyện | Điều kiện đọc |
| --- | --- |
| Lời mở đầu, 6 cảnh | Miễn phí |
| Nét bút ở trang cuối | Ít nhất 1 đơn trong album, mở bằng 10 tim |
| Một chỗ ngồi trong vườn | Ít nhất 3 đơn trong album, mở bằng 18 tim |
| Bức thư có mùi gió biển | Ít nhất 1 đơn cưới bên biển trong album, mở bằng 25 tim |

Các chương đã mở từ v6/v7 tiếp tục được mở; đọc lại không bị trừ tim thêm. Trên máy tính, có thể dùng phím trái/phải để chuyển trang và Esc để đóng.

## Tiến trình và font chữ

Schema bản lưu vẫn là 6. Bản này giữ nguyên mô-đun lưu tiến trình và mô-đun phối đồ của v7. Tiến trình tiếp tục được đọc trên cùng địa chỉ website, cùng trình duyệt và cùng hồ sơ; chuyển thiết bị/trình duyệt dùng chức năng xuất/nhập JSON của game. Hồ sơ được lưu cục bộ, không đồng bộ tài khoản qua GitHub.

CSS và chữ canvas ưu tiên **Times New Roman**. Thiết bị không có font này sẽ dùng **Liberation Serif** đi kèm, đủ dấu tiếng Việt và có giấy phép trong `vendor/fonts/`. Gói không chứa tệp font Times New Roman. Chữ trên poster là một phần của ảnh; lời kể và nút bấm trong game vẫn là văn bản thật.

## Các tệp chính

| Tệp | Vai trò |
| --- | --- |
| `index.html` | Màn hình đầu, các nút và khung giao diện |
| `game.js` | Vận hành game, đọc truyện và vẽ từng vùng tranh |
| `story-data.js` | Nội dung 15 cảnh, mô tả ảnh và tọa độ từng khung |
| `story.css` | Bố cục poster, form hồ sơ và trang truyện |
| `typography.css` | Font chữ và cỡ chữ đọc truyện |
| `progress.js` | Lưu, nhập và chuyển đổi tiến trình |
| `fashion.js`, `fashion-preview.js` | Phối đồ, chấm điểm và xem trang phục |
| `assets/story/poster-v8.png` | Poster mở đầu mới |
| `assets/story/intro-chibi-v8.png` | Bảng 6 tranh mở đầu |
| `assets/story/chapters-chibi-v8.png` | Bảng 3 tranh chương |
| `COT_TRUYEN_MAY_HONG_v8.txt` | Toàn bộ cốt truyện để đọc/chỉnh sửa ngoài game |
| `KIEM_TRA_v8.txt` | Kết quả và giới hạn kiểm tra |
| `manifest.json` | Phiên bản, danh sách tệp và mã kiểm tra SHA-256 |

Ảnh và tài nguyên đều dùng đường dẫn tương đối, phù hợp với URL GitHub Pages có tên repository ở phía sau tên miền. Các tệp CSS/JS có mã phiên bản `?v=8` để trình duyệt lấy bản cập nhật; ảnh mới có tên riêng chứa `v8`.

## Chạy thử trên máy tính

Mở `index.html` trực tiếp bằng trình duyệt, hoặc tại thư mục đã giải nén chạy:

```sh
python -m http.server 8000
```

Sau đó mở `http://localhost:8000`. Lệnh này chỉ phục vụ xem trước trên máy; GitHub Pages không cần Python để chạy game. Trên điện thoại, dùng URL Pages sau khi triển khai.

## Nếu vẫn hiện giao diện cũ

- Kiểm tra bạn đã cập nhật đúng nhánh và thư mục Pages đang xuất bản.
- Kiểm tra lần triển khai gần nhất trong tab **Actions** đã hoàn tất.
- Tải lại trang; nếu cần, thử mở trong tab mới. Tránh xóa dữ liệu trang khi chưa xuất bản lưu.
- Nếu thiếu ảnh, kiểm tra đã tải đủ `assets/story/` và giữ nguyên chữ hoa/chữ thường của tên tệp.
- Nếu màn hình trắng, kiểm tra đã tải đủ các tệp `.js`, không chỉ `index.html`.

## Kiểm tra và tài liệu nền

Kết quả kiểm thử cụ thể nằm trong `KIEM_TRA_v8.txt`. Kiểm thử tự động kiểm tra logic, thao tác DOM, bản lưu, đường dẫn và vùng hiển thị ảnh. Bố cục trên điện thoại thật chưa được xác minh trực tiếp trong môi trường tạo gói.

Hướng dẫn Pages được đối chiếu với tài liệu GitHub ngày 04/12/2026:

- [Configuring a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Creating a GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
