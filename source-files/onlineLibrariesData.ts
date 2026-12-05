export interface OnlineLibrary {
  id: string;
  name: string;
  organization: string;
  category: "Kinh tế tuần hoàn" | "Ô nhiễm nhựa & Đại dương" | "Dữ liệu toàn cầu" | "Chính sách & Quy chuẩn" | "Giáo dục môi trường";
  description: string;
  url: string;
  embedUrl: string;
  thumbnail: string;
  badge: string;
  highlights: string[];
  language: "Tiếng Việt" | "Tiếng Anh" | "Song ngữ";
  allowDirectEmbed: boolean;
}

export const ONLINE_ENVIRONMENTAL_LIBRARIES: OnlineLibrary[] = [
  {
    id: "lib-owid-plastic",
    name: "Cơ sở Dữ liệu Ô nhiễm Rác thải Nhựa Toàn cầu",
    organization: "Our World in Data (Đại học Oxford)",
    category: "Dữ liệu toàn cầu",
    description: "Kho dữ liệu và biểu đồ khoa học tương tác toàn diện nhất thế giới về sản lượng nhựa, lượng rác thải thải ra đại dương, tỷ lệ tái chế theo từng quốc gia.",
    url: "https://ourworldindata.org/plastic-pollution",
    embedUrl: "https://ourworldindata.org/plastic-pollution",
    thumbnail: "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&q=80&w=600",
    badge: "Dữ liệu mở khoa học",
    highlights: [
      "Biểu đồ tương tác thời gian thực về dòng chảy rác nhựa",
      "Thống kê tỷ lệ rác thải nhựa đại dương theo dòng sông",
      "Tài liệu phân tích tác động của vi nhựa tới sinh vật biển"
    ],
    language: "Tiếng Anh",
    allowDirectEmbed: true
  },
  {
    id: "lib-unep-plastics",
    name: "Cổng Thông tin Tương tác Beat Plastic Pollution",
    organization: "Chương trình Môi trường Liên Hợp Quốc (UNEP)",
    category: "Ô nhiễm nhựa & Đại dương",
    description: "Thư viện truyền thông tương tác của Liên Hợp Quốc về cuộc khủng hoảng rác thải nhựa, các giải pháp kinh tế tuần hoàn và hành động của các chính phủ trên toàn cầu.",
    url: "https://www.unep.org/interactives/beat-plastic-pollution/",
    embedUrl: "https://www.unep.org/interactives/beat-plastic-pollution/",
    thumbnail: "https://images.unsplash.com/photo-1526951521990-d7032309c5b9?auto=format&fit=crop&q=80&w=600",
    badge: "Liên Hợp Quốc (UN)",
    highlights: [
      "Cẩm nang hướng dẫn sống không rác nhựa dùng một lần",
      "Thỏa ước quốc tế về chống ô nhiễm nhựa toàn cầu",
      "Các mô hình tái chế tuần hoàn thành công tại các quốc gia đang phát triển"
    ],
    language: "Tiếng Anh",
    allowDirectEmbed: true
  },
  {
    id: "lib-owid-waste",
    name: "Báo cáo Toàn cầu về Quản lý Chất thải Rắn (Waste Management)",
    organization: "Our World in Data & World Bank",
    category: "Dữ liệu toàn cầu",
    description: "Bộ dữ liệu tương tác theo dõi khối lượng chất thải sinh hoạt bình quân đầu người, các phương thức xử lý (chôn lấp, thiêu đốt, tái chế) trên 190 quốc gia.",
    url: "https://ourworldindata.org/waste-management",
    embedUrl: "https://ourworldindata.org/waste-management",
    thumbnail: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=600",
    badge: "Báo cáo nghiên cứu",
    highlights: [
      "Bản đồ nhiệt lượng phát sinh rác thải đô thị toàn cầu",
      "Dự báo xu hướng phát sinh rác thải đến năm 2050",
      "So sánh hiệu quả thu hồi năng lượng từ rác thải"
    ],
    language: "Tiếng Anh",
    allowDirectEmbed: true
  },
  {
    id: "lib-ellen-macarthur",
    name: "Thư viện Kinh tế Tuần hoàn (Circular Economy Hub)",
    organization: "Ellen MacArthur Foundation",
    category: "Kinh tế tuần hoàn",
    description: "Tổ chức tiên phong toàn cầu về kinh tế tuần hoàn. Thư viện cung cấp các báo cáo chuyên sâu, tài liệu giảng dạy và khung thiết kế sản phẩm không rác thải.",
    url: "https://www.ellenmacarthurfoundation.org/topics/circular-economy-introduction/overview",
    embedUrl: "https://www.ellenmacarthurfoundation.org/topics/circular-economy-introduction/overview",
    thumbnail: "https://images.unsplash.com/photo-1516216628859-9bccecab13ca?auto=format&fit=crop&q=80&w=600",
    badge: "Chuẩn mực Tuần hoàn",
    highlights: [
      "3 nguyên lý nền tảng của nền kinh tế tuần hoàn",
      "Thư viện sáng kiến vật liệu sinh học thay thế nhựa",
      "Khung chính sách tuần hoàn cho các chuỗi cung ứng"
    ],
    language: "Tiếng Anh",
    allowDirectEmbed: false
  },
  {
    id: "lib-wwf-plasticsmart",
    name: "Đô thị Giảm Nhựa Châu Á & Việt Nam (Plastic Smart Cities)",
    organization: "Tổ chức Quốc tế về Bảo tồn Thiên nhiên (WWF)",
    category: "Ô nhiễm nhựa & Đại dương",
    description: "Nền tảng tri thức và thực hành tốt nhất nhằm hỗ trợ các thành phố tại Việt Nam (Huế, Đà Nẵng, Phú Quốc, Tân An...) giảm thiểu 30% lượng thất thoát rác nhựa vào tự nhiên.",
    url: "https://plasticsmartcities.org/",
    embedUrl: "https://plasticsmartcities.org/",
    thumbnail: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=600",
    badge: "WWF Việt Nam",
    highlights: [
      "Các điển hình giảm nhựa tại trường học và khu du lịch Việt Nam",
      "Sổ tay phân loại rác thải tại nguồn cho đô thị ven biển",
      "Mạng lưới kết nối các đơn vị tái chế cộng đồng"
    ],
    language: "Song ngữ",
    allowDirectEmbed: true
  },
  {
    id: "lib-epa-recycle",
    name: "Cẩm nang Quy chuẩn Tái chế Quốc tế (EPA Recycle)",
    organization: "Cơ quan Bảo vệ Môi trường Hoa Kỳ (US EPA)",
    category: "Chính sách & Quy chuẩn",
    description: "Thư viện hướng dẫn phân biệt 7 loại mã nhựa chuẩn (SPI Codes 1-7), cách ủ rác hữu cơ tại gia (Composting) và xử lý an toàn pin/rác điện tử.",
    url: "https://www.epa.gov/recycle",
    embedUrl: "https://www.epa.gov/recycle",
    thumbnail: "https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&q=80&w=600",
    badge: "Quy chuẩn Kỹ thuật",
    highlights: [
      "Bảng phân loại chi tiết nhựa từ số 1 (PETE) đến số 7 (OTHER)",
      "Quy trình ủ rác thực phẩm tạo phân bón cho cây trồng",
      "Hướng dẫn an toàn khi thu gom linh kiện điện tử cũ"
    ],
    language: "Tiếng Anh",
    allowDirectEmbed: false
  },
  {
    id: "lib-wiki-waste",
    name: "Bách khoa Toàn thư Quản lý Chất thải (Waste Management Portal)",
    organization: "Wikipedia Commons & Môi trường",
    category: "Giáo dục môi trường",
    description: "Thư viện bách khoa mở chứa đựng toàn bộ các khái niệm học thuật, phương pháp xử lý vật lý - hóa học - sinh học và lịch sử quản lý rác thải loài người.",
    url: "https://en.wikipedia.org/wiki/Waste_management",
    embedUrl: "https://en.wikipedia.org/wiki/Waste_management",
    thumbnail: "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&q=80&w=600",
    badge: "Bách khoa Toàn thư",
    highlights: [
      "Khái niệm và phân loại chất thải công nghiệp vs sinh hoạt",
      "Công nghệ xử lý rác hiện đại: Nhiệt phân, Đốt phát điện (Waste-to-Energy)",
      "Các tiêu chuẩn quốc tế về phân loại tại nguồn ISO 14001"
    ],
    language: "Tiếng Anh",
    allowDirectEmbed: true
  },
  {
    id: "lib-earthday-plastics",
    name: "Thư viện Chiến dịch Môi trường Toàn cầu (Earth Day Planet vs. Plastics)",
    organization: "EarthDay.org",
    category: "Giáo dục môi trường",
    description: "Bộ tài liệu giáo dục sinh thái, bảng hỏi trắc nghiệm, cẩm nang hành động của Ngày Trái Đất nhằm mục tiêu giảm 60% sản lượng nhựa đến năm 2040.",
    url: "https://www.earthday.org/planet-vs-plastics/",
    embedUrl: "https://www.earthday.org/planet-vs-plastics/",
    thumbnail: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=600",
    badge: "Ngày Trái Đất",
    highlights: [
      "Bộ công cụ truyền thông cho học sinh, sinh viên và giáo viên",
      "Tài liệu tác hại của vi nhựa đối với sức khỏe con người",
      "Các bước tổ chức sự kiện thu dọn rác và trồng cây"
    ],
    language: "Tiếng Anh",
    allowDirectEmbed: true
  }
];
