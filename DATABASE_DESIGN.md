# THIẾT KẾ CƠ SỞ DỮ LIỆU ĐẦY ĐỦ CHI TIẾT - ECOVISION AI
*(Mô hình Database dạng Bảng tính Google Sheets / Relational Schema)*

---

## I. TỔNG QUAN HỆ THỐNG DỮ LIỆU

Cơ sở dữ liệu của **EcoVision AI** được thiết kế dưới dạng **Google Sheets Workbook** (hoặc Relational Database) gồm **8 Bảng (Sheets)** chính. Mô hình này đảm bảo tính toàn vẹn dữ liệu, dễ dàng đồng bộ thời gian thực qua API (Google Sheets API v4 / Firebase / Cloud SQL) và thân thiện với việc quản trị.

### Danh sách các Bảng (Worksheets):
1. **`Users`**: Quản lý thông tin tài khoản người dùng, vai trò và tổng điểm tích lũy.
2. **`Materials`**: Danh mục chi tiết các loại vật liệu/rác thải và chỉ số môi trường.
3. **`Sorting_Logs`**: Nhật ký lịch sử phân loại, chụp ảnh AI và khối lượng tái chế.
4. **`Collection_Points`**: Cơ sở dữ liệu vị trí trạm thu gom và điểm đổi rác.
5. **`Knowledge_Articles`**: Kho cẩm nang giáo dục xanh, bài viết tuyên truyền.
6. **`Quiz_Questions`**: Ngân hàng câu hỏi trắc nghiệm kiểm tra kiến thức môi trường.
7. **`User_Badges`**: Lịch sử mở khóa huy hiệu xanh và thành tích của học sinh.
8. **`System_Settings`**: Cấu hình hệ thống, ngưỡng quy đổi và tham số AI.

---

## II. CHI TIẾT CẤU TRÚC CÁC BẢNG (SHEETS SCHEMA)

### 1. Bảng `Users` (Quản lý Người dùng & Tài khoản)
> **Mục đích:** Lưu trữ hồ sơ người dùng (học sinh, giáo viên, quản trị viên), theo dõi tiến trình và chỉ số tích lũy xanh.

| Tên Cột (Header) | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả | Ví Dụ |
| :--- | :--- | :--- | :--- | :--- |
| `user_id` | String | **PK**, Unique | Mã định danh người dùng (Firebase Auth UID hoặc UUID) | `USR_98214A` |
| `email` | String | Unique, Not Null | Địa chỉ Email đăng nhập | `hocsinh01@school.edu.vn` |
| `full_name` | String | Not Null | Họ và tên hiển thị | `Nguyễn Văn An` |
| `role` | Enum | 'user' \| 'admin' \| 'teacher' | Vai trò hệ thống | `user` |
| `school_class` | String | Nullable | Lớp / Trường học | `10A1 - THPT Chuyên` |
| `avatar_url` | String (URL) | Nullable | Đường dẫn ảnh đại diện | `https://example.com/avatar.jpg` |
| `total_points` | Integer | Default: 0 | Tổng điểm thưởng Huy Hiệu Xanh tích lũy | `350` |
| `total_weight_kg` | Float | Default: 0.0 | Tổng khối lượng rác đã phân loại (kg) | `12.5` |
| `co2_saved_kg` | Float | Default: 0.0 | Tổng lượng CO2 đã giảm thiểu (kg CO2e) | `18.75` |
| `created_at` | Timestamp (ISO) | Not Null | Thời điểm tạo tài khoản | `2026-08-01T08:30:00Z` |
| `last_login_at` | Timestamp (ISO) | Nullable | Thời điểm đăng nhập gần nhất | `2026-08-13T17:00:00Z` |

---

### 2. Bảng `Materials` (Danh mục Vật liệu & Chỉ số Tác động)
> **Mục đích:** Danh mục các loại rác thải, định mức quy đổi môi trường (CO2, Nước, Năng lượng) và hướng dẫn phân loại.

| Tên Cột (Header) | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả | Ví Dụ |
| :--- | :--- | :--- | :--- | :--- |
| `material_id` | String | **PK**, Unique | Mã định danh vật liệu | `m-plastic-bottle` |
| `name_vi` | String | Not Null | Tên tiếng Việt của vật liệu | `Chai nhựa PET (Chai nước khoáng)` |
| `name_en` | String | Nullable | Tên tiếng Anh | `PET Plastic Bottle` |
| `category` | Enum | Not Null | Nhóm rác (Plastic, Paper, Metal, Glass, Organic, Battery, E-Waste...) | `Plastic` |
| `description` | Text | Nullable | Mô tả chi tiết đặc tính vật liệu | `Nhựa PET dẻo trong suốt...` |
| `recyclable` | Boolean | Not Null | Khả năng tái chế (TRUE/FALSE) | `TRUE` |
| `recyclability_level` | Enum | 'High' \| 'Medium' \| 'Low' \| 'None' | Mức độ ưu tiên tái chế | `High` |
| `reuse_potential` | Text | Nullable | Gợi ý ý tưởng tái sử dụng / DIY | `Làm chậu cây mini, hộp bút` |
| `decomposition_time` | String | Nullable | Thời gian phân hủy trong tự nhiên | `450 - 500 năm` |
| `treatment_guide` | JSON / Text | Nullable | Các bước xử lý rác đúng quy chuẩn | `["Tráng sạch", "Bóp dẹp"]` |
| `warning_message` | Text | Nullable | Cảnh báo an toàn / độc hại | `Không đốt vì sinh khí độc Dioxin` |
| `co2_saved_per_kg` | Float | Not Null | kg CO2e giảm phát thải trên 1kg rác | `1.5` |
| `water_saved_per_kg` | Float | Not Null | Lít nước sạch tiết kiệm trên 1kg rác | `5.5` |
| `energy_saved_per_kg` | Float | Not Null | kWh điện tiết kiệm trên 1kg rác | `14.2` |
| `landfill_avoided_per_kg` | Float | Not Null | kg rác chôn lấp giảm bớt trên 1kg | `1.0` |
| `impact_source` | String | Nullable | Nguồn trích dẫn dữ liệu nghiên cứu | `EPA & Viện Kinh tế Tuần hoàn` |
| `sample_image_url` | String (URL) | Nullable | Đường dẫn ảnh mẫu minh họa | `https://images.unsplash.com/...` |

---

### 3. Bảng `Sorting_Logs` (Nhật ký Phân loại & Tái chế Rác)
> **Mục đích:** Lưu lại từng lượt người dùng chụp ảnh nhận diện AI, ghi nhận khối lượng rác và lượng CO2 giảm thiểu.

| Tên Cột (Header) | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả | Ví Dụ |
| :--- | :--- | :--- | :--- | :--- |
| `log_id` | String | **PK**, Unique | Mã nhật ký giao dịch | `LOG_20260813_001` |
| `user_id` | String | **FK** -> `Users.user_id` | Mã người dùng thực hiện | `USR_98214A` |
| `user_email` | String | Not Null | Email người dùng | `hocsinh01@school.edu.vn` |
| `material_id` | String | **FK** -> `Materials.material_id` | Mã vật liệu nhận diện | `m-plastic-bottle` |
| `material_name` | String | Not Null | Tên vật liệu tại thời điểm ghi | `Chai nhựa PET` |
| `category` | String | Not Null | Nhóm rác | `Plastic` |
| `weight_kg` | Float | Not Null | Khối lượng rác (kg) | `0.5` |
| `confidence_score` | Float | Not Null | Độ tin cậy AI nhận diện (%) | `94.7` |
| `co2_saved` | Float | Calculated | Lượng CO2 giảm phát thải (kg) | `0.75` |
| `water_saved` | Float | Calculated | Lượng nước sạch tiết kiệm (Lít) | `2.75` |
| `energy_saved` | Float | Calculated | Năng lượng tiết kiệm (kWh) | `7.10` |
| `points_earned` | Integer | Not Null | Số điểm thưởng xanh nhận được | `15` |
| `captured_image_url` | String (URL) | Nullable | Đường dẫn ảnh chụp từ camera | `https://storage.com/img01.jpg` |
| `location_name` | String | Nullable | Vị trí thực hiện (Trường / Nhà) | `Trạm Xanh THPT Chuyên` |
| `verification_status` | Enum | 'verified' \| 'pending' \| 'rejected' | Trạng thái xác minh của giáo viên | `verified` |
| `timestamp` | Timestamp (ISO) | Not Null | Thời gian ghi nhận nhật ký | `2026-08-13T10:15:30Z` |

---

### 4. Bảng `Collection_Points` (Cơ sở Dữ liệu Trạm Thu gom)
> **Mục đích:** Định vị địa lý các điểm thu gom, trạm đổi rác lấy quà và thông tin liên hệ.

| Tên Cột (Header) | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả | Ví Dụ |
| :--- | :--- | :--- | :--- | :--- |
| `point_id` | String | **PK**, Unique | Mã điểm thu gom | `cp-greenlife-hn` |
| `name` | String | Not Null | Tên điểm thu gom | `Điểm Thu Gom Green Life - Hoàn Kiếm` |
| `address` | String | Not Null | Địa chỉ chi tiết | `18 Hàng Quạt, Hoàn Kiếm, Hà Nội` |
| `latitude` | Float | Not Null | Vĩ độ GPS | `21.0319` |
| `longitude` | Float | Not Null | Kinh độ GPS | `105.8501` |
| `accepted_materials` | String (CSV / JSON) | Not Null | Các loại rác tiếp nhận | `Battery,E-Waste,Plastic,Paper/Cardboard` |
| `phone` | String | Nullable | Số điện thoại liên hệ | `0987654321` |
| `opening_hours` | String | Nullable | Giờ mở cửa hoạt động | `08:00 - 17:30 (Thứ 7 & CN)` |
| `description` | Text | Nullable | Mô tả chương trình & quà tặng | `Đổi rác lấy sen đá & sách cũ` |
| `status` | Enum | 'active' \| 'inactive' | Trạng thái trạm thu gom | `active` |

---

### 5. Bảng `Knowledge_Articles` (Cẩm nang Giáo dục Môi trường)
> **Mục đích:** Lưu trữ các bài viết, kiến thức phân loại rác và luật môi trường phục vụ truyền thông.

| Tên Cột (Header) | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả | Ví Dụ |
| :--- | :--- | :--- | :--- | :--- |
| `article_id` | String | **PK**, Unique | Mã bài viết | `art-1` |
| `title` | String | Not Null | Tiêu đề bài viết | `Phân loại rác tại nguồn từ 2025` |
| `slug` | String | Unique, Not Null | Đường dẫn thân thiện SEO | `phan-loai-rac-tai-nguon-2025` |
| `category` | String | Not Null | Chuyên mục bài viết | `Chính sách & Lối sống` |
| `summary` | Text | Not Null | Tóm tắt ngắn gọn | `Tìm hiểu quy định phân loại 3 nhóm rác...` |
| `content` | Text (Markdown) | Not Null | Nội dung bài viết định dạng Markdown | `### 1. Quy định mới của pháp luật...` |
| `thumbnail_url` | String (URL) | Nullable | Đường dẫn ảnh đại diện bài viết | `https://images.unsplash.com/...` |
| `read_time` | String | Nullable | Thời gian đọc ước tính | `4 phút đọc` |
| `published_at` | String / Date | Not Null | Ngày xuất bản | `01/08/2026` |

---

### 6. Bảng `Quiz_Questions` (Ngân hàng Câu hỏi Trắc nghiệm)
> **Mục đích:** Bộ câu hỏi trắc nghiệm kiểm tra kiến thức môi trường cho học sinh.

| Tên Cột (Header) | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả | Ví Dụ |
| :--- | :--- | :--- | :--- | :--- |
| `question_id` | String | **PK**, Unique | Mã câu hỏi | `q1` |
| `question_text` | Text | Not Null | Nội dung câu hỏi | `Loại rác nào sau đây phân hủy nhanh nhất?` |
| `options_json` | JSON / Text Array | Not Null | Mảng 4 lựa chọn trả lời | `["Chai nhựa", "Vỏ chuối", "Bìa carton", "Quần áo"]` |
| `correct_answer_index` | Integer (0-3) | Not Null | Chỉ số đáp án đúng (0-indexed) | `1` |
| `explanation` | Text | Not Null | Lời giải thích chi tiết đáp án | `Vỏ chuối là rác hữu cơ phân hủy sinh học trong vài tuần.` |
| `difficulty` | Enum | 'easy' \| 'medium' \| 'hard' | Độ khó câu hỏi | `easy` |

---

### 7. Bảng `User_Badges` (Lịch sử Huy hiệu & Thành tích)
> **Mục đích:** Ghi nhận danh hiệu, huy hiệu xanh học sinh đạt được khi hoàn thành các mốc môi trường.

| Tên Cột (Header) | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả | Ví Dụ |
| :--- | :--- | :--- | :--- | :--- |
| `badge_id` | String | **PK**, Unique | Mã bản ghi huy hiệu | `BDG_001_USR_98214A` |
| `user_id` | String | **FK** -> `Users.user_id` | Mã người dùng sở hữu | `USR_98214A` |
| `badge_code` | String | Not Null | Mã loại huy hiệu | `first_recycle` |
| `badge_title` | String | Not Null | Tên hiển thị huy hiệu | `Chiến Sĩ Xanh Tập Sự` |
| `description` | Text | Nullable | Mô tả điều kiện đạt huy hiệu | `Hoàn thành 1 lượt phân loại rác đầu tiên` |
| `icon_name` | String | Nullable | Tên biểu tượng Lucide Icon | `Award` |
| `unlocked_at` | Timestamp (ISO) | Not Null | Thời điểm đạt được | `2026-08-05T14:20:00Z` |

---

### 8. Bảng `System_Settings` (Cấu hình Hệ thống & Tham số Quy đổi)
> **Mục đích:** Lưu trữ tham số vận hành, tỷ lệ điểm thưởng và cài đặt đồng bộ Google Sheets.

| Tên Cột (Header) | Kiểu Dữ Liệu | Ràng Buộc | Mô Tả | Ví Dụ |
| :--- | :--- | :--- | :--- | :--- |
| `setting_key` | String | **PK**, Unique | Khóa tham số | `points_per_kg_recycled` |
| `setting_value` | String / Text | Not Null | Giá trị cài đặt | `30` |
| `description` | String | Nullable | Giải thích ý nghĩa tham số | `Số điểm thưởng cấp cho 1kg rác tái chế` |
| `updated_at` | Timestamp (ISO) | Not Null | Thời điểm cập nhật cuối | `2026-08-11T00:00:00Z` |

---

## III. SƠ ĐỒ MỐI QUAN HỆ DỮ LIỆU (RELATIONAL MAPPING)

```
+------------------+         1 : N         +----------------------+
|      Users       | --------------------> |     Sorting_Logs     |
|------------------|                       |----------------------|
| PK: user_id      |                       | PK: log_id           |
|     email        |                       | FK: user_id          |
|     total_points |                       | FK: material_id      |
+------------------+                       |     weight_kg        |
        |                                  |     co2_saved        |
        | 1 : N                            +----------------------+
        v                                             ^
+------------------+                                  | 1 : N
|   User_Badges    |                                  |
|------------------|                       +----------------------+
| PK: badge_id     |                       |      Materials       |
| FK: user_id      |                       |----------------------|
|     badge_code   |                       | PK: material_id      |
+------------------+                       |     name_vi          |
                                           |     co2_saved_per_kg |
                                           +----------------------+
```

---

## IV. QUY CHUẨN ĐỒNG BỘ VỚI GOOGLE SHEETS API V4

1. **Header Row (Dòng 1):** Luôn giữ nguyên chính xác tên cột tiếng Anh (dạng `snake_case`) tại Dòng 1 của mỗi Sheet để ứng dụng tự động map dữ liệu.
2. **Định dạng Ngày/Giờ (Timestamp):** Sử dụng chuẩn **ISO 8601 UTC** (ví dụ: `2026-08-13T17:48:16Z`) để tránh lệch múi giờ.
3. **Định dạng Chuỗi JSON:** Các cột lưu dữ liệu mảng (như `treatment_guide` hoặc `options_json`) được serialize dưới dạng chuỗi JSON chuẩn hợp lệ (ví dụ: `["Bước 1", "Bước 2"]`).
4. **Công thức tự động (Google Sheets ArrayFormula):** Có thể thêm các cột tính toán tự động trong Google Sheets để tổng hợp báo cáo mà không cần tính thủ công.

---
*Bản thiết kế này đáp ứng hoàn hảo cho việc triển khai làm Google Sheets Backend, Firebase Firestore, hoặc PostgreSQL/Cloud SQL cho hệ thống EcoVision AI.*
