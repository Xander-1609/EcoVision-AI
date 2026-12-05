import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Language = "vi" | "en";

export interface Translations {
  // Navigation
  nav_home: string;
  nav_identify: string;
  nav_impact: string;
  nav_collection: string;
  nav_knowledge: string;
  nav_leaderboard: string;
  nav_progress: string;
  nav_quiz: string;
  nav_chat: string;
  nav_about: string;
  nav_admin: string;
  nav_explore: string;
  nav_schedule: string;
  nav_profile: string;
  nav_my_badges: string;
  nav_notifications_config: string;
  nav_logout: string;
  nav_student_portal: string;
  nav_admin_portal: string;
  nav_switch_lang: string;

  // Header & Theme
  theme_light: string;
  theme_dark: string;
  notifications_title: string;
  user_role_admin: string;
  user_role_student: string;

  // Home View
  home_badge: string;
  home_hero_title: string;
  home_hero_subtitle: string;
  home_cta_identify: string;
  home_cta_map: string;
  home_stats_users: string;
  home_stats_co2: string;
  home_stats_rate: string;
  home_stats_points: string;
  home_features_title: string;
  home_features_subtitle: string;
  home_feature_ai_title: string;
  home_feature_ai_desc: string;
  home_feature_impact_title: string;
  home_feature_impact_desc: string;
  home_feature_map_title: string;
  home_feature_map_desc: string;
  home_feature_knowledge_title: string;
  home_feature_knowledge_desc: string;
  home_habits_title: string;
  home_habits_subtitle: string;
  home_habits_streak: string;
  home_habits_complete: string;
  home_habits_points_earned: string;

  // AI Identify View
  identify_title: string;
  identify_subtitle: string;
  identify_tab_upload: string;
  identify_tab_camera: string;
  identify_tab_demo: string;
  identify_drop_title: string;
  identify_drop_desc: string;
  identify_btn_choose: string;
  identify_btn_capture: string;
  identify_btn_analyze: string;
  identify_btn_analyzing: string;
  identify_btn_clear: string;
  identify_demo_select: string;
  identify_demo_hint: string;
  identify_camera_start: string;
  identify_camera_stop: string;
  identify_camera_permission_err: string;
  identify_result_title: string;
  identify_confidence: string;
  identify_category: string;
  identify_recyclable_yes: string;
  identify_recyclable_no: string;
  identify_treatment_guide: string;
  identify_reuse_potential: string;
  identify_warning: string;
  identify_top_predictions: string;
  identify_smart_estimator: string;
  identify_dimensions: string;
  identify_volume: string;
  identify_density: string;
  identify_fill_ratio: string;
  identify_calculated_weight: string;
  identify_calib_title: string;
  identify_calib_desc: string;
  identify_weight_custom: string;
  identify_impact_calc_title: string;
  identify_co2_saved: string;
  identify_water_saved: string;
  identify_energy_saved: string;
  identify_landfill_avoided: string;
  identify_btn_add_basket: string;
  identify_btn_added_basket: string;
  identify_btn_report_issue: string;
  identify_find_collectors: string;
  identify_no_collectors: string;

  // Environmental Impact View
  impact_title: string;
  impact_subtitle: string;
  impact_co2_total: string;
  impact_co2_desc: string;
  impact_water_total: string;
  impact_water_desc: string;
  impact_energy_total: string;
  impact_energy_desc: string;
  impact_trees_equiv: string;
  impact_trees_desc: string;
  impact_chart_monthly: string;
  impact_chart_category: string;
  impact_formula_title: string;
  impact_formula_desc: string;
  impact_basket_title: string;
  impact_basket_empty: string;
  impact_basket_commit: string;

  // Collection Points View
  map_title: string;
  map_subtitle: string;
  map_search_placeholder: string;
  map_filter_all: string;
  map_accepted_materials: string;
  map_get_directions: string;
  map_phone: string;
  map_address: string;
  map_operating_hours: string;
  map_points_count: string;
  map_detail_title: string;

  // Knowledge Hub View
  knowledge_title: string;
  knowledge_subtitle: string;
  knowledge_search_placeholder: string;
  knowledge_category_all: string;
  knowledge_category_plastics: string;
  knowledge_category_circular: string;
  knowledge_category_climate: string;
  knowledge_category_ewaste: string;
  knowledge_read_time: string;
  knowledge_read_more: string;
  knowledge_key_takeaways: string;
  knowledge_close: string;

  // Quiz View
  quiz_title: string;
  quiz_subtitle: string;
  quiz_btn_start: string;
  quiz_question_num: string;
  quiz_next: string;
  quiz_submit: string;
  quiz_retake: string;
  quiz_score_title: string;
  quiz_explanation: string;
  quiz_correct: string;
  quiz_incorrect: string;
  quiz_badges_earned: string;

  // Leaderboard & Progress
  leaderboard_title: string;
  leaderboard_subtitle: string;
  leaderboard_rank: string;
  leaderboard_warrior: string;
  leaderboard_country: string;
  leaderboard_co2: string;
  leaderboard_weight: string;
  leaderboard_cheer: string;
  leaderboard_cheered: string;
  progress_title: string;
  progress_subtitle: string;
  progress_level: string;
  progress_badges_unlocked: string;
  progress_export_pdf: string;

  // AI Chat Assistant
  chat_title: string;
  chat_subtitle: string;
  chat_placeholder: string;
  chat_send: string;
  chat_upload_image: string;
  chat_disclaimer: string;
  chat_sample_1: string;
  chat_sample_2: string;
  chat_sample_3: string;

  // About View
  about_title: string;
  about_subtitle: string;
  about_research_goals: string;
  about_circular_model: string;
  about_tech_stack: string;
  about_authors: string;

  // Admin View
  admin_title: string;
  admin_status_online: string;
  admin_tab_dashboard: string;
  admin_tab_materials: string;
  admin_tab_points: string;
  admin_tab_articles: string;
  admin_tab_quiz: string;
  admin_tab_feedback: string;
  admin_tab_users: string;
  admin_tab_audit: string;
  admin_tab_notifications: string;
  admin_btn_export_pdf: string;
  admin_btn_sync: string;

  // Auth / Login
  login_title: string;
  login_subtitle: string;
  login_tab_student: string;
  login_tab_admin: string;
  login_email: string;
  login_password: string;
  login_btn_submit: string;
  login_google_btn: string;
  login_demo_hint: string;

  // Common
  common_loading: string;
  common_error: string;
  common_success: string;
  common_save: string;
  common_cancel: string;
  common_delete: string;
  common_edit: string;
  common_close: string;
  common_kg: string;
  common_grams: string;
  common_points: string;
}

const translations: Record<Language, Translations> = {
  vi: {
    // Navigation
    nav_home: "Trang chủ",
    nav_identify: "Nhận diện AI",
    nav_impact: "Tác động xanh",
    nav_collection: "Điểm thu gom",
    nav_knowledge: "Học viện xanh",
    nav_leaderboard: "Bảng Vàng Eco-Warriors",
    nav_progress: "Huy hiệu xanh",
    nav_quiz: "Trắc nghiệm",
    nav_chat: "Trợ lý AI",
    nav_about: "Về đề tài",
    nav_admin: "Quản trị viên",
    nav_explore: "Khám phá",
    nav_schedule: "Lịch thu gom",
    nav_profile: "Hồ sơ cá nhân",
    nav_my_badges: "Huy hiệu của tôi",
    nav_notifications_config: "Cấu hình thông báo",
    nav_logout: "Đăng xuất",
    nav_student_portal: "Cổng Học sinh / Cộng đồng",
    nav_admin_portal: "Ban Quản Trị Hệ Thống",
    nav_switch_lang: "Ngôn ngữ",

    // Header & Theme
    theme_light: "Giao diện Sáng",
    theme_dark: "Giao diện Tối",
    notifications_title: "Thông báo & Lịch thu gom",
    user_role_admin: "Ban Quản Trị",
    user_role_student: "Học sinh / Cá nhân",

    // Home View
    home_badge: "Kinh Tế Tuần Hoàn & AI 5.0",
    home_hero_title: "Phân loại rác thông minh cùng EcoVision AI",
    home_hero_subtitle: "Ứng dụng thị giác máy tính và AI Gemini nhận diện rác tức thì, định lượng phát thải CO2 và tối ưu hóa vòng tuần hoàn nguyên vật liệu tại Việt Nam.",
    home_cta_identify: "Bắt đầu quét rác ngay",
    home_cta_map: "Tìm trạm thu gom gần nhất",
    home_stats_users: "Học sinh tham gia",
    home_stats_co2: "Kg CO2 đã cắt giảm",
    home_stats_rate: "Độ chính xác AI",
    home_stats_points: "Trạm thu gom rác",
    home_features_title: "Hệ sinh thái tính năng toàn diện",
    home_features_subtitle: "Được thiết kế chuẩn mực phục vụ giáo dục môi trường, số hóa học đường và thúc đẩy lối sống xanh.",
    home_feature_ai_title: "AI Nhận diện đa vật liệu",
    home_feature_ai_desc: "Nhận diện tức thì qua ảnh chụp và camera, tự động đo kích thước 3D và khối lượng vật liệu.",
    home_feature_impact_title: "Định lượng tác động Net-Zero",
    home_feature_impact_desc: "Tính toán lượng giảm phát thải CO2e, tiết kiệm nước sạch và năng lượng theo tiêu chuẩn khoa học.",
    home_feature_map_title: "Bản đồ trạm thu gom thông minh",
    home_feature_map_desc: "Tích hợp GPS dẫn đường đến hơn 10 trạm thu gom rác tái chế, pin cũ và ve chai công nghệ.",
    home_feature_knowledge_title: "Cẩm nang kinh tế tuần hoàn",
    home_feature_knowledge_desc: "Kho tri thức đa phương tiện về phân loại rác, tái chế sáng tạo và bảo vệ môi trường.",
    home_habits_title: "Thử thách 7 ngày sống xanh",
    home_habits_subtitle: "Xây dựng thói quen phân loại rác tại nguồn mỗi ngày để tích lũy điểm Eco.",
    home_habits_streak: "Chuỗi ngày liên tục",
    home_habits_complete: "Hoàn thành",
    home_habits_points_earned: "Điểm thưởng",

    // AI Identify View
    identify_title: "Nhận Diện & Phân Loại Rác Thông Minh",
    identify_subtitle: "Tải ảnh hoặc sử dụng Camera để AI nhận diện chất liệu, đo đạc kích thước 3D và hướng dẫn tiền xử lý tại nguồn.",
    identify_tab_upload: "Tải ảnh từ máy",
    identify_tab_camera: "Chụp trực tiếp qua Camera",
    identify_tab_demo: "Mẫu thử nghiệm nhanh",
    identify_drop_title: "Kéo thả ảnh vào đây hoặc",
    identify_drop_desc: "Hỗ trợ PNG, JPG, WEBP lên đến 10MB",
    identify_btn_choose: "Chọn ảnh từ thư viện",
    identify_btn_capture: "Chụp ảnh này",
    identify_btn_analyze: "Phân tích bằng AI Gemini",
    identify_btn_analyzing: "Đang phân tích hình ảnh...",
    identify_btn_clear: "Xóa & Làm lại",
    identify_demo_select: "Chọn mẫu vật liệu để thử nghiệm ngay:",
    identify_demo_hint: "Chế độ mô phỏng nhanh dữ liệu mẫu không cần tải ảnh ngoài.",
    identify_camera_start: "Mở máy ảnh thiết bị",
    identify_camera_stop: "Tắt máy ảnh",
    identify_camera_permission_err: "Không thể truy cập máy ảnh. Vui lòng kiểm tra quyền cấp phép trên trình duyệt.",
    identify_result_title: "Kết quả nhận diện AI",
    identify_confidence: "Độ tin cậy",
    identify_category: "Nhóm phân loại",
    identify_recyclable_yes: "Có thể tái chế",
    identify_recyclable_no: "Không thể tái chế",
    identify_treatment_guide: "Quy trình tiền xử lý tại nguồn",
    identify_reuse_potential: "Ý tưởng tái sử dụng (Upcycling)",
    identify_warning: "Lưu ý an toàn",
    identify_top_predictions: "Top 3 dự đoán phân loại",
    identify_smart_estimator: "Ước tính thể tích & Khối lượng thông minh",
    identify_dimensions: "Kích thước 3D ước lượng",
    identify_volume: "Thể tích",
    identify_density: "Mật độ chất liệu",
    identify_fill_ratio: "Độ đặc vỏ (Fill Ratio)",
    identify_calculated_weight: "Khối lượng tính toán",
    identify_calib_title: "Hiệu chỉnh tham số đo",
    identify_calib_desc: "Bạn có thể tùy chỉnh kích thước hoặc tỉ lệ lấp đầy để AI ước lượng chính xác hơn.",
    identify_weight_custom: "Khối lượng thực tế phân loại:",
    identify_impact_calc_title: "Định lượng lợi ích môi trường khi tái chế",
    identify_co2_saved: "CO2e cắt giảm",
    identify_water_saved: "Nước sạch tiết kiệm",
    identify_energy_saved: "Điện năng tiết kiệm",
    identify_landfill_avoided: "Tránh chôn lấp",
    identify_btn_add_basket: "Ghi nhận vào Nhật Ký Xanh",
    identify_btn_added_basket: "Đã thêm vào Nhật Ký Xanh",
    identify_btn_report_issue: "Khiếu nại phân loại sai",
    identify_find_collectors: "Trạm thu gom chấp nhận loại rác này:",
    identify_no_collectors: "Chưa có trạm thu gom chuyên dụng cho loại rác này gần bạn.",

    // Environmental Impact View
    impact_title: "Bảng Đo Lường Tác Động Môi Trường",
    impact_subtitle: "Định lượng khoa học những đóng góp xanh của bạn và cộng đồng cho mục tiêu Net-Zero Việt Nam 2050.",
    impact_co2_total: "Tổng CO2e cắt giảm",
    impact_co2_desc: "Tương đương lượng hấp thụ của rừng",
    impact_water_total: "Nước sạch tiết kiệm",
    impact_water_desc: "Tương đương số ngày dùng nước của gia đình",
    impact_energy_total: "Điện năng tiết kiệm",
    impact_energy_desc: "Đủ thắp sáng đèn LED trong nhiều ngày",
    impact_trees_equiv: "Cây xanh tương đương",
    impact_trees_desc: "Quy đổi theo chuẩn EPA / IPCC",
    impact_chart_monthly: "Diễn biến giảm phát thải theo tháng",
    impact_chart_category: "Cơ cấu đóng góp theo từng nhóm vật liệu",
    impact_formula_title: "Cơ sở khoa học và công thức tính toán",
    impact_formula_desc: "Dựa trên hệ số phát thải chu kỳ sống (LCA) của Viện Chiến lược Môi trường & Bộ TN&MT.",
    impact_basket_title: "Giỏ rác xanh hôm nay",
    impact_basket_empty: "Bạn chưa ghi nhận vật liệu nào hôm nay. Hãy quét rác tại mục Nhận diện AI!",
    impact_basket_commit: "Lưu nhật ký & Nhận điểm Eco",

    // Collection Points View
    map_title: "Bản Đồ Điểm Thu Gom & Ve Chai Công Nghệ",
    map_subtitle: "Tra cứu mạng lưới các trạm thu gom rác tái chế, thùng thu hồi pin và cơ sở kinh tế tuần hoàn tại địa phương.",
    map_search_placeholder: "Tìm kiếm theo tên trạm, địa chỉ, quận huyện...",
    map_filter_all: "Tất cả vật liệu",
    map_accepted_materials: "Vật liệu tiếp nhận",
    map_get_directions: "Chỉ đường trên Google Maps",
    map_phone: "Điện thoại liên hệ",
    map_address: "Địa chỉ",
    map_operating_hours: "Giờ hoạt động",
    map_points_count: "điểm thu gom đang hoạt động",
    map_detail_title: "Thông tin chi tiết điểm thu gom",

    // Knowledge Hub View
    knowledge_title: "Học Viện Kinh Tế Tuần Hoàn",
    knowledge_subtitle: "Cẩm nang tri thức xanh, hướng dẫn phân loại rác và cẩm nang sống bền vững dành cho học sinh - sinh viên.",
    knowledge_search_placeholder: "Tìm kiếm bài viết, tài liệu, mẹo tái chế...",
    knowledge_category_all: "Tất cả bài viết",
    knowledge_category_plastics: "Phân loại nhựa",
    knowledge_category_circular: "Kinh tế tuần hoàn",
    knowledge_category_climate: "Biến đổi khí hậu",
    knowledge_category_ewaste: "Pin & Rác điện tử",
    knowledge_read_time: "phút đọc",
    knowledge_read_more: "Đọc toàn bộ bài viết",
    knowledge_key_takeaways: "Điểm cốt lõi cần nhớ",
    knowledge_close: "Đóng cửa sổ",

    // Quiz View
    quiz_title: "Đố Vui Phân Loại & Đấu Trường Tri Thức",
    quiz_subtitle: "Kiểm tra sự am hiểu của bạn về phân loại rác tại nguồn, tích lũy điểm thưởng và mở khóa danh hiệu Eco-Master.",
    quiz_btn_start: "Bắt đầu làm bài trắc nghiệm",
    quiz_question_num: "Câu hỏi",
    quiz_next: "Câu tiếp theo",
    quiz_submit: "Nộp bài & Xem kết quả",
    quiz_retake: "Làm lại bài thi",
    quiz_score_title: "Kết quả bài trắc nghiệm của bạn",
    quiz_explanation: "Giải thích khoa học",
    quiz_correct: "Chính xác!",
    quiz_incorrect: "Chưa chính xác!",
    quiz_badges_earned: "Huy hiệu bạn đã nhận được:",

    // Leaderboard & Progress
    leaderboard_title: "Bảng Vàng Danh Dự Eco-Warriors",
    leaderboard_subtitle: "Vinh danh các đại sứ xanh tiên phong và học sinh có đóng góp giảm phát thải tích cực nhất.",
    leaderboard_rank: "Hạng",
    leaderboard_warrior: "Đại sứ / Học sinh",
    leaderboard_country: "Khu vực",
    leaderboard_co2: "CO2 Cắt Giảm",
    leaderboard_weight: "Khối Lượng",
    leaderboard_cheer: "Cổ vũ 👏",
    leaderboard_cheered: "Đã cổ vũ ❤️",
    progress_title: "Hồ Sơ Danh Hiệu & Tiến Trình Xanh",
    progress_subtitle: "Hành trình tích lũy điểm Eco, thăng cấp đại sứ và bộ sưu tập huy hiệu phân loại rác.",
    progress_level: "Cấp độ hiện tại",
    progress_badges_unlocked: "Huy hiệu đã mở khóa",
    progress_export_pdf: "Xuất chứng nhận Eco-Warrior (PDF)",

    // AI Chat Assistant
    chat_title: "Trợ Lý Môi Trường EcoVision AI",
    chat_subtitle: "Trò chuyện trực tiếp cùng trợ lý AI để hỏi đáp về mọi thắc mắc phân loại rác, tái chế và khoa học khí hậu.",
    chat_placeholder: "Nhập câu hỏi hoặc tải ảnh để trợ lý phân tích...",
    chat_send: "Gửi",
    chat_upload_image: "Đính kèm ảnh rác thải",
    chat_disclaimer: "Câu trả lời được hỗ trợ bởi mô hình Google Gemini và cơ sở dữ liệu môi trường Việt Nam.",
    chat_sample_1: "Làm thế nào để phân biệt nhựa số 1 (PET) và nhựa số 2 (HDPE)?",
    chat_sample_2: "Pin cũ sau khi dùng xong nên xử lý thế nào để không hại nguồn nước?",
    chat_sample_3: "Hộp sữa giấy (Tetra Pak) có thể tái chế thành sản phẩm gì?",

    // About View
    about_title: "Thuyết Minh Đề Tài Nghiên Cứu",
    about_subtitle: "Dự án ứng dụng Trí Tuệ Nhân Tạo trong phân loại rác thải tại nguồn và đánh giá tác động môi trường.",
    about_research_goals: "Mục tiêu & Ý nghĩa đề tài",
    about_circular_model: "Mô hình Kinh tế tuần hoàn",
    about_tech_stack: "Kiến trúc công nghệ & AI",
    about_authors: "Nhóm tác giả & Giáo viên hướng dẫn",

    // Admin View
    admin_title: "Trung Tâm Quản Trị Hệ Thống",
    admin_status_online: "Hệ thống hoạt động bình thường",
    admin_tab_dashboard: "Tổng Quan Hệ Thống",
    admin_tab_materials: "Danh Mục Vật Liệu",
    admin_tab_points: "Trạm Thu Gom Rác",
    admin_tab_articles: "Bài Viết Học Viện",
    admin_tab_quiz: "Đố Vui Trắc Nghiệm",
    admin_tab_feedback: "Khiếu Nại Phân Loại AI",
    admin_tab_users: "Phân Quyền Thành Viên",
    admin_tab_audit: "Nhật Ký Bảo Mật (Audit)",
    admin_tab_notifications: "Phát Sóng Thông Báo",
    admin_btn_export_pdf: "Xuất Báo Cáo KHKT (PDF)",
    admin_btn_sync: "Đồng bộ dữ liệu",

    // Auth / Login
    login_title: "Hệ Thống EcoVision AI",
    login_subtitle: "Ứng dụng trí tuệ nhân tạo phân loại rác & lượng hóa phát thải",
    login_tab_student: "Học sinh / Thành viên",
    login_tab_admin: "Ban Quản Trị (Admin)",
    login_email: "Địa chỉ Email",
    login_password: "Mật khẩu",
    login_btn_submit: "Đăng nhập ngay",
    login_google_btn: "Đăng nhập với Google Workspace",
    login_demo_hint: "Tài khoản mẫu: student@ecovision.vn hoặc admin@ecovision.vn (Mật khẩu: 123)",

    // Common
    common_loading: "Đang tải dữ liệu...",
    common_error: "Đã xảy ra lỗi, vui lòng thử lại.",
    common_success: "Thao tác thành công!",
    common_save: "Lưu thay đổi",
    common_cancel: "Hủy bỏ",
    common_delete: "Xóa",
    common_edit: "Chỉnh sửa",
    common_close: "Đóng",
    common_kg: "kg",
    common_grams: "gam",
    common_points: "điểm",
  },
  en: {
    // Navigation
    nav_home: "Home",
    nav_identify: "AI Scanner",
    nav_impact: "Eco Impact",
    nav_collection: "Drop-off Points",
    nav_knowledge: "Green Academy",
    nav_leaderboard: "Eco-Warriors Hall",
    nav_progress: "Green Badges",
    nav_quiz: "Eco Quiz",
    nav_chat: "AI Assistant",
    nav_about: "About Project",
    nav_admin: "Administrator",
    nav_explore: "Explore",
    nav_schedule: "Pickup Schedule",
    nav_profile: "My Profile",
    nav_my_badges: "My Achievements",
    nav_notifications_config: "Notification Settings",
    nav_logout: "Sign Out",
    nav_student_portal: "Student / Community Portal",
    nav_admin_portal: "System Control Center",
    nav_switch_lang: "Language",

    // Header & Theme
    theme_light: "Light Theme",
    theme_dark: "Dark Theme",
    notifications_title: "Notifications & Pickup Schedules",
    user_role_admin: "Administrator",
    user_role_student: "Student / Member",

    // Home View
    home_badge: "Circular Economy & AI 5.0",
    home_hero_title: "Smart Waste Sorting with EcoVision AI",
    home_hero_subtitle: "Empowered by computer vision and Gemini AI for instant waste classification, CO2 reduction estimation, and circular material lifecycle optimization in Vietnam.",
    home_cta_identify: "Start AI Waste Scan",
    home_cta_map: "Locate Nearest Drop-off Points",
    home_stats_users: "Active Students",
    home_stats_co2: "Kg CO2 Abated",
    home_stats_rate: "AI Recognition Accuracy",
    home_stats_points: "Collection Stations",
    home_features_title: "Comprehensive Eco Ecosystem",
    home_features_subtitle: "Engineered to promote green educational practices, school digital transformation, and sustainable living.",
    home_feature_ai_title: "Multi-Material AI Vision",
    home_feature_ai_desc: "Real-time recognition via photo and live camera, with automated 3D volume and weight estimation.",
    home_feature_impact_title: "Net-Zero Impact Analytics",
    home_feature_impact_desc: "Calculate abated CO2e, clean water conservation, and energy saved based on LCA scientific standards.",
    home_feature_map_title: "Smart Drop-off Point Map",
    home_feature_map_desc: "Integrated GPS routing to over 10 verified recycling centers, battery drop-boxes, and tech scrap stations.",
    home_feature_knowledge_title: "Circular Economy Hub",
    home_feature_knowledge_desc: "Multimedia knowledge repository covering waste sorting guidelines, upcycling ideas, and sustainability.",
    home_habits_title: "7-Day Green Challenge",
    home_habits_subtitle: "Build daily source-sorting habits to earn Eco Points and climb the ranks.",
    home_habits_streak: "Active Daily Streak",
    home_habits_complete: "Completed",
    home_habits_points_earned: "Bonus Points",

    // AI Identify View
    identify_title: "Smart AI Waste Recognition & Sorting",
    identify_subtitle: "Upload an image or turn on the camera for AI material identification, 3D metric calculation, and source pre-treatment instructions.",
    identify_tab_upload: "Upload Image",
    identify_tab_camera: "Live Camera Capture",
    identify_tab_demo: "Quick Demo Samples",
    identify_drop_title: "Drag and drop your image here or",
    identify_drop_desc: "Supports PNG, JPG, WEBP up to 10MB",
    identify_btn_choose: "Browse from Library",
    identify_btn_capture: "Capture Photo",
    identify_btn_analyze: "Analyze with Gemini AI",
    identify_btn_analyzing: "Analyzing image with AI...",
    identify_btn_clear: "Reset & Clear",
    identify_demo_select: "Select a sample material to test instantly:",
    identify_demo_hint: "Fast presentation mode with pre-calibrated sample items.",
    identify_camera_start: "Open Device Camera",
    identify_camera_stop: "Close Camera",
    identify_camera_permission_err: "Unable to access device camera. Please check your browser permissions.",
    identify_result_title: "AI Classification Result",
    identify_confidence: "Confidence Score",
    identify_category: "Waste Category",
    identify_recyclable_yes: "Recyclable",
    identify_recyclable_no: "Non-Recyclable",
    identify_treatment_guide: "Source Pre-treatment Steps",
    identify_reuse_potential: "Creative Upcycling Ideas",
    identify_warning: "Safety Precautions",
    identify_top_predictions: "Top 3 AI Predictions",
    identify_smart_estimator: "Smart 3D Volume & Weight Estimator",
    identify_dimensions: "Estimated 3D Dimensions",
    identify_volume: "Volume",
    identify_density: "Material Density",
    identify_fill_ratio: "Fill Ratio / Shell Density",
    identify_calculated_weight: "Calculated Weight",
    identify_calib_title: "Measurement Calibration",
    identify_calib_desc: "Adjust bounding dimensions or fill density for fine-tuned precision.",
    identify_weight_custom: "Actual Material Weight:",
    identify_impact_calc_title: "Environmental Benefits of Recycling This Item",
    identify_co2_saved: "CO2e Abated",
    identify_water_saved: "Clean Water Saved",
    identify_energy_saved: "Energy Conserved",
    identify_landfill_avoided: "Landfill Diverted",
    identify_btn_add_basket: "Log to Green Journal",
    identify_btn_added_basket: "Added to Green Journal",
    identify_btn_report_issue: "Report Classification Feedback",
    identify_find_collectors: "Matching Drop-off Points for This Item:",
    identify_no_collectors: "No specialized collection station for this item nearby yet.",

    // Environmental Impact View
    impact_title: "Environmental Impact Dashboard",
    impact_subtitle: "Quantify your real ecological contributions towards Vietnam's 2050 Net-Zero greenhouse gas emissions target.",
    impact_co2_total: "Total CO2e Abated",
    impact_co2_desc: "Equivalent to forest sequestration",
    impact_water_total: "Clean Water Saved",
    impact_water_desc: "Equivalent to family daily water usage",
    impact_energy_total: "Energy Conserved",
    impact_energy_desc: "Sufficient to power LED bulbs for days",
    impact_trees_equiv: "Trees Equivalent",
    impact_trees_desc: "Calculated using EPA / IPCC standards",
    impact_chart_monthly: "Monthly Emission Abatement Trend",
    impact_chart_category: "Contribution Breakdown by Material",
    impact_formula_title: "Scientific Foundation & LCA Formulas",
    impact_formula_desc: "Based on Life Cycle Assessment (LCA) data from MONRE and international climate benchmarks.",
    impact_basket_title: "Today's Green Basket",
    impact_basket_empty: "No items logged today. Scan waste in the AI Scanner to record your impact!",
    impact_basket_commit: "Save Journal & Earn Eco Points",

    // Collection Points View
    map_title: "Drop-off Stations & Tech Scrap Map",
    map_subtitle: "Locate nearby verified drop-off hubs, e-waste bins, and circular collection facilities.",
    map_search_placeholder: "Search by station name, address, district...",
    map_filter_all: "All Materials",
    map_accepted_materials: "Accepted Materials",
    map_get_directions: "Directions on Google Maps",
    map_phone: "Contact Phone",
    map_address: "Address",
    map_operating_hours: "Operating Hours",
    map_points_count: "active collection stations",
    map_detail_title: "Drop-off Station Information",

    // Knowledge Hub View
    knowledge_title: "Circular Economy Green Academy",
    knowledge_subtitle: "Educational guides, waste sorting handbooks, and sustainable lifestyle articles for students.",
    knowledge_search_placeholder: "Search articles, research papers, recycling tips...",
    knowledge_category_all: "All Articles",
    knowledge_category_plastics: "Plastic Sorting",
    knowledge_category_circular: "Circular Economy",
    knowledge_category_climate: "Climate Change",
    knowledge_category_ewaste: "Batteries & E-Waste",
    knowledge_read_time: "min read",
    knowledge_read_more: "Read Full Article",
    knowledge_key_takeaways: "Key Takeaways",
    knowledge_close: "Close Window",

    // Quiz View
    quiz_title: "Eco Trivia & Knowledge Arena",
    quiz_subtitle: "Test your understanding of source waste sorting, earn bonus Eco Points, and unlock Eco-Master badges.",
    quiz_btn_start: "Start Knowledge Challenge",
    quiz_question_num: "Question",
    quiz_next: "Next Question",
    quiz_submit: "Submit & View Results",
    quiz_retake: "Retake Quiz",
    quiz_score_title: "Your Challenge Score",
    quiz_explanation: "Scientific Explanation",
    quiz_correct: "Correct!",
    quiz_incorrect: "Incorrect!",
    quiz_badges_earned: "Badges Earned:",

    // Leaderboard & Progress
    leaderboard_title: "Eco-Warriors Hall of Fame",
    leaderboard_subtitle: "Honoring youth ambassadors and active students leading the charge in emissions reduction.",
    leaderboard_rank: "Rank",
    leaderboard_warrior: "Ambassador / Student",
    leaderboard_country: "Region",
    leaderboard_co2: "CO2 Abated",
    leaderboard_weight: "Total Weight",
    leaderboard_cheer: "Cheer 👏",
    leaderboard_cheered: "Cheered ❤️",
    progress_title: "Green Achievements & Progression",
    progress_subtitle: "Your Eco Points journey, ambassador rank progression, and badges collection.",
    progress_level: "Current Tier",
    progress_badges_unlocked: "Unlocked Badges",
    progress_export_pdf: "Export Eco-Warrior Certificate (PDF)",

    // AI Chat Assistant
    chat_title: "EcoVision AI Environmental Assistant",
    chat_subtitle: "Direct interactive guidance powered by Gemini AI for waste sorting, recycling, and climate science queries.",
    chat_placeholder: "Type a question or upload a picture for AI analysis...",
    chat_send: "Send",
    chat_upload_image: "Attach Waste Photo",
    chat_disclaimer: "Answers are powered by Google Gemini and environmental science datasets.",
    chat_sample_1: "How do I distinguish between #1 (PET) and #2 (HDPE) plastics?",
    chat_sample_2: "What is the safest way to dispose of used batteries?",
    chat_sample_3: "Can Tetra Pak beverage cartons be recycled into new products?",

    // About View
    about_title: "Scientific Research Project Overview",
    about_subtitle: "AI-driven source waste classification and environmental impact assessment for the circular economy.",
    about_research_goals: "Project Objectives & Significance",
    about_circular_model: "Circular Economy Framework",
    about_tech_stack: "Tech Stack & AI Architecture",
    about_authors: "Authors & Advisors",

    // Admin View
    admin_title: "System Control Center",
    admin_status_online: "All services operational",
    admin_tab_dashboard: "System Overview",
    admin_tab_materials: "Materials Catalog",
    admin_tab_points: "Drop-off Stations",
    admin_tab_articles: "Academy Articles",
    admin_tab_quiz: "Trivia Questions",
    admin_tab_feedback: "AI Classification Feedback",
    admin_tab_users: "User Roles & Permissions",
    admin_tab_audit: "Security Audit Logs",
    admin_tab_notifications: "Broadcast Notifications",
    admin_btn_export_pdf: "Export Science Report (PDF)",
    admin_btn_sync: "Sync Data",

    // Auth / Login
    login_title: "EcoVision AI Platform",
    login_subtitle: "Artificial intelligence for waste sorting & carbon footprint quantification",
    login_tab_student: "Student / Member",
    login_tab_admin: "Administrator (Admin)",
    login_email: "Email Address",
    login_password: "Password",
    login_btn_submit: "Sign In",
    login_google_btn: "Sign in with Google Workspace",
    login_demo_hint: "Demo credentials: student@ecovision.vn or admin@ecovision.vn (Password: 123)",

    // Common
    common_loading: "Loading data...",
    common_error: "An error occurred. Please try again.",
    common_success: "Operation successful!",
    common_save: "Save Changes",
    common_cancel: "Cancel",
    common_delete: "Delete",
    common_edit: "Edit",
    common_close: "Close",
    common_kg: "kg",
    common_grams: "g",
    common_points: "pts",
  }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: keyof Translations) => string;
  translations: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("ecovision_lang");
    return (saved === "en" || saved === "vi") ? saved : "vi";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("ecovision_lang", lang);
  };

  const toggleLanguage = () => {
    const nextLang: Language = language === "vi" ? "en" : "vi";
    setLanguage(nextLang);
  };

  const t = (key: keyof Translations): string => {
    return translations[language][key] || translations["vi"][key] || (key as string);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t, translations: translations[language] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
