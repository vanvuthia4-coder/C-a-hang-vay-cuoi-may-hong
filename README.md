# Tiệm Váy Cưới Mây Hồng — v9.0.0

**Khách chibi, áo dài cưới và tư vấn theo nhu cầu** · 04/12/2026

Bản cập nhật ghép bộ ảnh khách, cặp đôi, nhân viên và trang phục đã chọn vào game. Khi thử trang phục, khách giữ nguyên khuôn mặt và tóc gốc. Trong mỗi nhóm bốn lượt khách mới, một lượt cần tư vấn thử đồ; ba lượt còn lại tự chọn bộ trưng bày và đến quầy thanh toán nếu phù hợp.

Đây là bản game đầy đủ cho GitHub Pages. Không cần npm, biên dịch hay máy chủ xử lý phía sau.

## Những thay đổi chính

- Thay ảnh của 10 khách lẻ, 5 cặp đôi và bộ 10 nhân viên/người mẫu bằng tranh chibi mới.
- Tách phần đầu của khách khỏi phần trang phục. Đổi váy, đổi bục tham khảo, mở lại màn phối đồ hoặc xem album đều dùng đúng danh tính khách. Với cặp đôi, người đi cùng được giữ nguyên.
- Thêm váy trắng cơ bản 1 sao và ba áo dài cưới: **Sen Đỏ**, **Ngọc Trắng**, **Hồng Hoa**. Các bộ váy còn lại dùng trang phục trong bảng người mẫu mới.
- Ô **Phụ kiện tóc** thêm kẹp hoa, nơ, kẹp vỏ sò hoặc lược cài lên tóc gốc. Các mã vật phẩm, giá và cách chấm điểm của ô này được giữ để bản lưu cũ tiếp tục dùng được.
- Một trong mỗi bốn lượt khách mới cần tư vấn và thử đồ. Ba lượt tự chọn dùng bộ phù hợp nhất đang trưng bày, sau đó thanh toán theo luồng hiện có; họ không đi qua phòng thử.
- Album lưu thêm danh tính khách cùng bộ đồ đã chốt, để ảnh không biến thành người mẫu khác khi xem lại.
- Tiếp tục dùng poster chibi, 15 cảnh truyện, nhiệm vụ, nhân viên, Catwalk và font có chân từ bản trước.

## Quy tắc tư vấn 1/4

Bộ đếm đi theo lượt khách vào tiệm và được lưu qua lần tải lại hoặc đổi ngày. Một cặp đôi tính là một lượt. Lượt hướng dẫn đầu tiên vẫn cần tư vấn; ba lượt tiếp theo tự chọn, rồi chu kỳ lặp lại. Đây là chu kỳ một-trên-bốn, không phải phép bốc ngẫu nhiên có thể tạo một hàng dài toàn khách cần thử.

Khách tự chọn vẫn phải tìm được bộ trưng bày đạt ít nhất 65 điểm và nằm trong ngân sách. Nếu chưa có bộ phù hợp, khách rời tiệm; game không ép họ chuyển sang tư vấn. Vì vậy, phối các bục trưng bày đa dạng vẫn có tác dụng. Tiền và album chỉ được ghi nhận khi hoàn tất thanh toán, không ghi ngay lúc khách chọn bộ.

Khách đang được phục vụ trong bản lưu cũ sẽ hoàn tất luồng tư vấn đang có. Tỉ lệ mới áp dụng cho các lượt khách mới tạo sau khi cập nhật.

## Tám lựa chọn trang phục

| Mã | Trang phục | Ghi chú |
| --- | --- | --- |
| d0 | Váy trắng 1★ đơn giản | Bộ 1 sao, không cần mua mở khóa |
| d1 | Váy Bliss Hoa Nổi | Dùng trang phục người mẫu ren trắng |
| d2 | Váy Công Chúa Mây Hồng | Dùng trang phục người mẫu hồng |
| d3 | Váy Voan Gió Biển | Dùng trang phục người mẫu xanh |
| d4 | Váy Nữ Hoàng Ánh Kim 5★ | Dùng trang phục người mẫu vàng |
| d5 | Áo dài cưới Sen Đỏ | Đỏ thêu vàng, cổ đứng |
| d6 | Áo dài cưới Ngọc Trắng | Trắng, cổ thuyền, tay lỡ |
| d7 | Áo dài cưới Hồng Hoa | Hồng hoa, cổ vuông, tay phồng |

Tên chi tiết và mức sao của các bộ đã có tiếp tục theo dữ liệu cửa hàng. Ba áo dài mới có giá mở khóa lần lượt 260, 130 và 180 Xu; mức báo giá cơ bản lần lượt 320, 170 và 210 Xu trước phụ kiện/voan.

## Đưa bản cập nhật lên GitHub Pages

Có hai cách đóng gói cùng một game. Chỉ chọn một cách để tải lên.

### Cách A — Bản ba tệp dành cho điện thoại

Dùng gói `Tiem_Vay_Cuoi_May_Hong_v9_3_Tep_GitHub.zip` đi kèm bản phát hành. Sau khi giải nén, tải cùng lúc ba tệp `index.html`, `may-hong-v9-1.js`, `may-hong-v9-2.js` vào thư mục đang xuất bản. Ảnh, font, CSS và mã game đã nằm trong hai tệp JS, nên không phải chọn thư mục `assets` hoặc `vendor` trên điện thoại.

Hai tệp JS có mã kiểm tra cùng phiên bản; phải tải đủ cả hai từ cùng một gói. Đừng đổi tên tệp. Các tệp hướng dẫn/giấy phép có thể tải cùng, nhưng ba tệp trên là phần cần để chạy game.

### Cách B — Bản đầy đủ thư mục để chỉnh sửa

Dùng gói `Tiem_Vay_Cuoi_May_Hong_v9_Ma_Nguon.zip`. Giữ nguyên tất cả tệp và thư mục sau khi giải nén, đặc biệt `assets/` và `vendor/`. `index.html` phải nằm ngay đầu thư mục xuất bản. Bản này thuận tiện khi muốn chỉnh riêng mã, ảnh hoặc cốt truyện.

### Các bước chung

1. Trong game hiện tại, vào **Xếp hạng → Xuất bản lưu đầy đủ** để giữ một bản JSON dự phòng.
2. Giải nén gói đã chọn. Tải các tệp bên trong; tệp ZIP để tải về không tự trở thành website.
3. Mở repository `vanvuthia4-coder/C-a-hang-vay-cuoi-may-hong` và nhánh đang xuất bản Pages.
4. Chọn **Add file → Upload files**, tải nội dung vào vị trí đang có `index.html`, rồi commit. Nếu Pages dùng `/docs`, đặt nội dung tại `/docs`.
5. Chờ triển khai trong tab **Actions** hoàn tất và mở lại game. Màn đầu phải ghi **v9 · Khách chibi và áo dài cưới**.

Nếu cần thiết lập Pages: **Settings → Pages → Build and deployment → Deploy from a branch**; chọn nhánh chứa game và **/(root)** nếu `index.html` ở gốc, rồi **Save**. Với repository hiện tại, địa chỉ là:

https://vanvuthia4-coder.github.io/C-a-hang-vay-cuoi-may-hong/

Gói này chưa được đẩy lên repository hoặc triển khai công khai thay bạn.

## Tiến trình, truyện và font chữ

Bản lưu v9 dùng schema 7 và tiếp nhận schema 4, 5, 6. Tiền, ngày, tim, nhân viên, đồ đã mua, nhiệm vụ và chương truyện tiếp tục được chuyển đổi. Bộ đếm tư vấn và danh tính trong album là dữ liệu bổ sung. Album cũ có tên khách tiêu chuẩn được ghép lại với khách tương ứng; tên đã sửa không nhận diện được sẽ dùng mẫu đầu tiên và ghi cảnh báo chuyển đổi.

Tiến trình lưu cục bộ trên cùng địa chỉ website, cùng trình duyệt và cùng hồ sơ. Chuyển thiết bị hoặc trình duyệt hãy dùng chức năng xuất/nhập JSON. GitHub không đồng bộ hồ sơ người chơi.

Poster và nội dung **Những điều được giữ lại** tiếp tục gồm 6 cảnh mở đầu và 3 chương, mỗi chương 3 cảnh. Đọc lại trong **Album → Nhật ký tiệm** không đặt lại ca chơi. Điều kiện/tim mở chương giữ như trước.

CSS và chữ canvas ưu tiên **Times New Roman** nếu thiết bị có. Nếu thiếu, game dùng **Liberation Serif** đi kèm, hỗ trợ tiếng Việt. Gói không chứa tệp font Times New Roman. Chữ đã vẽ trên poster vẫn là một phần của ảnh.

## Các tệp để chỉnh sửa

| Tệp | Vai trò |
| --- | --- |
| `game.js` | Luồng phục vụ, chu kỳ tư vấn, giao diện, tiệm và album |
| `character-art.js` | Tọa độ phần đầu, người đi cùng và vùng trang phục |
| `fashion-preview.js` | Ghép đầu gốc với trang phục, vẽ phụ kiện và ảnh xem trước |
| `fashion.js` | Danh mục và chấm điểm bộ đồ |
| `progress.js` | Lưu/nhập và chuyển đổi tiến trình schema 7 |
| `story-data.js` | 15 cảnh văn bản, tọa độ tranh truyện |
| `assets/characters/` | Ba bảng ảnh khách, cặp đôi, nhân viên v9 |
| `assets/outfits/` | Ảnh áo dài và váy trắng cơ bản v9 |
| `assets/story/` | Poster và tranh truyện chibi |
| `typography.css` | Font chữ và cỡ chữ đọc truyện |
| `COT_TRUYEN_MAY_HONG_v9.txt` | Nội dung truyện để đọc/chỉnh ngoài game |
| `KIEM_TRA_v9.txt` | Kết quả kiểm tra và giới hạn xác minh |
| `manifest.json` | Danh sách tệp, kích thước và SHA-256 |

Ảnh PNG gốc được giữ nguyên byte. Game chọn vùng cần vẽ lúc chạy; mặt của người mẫu cung cấp váy không được dùng thay mặt khách.

## Nếu bản mới chưa hiện hoặc thiếu ảnh

- Kiểm tra đúng nhánh/thư mục trong Settings → Pages và lần triển khai mới nhất trong Actions.
- Bản ba tệp: kiểm tra đủ hai tệp JS cùng gói và đúng tên. Thông báo thiếu gói dữ liệu trên màn đầu cho biết tệp cần tải lại.
- Bản mã nguồn: kiểm tra đã tải đủ `assets/`, `vendor/` và các tệp JavaScript.
- Tải lại trang hoặc mở tab mới. Tránh xóa dữ liệu trang khi chưa xuất bản lưu.

## Kiểm tra và tài liệu GitHub

Chi tiết kết quả nằm trong `KIEM_TRA_v9.txt`. Logic được kiểm tra tự động, phần ghép nhân vật được kết xuất bằng Canvas để kiểm tra ảnh và vùng khuôn mặt. Chưa xác minh thao tác/bố cục trên điện thoại hoặc trình duyệt thật trong môi trường đóng gói.

Tài liệu GitHub đã đối chiếu ngày 04/12/2026:

- https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
