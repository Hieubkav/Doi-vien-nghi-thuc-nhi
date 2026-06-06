# I. Primer

## 1. TL;DR kiểu Feynman
* Trò chơi giống như một hành trình ảo giúp các bạn học sinh luyện tập nghi thức Đội Thiếu niên Tiền phong Hồ Chí Minh ngay trên máy tính hoặc điện thoại.
* Người chơi sẽ hóa thân thành một bạn học sinh chuẩn bị tham gia hội thi Nghi thức Đội cấp trường. Để được chọn vào đội hình chính thức, bạn phải vượt qua 8 trạm thử thách khác nhau.
* Mỗi trạm là một mini-game tương tác: thắt khăn quàng (kéo thả các bước), chào Đội đúng tư thế (chọn hình), nghe trống đoán lệnh, xếp hàng đội ngũ trên sân trường (kéo thả học sinh), chọn khẩu lệnh chỉ huy, xếp thứ tự lễ chào cờ, tìm lỗi sai trên trang phục/hàng ngũ, và giải mã tín hiệu Semaphore (học bảng chữ cái cờ).
* Hoàn thành mỗi trạm sẽ nhận được một Huy hiệu (Badge) tương ứng (Kỷ luật, Nhanh nhẹn, Gọn gàng...). Nếu hoàn thành xuất sắc sẽ được nhận chứng nhận danh dự "Đội viên Nghi thức Nhí".

## 2. Elaboration & Self-Explanation
* Trò chơi được xây dựng bằng Next.js (App Router) với ngôn ngữ TypeScript. Toàn bộ logic trò chơi sẽ chạy hoàn toàn ở phía Client (Single Page Application - SPA) để có độ phản hồi tức thì và không cần database phức tạp.
* Giao diện được thiết kế theo phong cách Apple Premium: Sử dụng font chữ hiện đại (Inter/System), màu sắc tinh tế, dịu nhẹ (tránh các màu nguyên bản quá sặc sỡ, thay vào đó là các màu HSL nhẹ nhàng, dịu mắt), các khoảng trắng thoáng đãng, các góc bo tròn lớn (rounded-2xl/3xl), hiệu ứng kính mờ (glassmorphic backdrop-blur) và các chuyển động mượt mà (transition all duration-300).
* Mỗi mini-game được đóng gói thành một component riêng biệt, giao tiếp với nhau qua một State Manager trung tâm (React Context hoặc local state ở trang cha). Cấu trúc các màn chơi như sau:
  a) **Màn 1: Khăn quàng sẵn sàng** - Kéo thả các bước thắt khăn theo thứ tự đúng: Gấp khăn -> Đặt khăn lên vai -> So hai đầu khăn -> Thắt nút -> Chỉnh ngay ngắn.
  b) **Màn 2: Tư thế chào Đội** - Người chơi phân biệt tư thế Nghiêm, Nghỉ, Chào bằng cách chọn hình ảnh SVG được vẽ động. Có các tư thế sai để người chơi tìm lỗi.
  c) **Màn 3: Nghe trống đoán lệnh** - Phát nhịp trống Đội bằng ký hiệu âm thanh và hình ảnh trực quan (Tùng, Cắc) để người chơi đoán hiệu lệnh (Chào cờ, Hành tiến, Tập hợp...).
  d) **Màn 4: Xếp đội hình thật chuẩn** - Kéo thả các chấm tròn (đại diện cho các bạn đội viên) vào khung lưới biểu diễn hàng dọc, hàng ngang, chữ U, vòng tròn.
  e) **Màn 5: Chỉ huy Đội tài ba** - Chọn khẩu lệnh hoặc động tác đúng cho các tình huống chỉ huy chi đội.
  f) **Màn 6: Lễ chào cờ hoàn chỉnh** - Kéo thả sắp xếp thứ tự các bước của một buổi lễ chào cờ trang nghiêm.
  g) **Màn 7: Sửa lỗi nghi thức** - Hiện hình ảnh SVG mô tả đội hình hoặc đội viên và yêu cầu nhấp chuột vào điểm bị sai (ví dụ khăn lệch, đứng sai tư thế).
  h) **Màn 8: Vượt chướng ngại vật Semaphore** - Đây là phần tích hợp đặc biệt dựa trên yêu cầu ảnh chụp màn hình của người dùng. Người chơi sẽ học và giải mã các ký tự Semaphore bằng cách nhìn nhân vật vẫy cờ (được vẽ bằng SVG xoay góc động) và chọn chữ cái tương ứng, hoặc ngược lại, nhập chữ cái để nhân vật biểu diễn.

## 3. Concrete Examples & Analogies
* **Ví dụ về Semaphore:**
  * Giả sử trò chơi hiển thị một nhân vật SVG có tay trái chỉ hướng 225° (chéo xuống trái) và tay phải chỉ hướng 180° (thẳng xuống). Theo quy ước Semaphore, đây là chữ **A**. Người chơi phải gõ hoặc chọn chữ **A** để nhân vật tiếp tục hành trình. Nó giống như việc giải mã một chiếc đồng hồ mà kim giờ và kim phút chính là hai lá cờ.
* **Ví dụ về Xếp đội hình:**
  * Sân trường được chia làm các ô lưới. Khi yêu cầu xếp đội hình chữ U, màn hình sẽ có các vị trí đích mờ tạo thành chữ U. Người chơi kéo thả 10 bạn học sinh vào đúng 10 vị trí mờ đó. Khi kéo đúng vị trí, bạn học sinh sẽ "khớp" vào vị trí đó kèm hiệu ứng pháo hoa nhẹ.

# II. Audit Summary (Tóm tắt kiểm tra)
* Thư mục dự án hiện tại trống rỗng (chỉ có thư mục `.git` và file `AGENTS.md`).
* Môi trường hệ thống có sẵn Node.js v22.12.0 và npm 10.9.0.
* Có một tài liệu Word tham khảo tại `C:\Users\VTOS\Downloads\TAI LIEU TAP HUAN BCH LĐ  BẾN LỨC.doc` đã được trích xuất nội dung văn bản thô ra file `scratch/scratch_doc.txt` chứa chi tiết về biểu trưng Đội, Morse, và Semaphore.

# III. Root Cause & Counter-Hypothesis (Nguyên nhân gốc & Giả thuyết đối chứng)
* **Nguyên nhân/Bối cảnh:** Đây là tác vụ xây dựng ứng dụng mới (Greenfield project) nên không có bug tồn tại sẵn. Tuy nhiên, thách thức lớn nhất là thiết kế giao diện sao cho đạt chuẩn Premium Apple và tạo ra trải nghiệm kéo thả tốt trên cả thiết bị di động và máy tính mà không làm phức tạp quá mức cấu trúc code (KISS).
* **Giả thuyết thiết kế:**
  * *Giả thuyết 1:* Sử dụng các thư viện kéo thả nặng như `react-beautiful-dnd` hay `@dnd-kit`.
    * *Đánh giá:* Quá phức tạp cho các mini-game kéo thả đơn giản trên tọa độ canvas/lưới. Có thể gây ra các lỗi tương thích với Next.js SSR.
  * *Giả thuyết 2 (Được chọn):* Tự viết logic kéo thả (Drag and Drop) đơn giản sử dụng HTML5 Drag and Drop API hoặc các sự kiện Touch/Mouse cơ bản trong React. Điều này giúp code cực kỳ nhẹ, dễ kiểm soát (DRY, KISS) và tương thích hoàn hảo với giao diện Apple mượt mà.

# IV. Proposal (Đề xuất)
* Khởi tạo dự án Next.js bằng lệnh `create-next-app` với TypeScript và Tailwind CSS.
* Xây dựng cấu trúc thư mục rõ ràng:
  * `src/components/game`: Chứa các component mini-game (Màn 1 -> Màn 8).
  * `src/components/ui`: Chứa các UI components dùng chung (Button, Card, Badge, Modal) mang phong cách Apple.
  * `src/context/GameContext.tsx`: Lưu trữ trạng thái tiến trình chơi (màn hiện tại, số sao đạt được, danh sách huy hiệu, thông tin người chơi).
  * `src/app`: Chứa các trang chính (Trang chủ chào mừng, Bản đồ sân trường/Lựa chọn màn chơi, Trang chơi game chính, Trang chứng nhận/Bảng thành tích).
* Xây dựng hệ thống SVG động cho nhân vật Semaphore và các tư thế chào Đội để đảm bảo hình ảnh sắc nét, cao cấp, không bị mờ nhòe ở mọi độ phân giải.

# V. Files Impacted (Tệp bị ảnh hưởng)
Dự án được tạo mới hoàn toàn, các file chính được tạo ra bao gồm:
* `src/context/GameContext.tsx`: [NEW] Quản lý trạng thái và tiến trình chơi game.
* `src/components/game/KhangQuangGame.tsx`: [NEW] Trạm 1: Thắt khăn quàng đỏ.
* `src/components/game/TuTheChàoGame.tsx`: [NEW] Trạm 2: Tư thế Nghiêm - Nghỉ - Chào.
* `src/components/game/TrongDoiGame.tsx`: [NEW] Trạm 3: Nhịp trống Đội.
* `src/components/game/DoiHinhGame.tsx`: [NEW] Trạm 4: Kéo thả xếp đội hình.
* `src/components/game/KhauLenhGame.tsx`: [NEW] Trạm 5: Khẩu lệnh của chỉ huy Đội.
* `src/components/game/LeChàoCoGame.tsx`: [NEW] Trạm 6: Thứ tự nghi lễ chào cờ.
* `src/components/game/SuaLoiNghiThucGame.tsx`: [NEW] Trạm 7: Tìm lỗi sai nghi thức.
* `src/components/game/SemaphoreGame.tsx`: [NEW] Trạm 8: Vượt chướng ngại vật Semaphore.
* `src/components/game/SchoolMap.tsx`: [NEW] Bản đồ trường học dạng Premium trực quan để chọn các trạm chơi.
* `src/components/game/Certificate.tsx`: [NEW] Trang hiển thị chứng nhận danh dự khi hoàn thành game.
* `src/app/page.tsx`: [NEW] Trang chủ giới thiệu game và nhập thông tin học sinh.
* `src/app/globals.css`: [MODIFY] Định nghĩa hệ thống màu sắc HSL sang trọng, các utility CSS cho premium look.

# VI. Execution Preview (Xem trước thực thi)
1. **Khởi tạo:** Chạy lệnh `create-next-app` để sinh cấu trúc dự án cơ bản.
2. **Thiết kế nền tảng:** Cập nhật `globals.css` với bảng màu Apple (Slate, Zinc, Emerald cho Đội, Crimson cho khăn quàng, Amber cho Sao). Cài đặt Font chữ và cấu hình Tailwind.
3. **Viết Game State Context:** Tạo `GameContext` để liên kết trạng thái toàn bộ ứng dụng.
4. **Xây dựng UI Components:** Tạo các component giao diện dùng chung theo chuẩn Apple (nút bấm có bóng đổ mịn, hiệu ứng hover phóng to nhẹ, glassmorphic card).
5. **Xây dựng từng Mini-game:** Thực hiện lần lượt 8 trạm chơi từ dễ đến khó, đặc biệt chú trọng phần SVG động và logic Semaphore.
6. **Xây dựng Map & Home & Certificate:** Kết nối các màn chơi lại thành một luồng hoàn chỉnh từ lúc nhập tên -> chọn màn trên bản đồ trường -> chơi game -> nhận huy hiệu -> nhận chứng nhận.
7. **Kiểm tra và Tinh chỉnh:** Đảm bảo responsive trên mobile và desktop, căn chỉnh font chữ và khoảng cách theo quy tắc UI/UX 2026.

# VII. Verification Plan (Kế hoạch kiểm chứng)
* **Kiểm tra tự động:** Do hệ thống Git Hook chạy oxlint và tsc tự động khi commit, ta sẽ chạy `npm run build` trước khi bàn giao để chắc chắn không có lỗi biên dịch TypeScript hay ESLint.
* **Kiểm tra thủ công:**
  * Chạy `npm run dev` để chạy local server.
  * Mở trình duyệt để test từng màn chơi, đảm bảo:
    * Kéo thả hoạt động mượt mà.
    * Semaphore hiển thị đúng góc xoay của tay nhân vật tương ứng với chữ cái.
    * Tính đúng số sao dựa trên số lần đoán sai (Đúng lần 1: 3 sao, lần 2: 2 sao, lần 3+: 1 sao).
    * Nhận đúng huy hiệu và cập nhật trên Bản đồ.
    * Khi hoàn tất 8 màn, hiển thị trang chứng nhận đẹp mắt có thể điền tên người chơi.

# VIII. Todo
- [ ] Khởi tạo dự án Next.js tại thư mục hiện tại.
- [ ] Chỉnh sửa `src/app/globals.css` để thiết lập Design System kiểu Premium Apple.
- [ ] Tạo file `src/context/GameContext.tsx` để quản lý state trò chơi.
- [ ] Tạo thư mục `src/components/game` và viết component `SemaphoreCharacter.tsx` vẽ nhân vật Semaphore bằng SVG động.
- [ ] Lập trình lần lượt 8 mini-game:
  - [ ] KhangQuangGame.tsx
  - [ ] TuTheDoiGame.tsx
  - [ ] TrongDoiGame.tsx
  - [ ] DoiHinhGame.tsx
  - [ ] KhauLenhGame.tsx
  - [ ] LeChàoCoGame.tsx
  - [ ] SuaLoiNghiThucGame.tsx
  - [ ] SemaphoreGame.tsx
- [ ] Tạo component `SchoolMap.tsx` hiển thị bản đồ sân trường trực quan.
- [ ] Tạo component `Certificate.tsx` hiển thị chứng nhận.
- [ ] Chỉnh sửa `src/app/page.tsx` làm trang điều hướng chính.
- [ ] Kiểm tra build dự án và dọn dẹp các file nháp.
- [ ] Chạy lệnh báo hiệu hoàn thành.

# IX. Acceptance Criteria (Tiêu chí chấp nhận)
* Trò chơi chạy mượt mà trên trình duyệt mà không có lỗi runtime.
* Đầy đủ 8 màn chơi như yêu cầu (bao gồm cả màn Semaphore học bảng chữ cái cờ).
* Giao diện đạt chuẩn Premium Apple: Màu sắc trang nhã, hiệu ứng chuyển động mượt, font chữ chuyên nghiệp, responsive hoàn hảo.
* Hệ thống tính điểm Sao và Huy hiệu hoạt động chính xác.
* Trích xuất đúng thông tin nghi thức Đội của Việt Nam (Khăn quàng đỏ hình tam giác cân cao = 1/4 đáy; khẩu hiệu chuẩn; nhịp trống chuẩn; nghi lễ chào cờ đúng bước).

# X. Risk / Rollback (Rủi ro / Hoàn tác)
* **Rủi ro:** Sự kiện kéo thả (Drag-and-Drop) có thể hoạt động không mượt trên thiết bị cảm ứng (Touch devices).
* **Biện pháp xử lý:** Sử dụng các thư viện nhẹ hoặc bổ sung các sự kiện touch (`onTouchStart`, `onTouchMove`, `onTouchEnd`) để đảm bảo trải nghiệm cảm ứng hoàn hảo, hoặc thiết kế cơ chế bấm chọn vị trí thay thế nếu kéo thả bị chặn bởi trình duyệt di động.

# XI. Out of Scope (Ngoài phạm vi)
* Lưu trữ dữ liệu lâu dài trên server qua cơ sở dữ liệu (Database) hoặc tài khoản người dùng đăng nhập bằng mạng xã hội. Toàn bộ tiến trình sẽ lưu tạm thời trong Memory (React State) và LocalStorage của trình duyệt.
