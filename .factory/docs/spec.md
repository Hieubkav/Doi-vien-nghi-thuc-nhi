# I. Primer

## 1. TL;DR kiểu Feynman
* Trò chơi đang bị lỗi hiển thị trên điện thoại di động (mobile) vì một số nút bấm và chữ ở thanh tiêu đề (Header) quá dài, đẩy mọi thứ tràn ra ngoài màn hình. Đồng thời, việc ép khung game căn giữa theo chiều dọc khiến nó bị đẩy mất phần đầu và phần chân trên các màn hình ngắn.
* Chúng ta sẽ sửa lại: làm cho thanh tiêu đề tự động thu gọn lại trên điện thoại (chỉ hiện chữ ngắn gọn, ẩn bớt nút không cần thiết), bỏ căn giữa dọc cứng nhắc để trang web tự động cuộn lên xuống mượt mà như các ứng dụng iOS thực tế, và thu nhỏ khoảng cách (padding) cùng kích thước các hình vẽ cho vừa vặn với màn hình nhỏ.

## 2. Elaboration & Self-Explanation
* **Nguyên nhân tràn ngang (Overflow-x):** Trong [GameLayout.tsx](file:///e:/NextJS/job/app_hoc_sinh/doiviennghithucnhi/src/components/game/GameLayout.tsx), các phần tử bên phải Header (nút Huy hiệu, nút Sao, nút Bản đồ, nút Chơi lại) có tổng chiều rộng quá lớn (khoảng 250px), khi cộng với tiêu đề game bên trái (180px) sẽ vượt quá chiều rộng màn hình mobile (375px - 430px), gây phình to khung xương trang web.
* **Nguyên nhân tràn dọc và cắt xén (Vertical Cutoff):** Thẻ `<main>` có class `justify-center items-center` dùng Flexbox để căn giữa. Khi chiều cao của khung game (ví dụ Trạm 2 cao 1083px do các hình vẽ xếp dọc trên mobile) lớn hơn chiều cao màn hình thiết bị (ví dụ iPhone 14 Pro Max cao 932px), Flexbox sẽ đẩy phần đầu và phần cuối của khung game ra ngoài viewport, khiến người dùng không thể cuộn trang lên trên để xem tiêu đề hoặc xuống dưới để nhấn nút.
* **Giải pháp tối ưu hóa Premium Apple / Responsive-first:**
  * **Header:** Trên thiết bị di động (dưới `md: 768px`), rút gọn tiêu đề thành "Nghi Thức Đội". Ẩn văn bản chữ "Bản đồ" trên nút quay lại (chỉ giữ lại icon ArrowLeft). Thu nhỏ padding các nút Sao và Huy hiệu. Đưa nút Reset vào góc kín đáo hơn hoặc ẩn bớt để tránh chiếm không gian.
  * **Main Container:** Thay đổi `justify-center` thành `lg:justify-center justify-start py-4 lg:py-8` để trên mobile trang web căn top tự nhiên, cho phép cuộn dọc mượt mà.
  * **Khung Game:** Đổi padding từ `p-6 sm:p-8` thành `p-4 sm:p-8` trên mobile để tiết kiệm 16px không gian mỗi bên. Đổi `min-h-[550px]` thành `min-h-[auto]` để chiều cao co giãn tự nhiên theo nội dung.
  * **Tối ưu hóa các Trạm:**
    * *Trạm 2 (Tư thế chào):* Thu nhỏ kích thước `PoseSVG` trên mobile xuống `width={90} height={120}` để 3 tùy chọn xếp vừa vặn hoặc xếp dọc không chiếm quá nhiều chiều cao.
    * *Trạm 4 (Đội hình):* Thu nhỏ các ô lưới từ `w-10 h-10 sm:w-12 sm:h-12` thành `w-9 h-9 sm:w-12 sm:h-12` để lưới 7x6 hiển thị trọn vẹn trên các thiết bị màn hình nhỏ (như iPhone SE).
    * *Trạm 8 (Semaphore):* Thiết kế lại bàn phím chữ cái Semaphore trên mobile thành 6 cột gọn gàng, nút bấm bo tròn tinh tế kiểu bàn phím ảo iOS, giảm kích thước nhân vật SVG vẫy cờ xuống `size={150}` trên mobile để hiển thị cân đối.

# II. Audit Summary (Tóm tắt kiểm tra)
* Dự án chạy thành công dev server nhưng gặp lỗi nghiêm trọng về responsive trên mobile (bị tràn ngang và cắt dọc nội dung).
* Các file giao diện chính cần can thiệp: `GameLayout.tsx`, `page.tsx`, `globals.css`, và các component của 8 trạm game.

# III. Root Cause & Counter-Hypothesis (Nguyên nhân gốc & Giả thuyết đối chứng)
* **Nguyên nhân gốc:** Chưa áp dụng triệt để tư duy "Responsive-first" và các quy tắc tối giản giao diện của Apple trên thiết bị di động. Ép cứng chiều rộng/chiều cao và sử dụng sai thuộc tính căn chỉnh Flexbox (`justify-center` không an toàn cho nội dung dài).
* **Giả thuyết đối chứng:** Thay thế bằng cách quản lý layout linh hoạt qua Tailwind CSS breakpoints (`hidden md:flex`, `flex flex-col lg:justify-center justify-start`, `w-9 h-9 sm:w-12 sm:h-12`) sẽ giúp giao diện co giãn hoàn hảo từ màn hình di động nhỏ nhất đến màn hình máy tính lớn mà không làm mất đi vẻ cao cấp.

# IV. Proposal (Đề xuất)
* Thực hiện chỉnh sửa đồng loạt các file component giao diện để áp dụng hệ thống responsive mới.
* Căn chỉnh lại các khoảng cách (gap, padding, margin) và kích thước font chữ trên mobile theo chuẩn thiết kế giao diện iOS (tối giản, tinh tế, tối đa hóa không gian nội dung).

# V. Files Impacted (Tệp bị ảnh hưởng)
* `src/components/game/GameLayout.tsx`: [MODIFY] Tối ưu hóa thanh tiêu đề và container chính cho mobile.
* `src/app/page.tsx`: [MODIFY] Tối ưu hóa trang chào mừng và Form nhập liệu trên mobile.
* `src/components/game/TuTheDoiGame.tsx`: [MODIFY] Tối ưu hóa kích thước hình vẽ và layout xếp dọc.
* `src/components/game/DoiHinhGame.tsx`: [MODIFY] Thu nhỏ kích thước ô lưới trên mobile.
* `src/components/game/SemaphoreGame.tsx`: [MODIFY] Tối ưu hóa bàn phím chữ cái và layout rào chắn.
* `src/components/game/TrongDoiGame.tsx`: [MODIFY] Tối ưu hóa trống SVG và các nút đáp án.
* `src/components/game/KhangQuangGame.tsx`: [MODIFY] Tối ưu hóa các ô bước kéo thả trên mobile.
* `src/components/game/LeChaoCoGame.tsx`: [MODIFY] Tối ưu hóa các ô bước trên mobile.
* `src/components/game/SuaLoiNghiThucGame.tsx`: [MODIFY] Tối ưu hóa SVG tìm lỗi trên mobile.
* `src/components/game/Certificate.tsx`: [MODIFY] Thiết kế responsive giấy chứng nhận.
