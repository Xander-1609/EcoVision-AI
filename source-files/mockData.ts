import { Material, WasteCategory, CollectionPoint, KnowledgeArticle, QuizQuestion } from "../app/types";

export const DEFAULT_MATERIALS: Material[] = [
  {
    id: "m-plastic-bottle",
    nameVi: "Chai nhựa PET (Chai nước khoáng/đồ uống)",
    nameEn: "PET Plastic Bottle",
    category: WasteCategory.PLASTIC,
    description: "Nhựa polyethylene terephthalate (PET) là loại nhựa phổ biến nhất dùng làm chai nước ngọt, nước uống đóng chai. Đây là loại nhựa có thể tái chế cao nhưng dễ bị nhiễm khuẩn nếu tái sử dụng nhiều lần để đựng thực phẩm.",
    recyclable: true,
    recyclabilityLevel: "High",
    reusePotential: "Có thể tái sử dụng làm chậu trồng cây mini, hộp đựng bút, dụng cụ lọc nước tự chế hoặc nén lại để làm gạch sinh thái (ecobrick). Không khuyên dùng đựng nước uống nóng.",
    decompositionTime: "450 - 500 năm",
    treatmentGuide: [
      "Đổ sạch toàn bộ chất lỏng còn sót lại bên trong chai.",
      "Rửa sơ lòng chai bằng nước sạch để loại bỏ mặn, đường hoặc sữa.",
      "Tháo nắp chai và vòng nhựa ở cổ chai (nếu tiện) vì chúng thường làm từ nhựa khác (HDPE/PP).",
      "Bóp dẹt/nén chai để giảm thể tích khi tích trữ và vận chuyển.",
      "Cho nắp chai và thân chai vào thùng rác tái chế (vật liệu nhựa)."
    ],
    warning: "Không đốt chai nhựa ở nhiệt độ thường vì sẽ giải phóng khí độc dioxin và furan cực kỳ có hại cho sức khỏe.",
    environmentalImpact: {
      co2SavedPerKg: 1.5,
      waterSavedPerKg: 5.5,
      energySavedPerKg: 14.2,
      landfillAvoidedPerKg: 1.0,
      source: "Hiệp hội Tái chế Chất thải Hoa Kỳ (EPA) & Viện Kinh tế Tuần hoàn Việt Nam"
    },
    sampleImage: "https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "m-cardboard",
    nameVi: "Thùng các-tông / Hộp bìa giấy",
    nameEn: "Cardboard Box",
    category: WasteCategory.PAPER_CARDBOARD,
    description: "Giấy bìa các-tông gợn sóng có tỷ lệ tái chế rất cao. Sợi xenlulozo trong giấy có thể tái chế từ 5-7 lần trước khi chúng quá ngắn và yếu.",
    recyclable: true,
    recyclabilityLevel: "High",
    reusePotential: "Rất thích hợp làm hộp lưu trữ đồ đạc, đồ chơi handmade cho trẻ em, bìa bọc bảo vệ, hoặc cắt nhỏ làm lớp lót giữ ẩm cho đất trồng cây.",
    decompositionTime: "2 - 5 tháng",
    treatmentGuide: [
      "Gỡ bỏ toàn bộ băng keo nhựa dính trên hộp các-tông.",
      "Gỡ các ghim kim loại hoặc nhãn dán nilông lớn nếu có.",
      "Bóp dẹt hộp để xếp chồng lên nhau gọn gàng, tránh làm ướt giấy.",
      "Đặt ở nơi khô ráo trước khi giao cho đơn vị thu gom rác tái chế."
    ],
    warning: "Nếu hộp các-tông bị bám bẩn bởi dầu mỡ thực phẩm (như hộp pizza), sợi giấy sẽ không thể tái chế được nữa. Hãy cắt bỏ phần dính dầu mỡ trước khi tái chế.",
    environmentalImpact: {
      co2SavedPerKg: 3.1,
      waterSavedPerKg: 26.0,
      energySavedPerKg: 4.1,
      landfillAvoidedPerKg: 1.0,
      source: "Hội đồng Công nghiệp Giấy Việt Nam & EPA Report"
    },
    sampleImage: "https://images.unsplash.com/photo-1595079676339-1534801ad6cf?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "m-aluminum-can",
    nameVi: "Lon nhôm (Lon nước ngọt/bia)",
    nameEn: "Aluminum Beverage Can",
    category: WasteCategory.METAL,
    description: "Lon nước ngọt được làm từ nhôm cao cấp. Nhôm là vật liệu tái chế hoàn hảo vì có thể tái chế vô hạn 100% mà không bị giảm chất lượng. Việc tái chế nhôm tiết kiệm tới 95% năng lượng so với khai thác nhôm nguyên sinh.",
    recyclable: true,
    recyclabilityLevel: "High",
    reusePotential: "Làm hộp đựng bút, móc khóa treo tường trang trí, hoặc sử dụng trong các mô hình thí nghiệm vật lý trường học.",
    decompositionTime: "80 - 100 năm",
    treatmentGuide: [
      "Đổ bỏ nước thừa trong lon để tránh côn trùng và mùi hôi.",
      "Súc qua bằng nước sạch.",
      "Để ráo nước.",
      "Có thể nén bẹp để tiết kiệm diện tích túi chứa.",
      "Thu gom chung vào nhóm phế liệu kim loại tái chế."
    ],
    environmentalImpact: {
      co2SavedPerKg: 9.1,
      waterSavedPerKg: 40.0,
      energySavedPerKg: 95.0,
      landfillAvoidedPerKg: 1.0,
      source: "The Aluminum Association & Bộ Tài nguyên Môi trường"
    },
    sampleImage: "https://images.unsplash.com/photo-1532634922-8fe0b757fb13?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "m-glass-bottle",
    nameVi: "Chai lọ thủy tinh",
    nameEn: "Glass Bottle",
    category: WasteCategory.GLASS,
    description: "Thủy tinh được làm từ cát silica tự nhiên, đá vôi và tro soda. Giống như nhôm, thủy tinh có thể tái chế vô hạn lần. Tuy nhiên, quy trình thu gom và vận chuyển đòi hỏi cẩn thận để tránh vỡ gây nguy hiểm.",
    recyclable: true,
    recyclabilityLevel: "High",
    reusePotential: "Rất tốt cho việc rửa sạch và dùng lại nhiều lần để đựng gia vị, ngâm rượu, hoặc cắm hoa trang trí nhà cửa.",
    decompositionTime: "Hơn 1 triệu năm",
    treatmentGuide: [
      "Tráng sạch cặn thức ăn, dầu mỡ hoặc chất lỏng bên trong chai lọ.",
      "Tháo nắp đậy (thường làm bằng nhựa hoặc sắt) để phân loại riêng.",
      "Tránh để lẫn thủy tinh xây dựng (thủy tinh chịu nhiệt, gương, bóng đèn) vào thủy tinh bao bì thông thường vì nhiệt độ nóng chảy của chúng khác nhau."
    ],
    warning: "Bóng đèn huỳnh quang cũ hỏng có chứa hơi thủy ngân độc hại, không được vứt chung với thủy tinh sinh hoạt thông thường mà phải thu gom riêng.",
    environmentalImpact: {
      co2SavedPerKg: 0.3,
      waterSavedPerKg: 1.2,
      energySavedPerKg: 2.5,
      landfillAvoidedPerKg: 1.0,
      source: "Glass Packaging Institute & Quy chuẩn Tái chế Châu Âu"
    },
    sampleImage: "https://images.unsplash.com/photo-1527061011665-3652c757a4d4?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "m-textile",
    nameVi: "Quần áo cũ / Sợi vải cotton",
    nameEn: "Cotton Textile",
    category: WasteCategory.TEXTILE,
    description: "Vải dệt từ sợi cotton tự nhiên có thể phân hủy sinh học và tái chế. Tuy nhiên, ngành công nghiệp thời trang nhanh tạo ra lượng lớn vải sợi pha trộn (polyester-cotton) rất khó tách lọc tái chế sinh học.",
    recyclable: true,
    recyclabilityLevel: "Medium",
    reusePotential: "Tặng quyên góp cho người cần nếu còn sử dụng tốt. Cắt nhỏ làm giẻ lau sàn, thảm chùi chân handmade, hoặc bọc đệm sưởi ấm cho thú cưng.",
    decompositionTime: "2 - 5 tháng (cotton nguyên chất)",
    treatmentGuide: [
      "Giặt sạch quần áo cũ và sấy khô để tránh ẩm mốc.",
      "Tách riêng khuy nút kim loại, khóa kéo nhựa (nếu có ý định cắt nhỏ tái chế sợi).",
      "Đóng gói kín và đem tới điểm thu gom quần áo từ thiện hoặc điểm thu hồi chuyên biệt."
    ],
    environmentalImpact: {
      co2SavedPerKg: 3.6,
      waterSavedPerKg: 2000.0, // Sản xuất 1kg vải cotton tốn cực kỳ nhiều nước, tái chế giúp tiết kiệm khổng lồ nước tưới tiêu và nhuộm
      energySavedPerKg: 12.0,
      landfillAvoidedPerKg: 1.0,
      source: "Global Fashion Agenda & Viện Dệt May Việt Nam"
    },
    sampleImage: "https://images.unsplash.com/photo-1542060748-10c28b629f6f?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "m-organic",
    nameVi: "Rác hữu cơ / Thực phẩm thừa",
    nameEn: "Organic Food Waste",
    category: WasteCategory.ORGANIC,
    description: "Rác hữu cơ gồm cuống rau, vỏ trái cây, bã trà, thức ăn thừa. Rác hữu cơ nếu chôn lấp chung với rác khác sẽ bị phân hủy yếm khí sinh ra khí Metan (CH4) - loại khí gây hiệu ứng nhà kính mạnh gấp 25 lần CO2.",
    recyclable: true,
    recyclabilityLevel: "High",
    reusePotential: "Ủ phân hữu cơ (compost) bón cho cây trồng tại nhà rất tốt. Ủ enzyme sinh học (GE) làm nước rửa bát sinh học hoặc lau nhà hữu cơ.",
    decompositionTime: "1 - 4 tuần",
    treatmentGuide: [
      "Tách riêng rác hữu cơ dễ phân hủy ngay tại nguồn nấu ăn bếp.",
      "Không trộn lẫn vỏ chai nhựa, bao bì gói bánh kẹo vào thùng rác hữu cơ.",
      "Có thể cho vào thùng ủ phân compost chuyên dụng hoặc rải men vi sinh khử mùi.",
      "Đựng trong túi tự hủy sinh học để đem đi đổ."
    ],
    warning: "Hạn chế bỏ xương lớn động vật, dầu mỡ chiên thừa số lượng lớn hoặc sữa hỏng vào thùng compost thông thường vì dễ gây bốc mùi hôi thối và thu hút động vật gặm nhấm.",
    environmentalImpact: {
      co2SavedPerKg: 0.9, // Tránh sinh khí metan tại bãi rác
      waterSavedPerKg: 0.5,
      energySavedPerKg: 0.1,
      landfillAvoidedPerKg: 1.0,
      source: "Bộ Nông nghiệp & Phát triển Nông thôn"
    },
    sampleImage: "https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "m-battery",
    nameVi: "Pin cũ đã qua sử dụng",
    nameEn: "AA Battery",
    category: WasteCategory.BATTERY,
    description: "Pin chứa nhiều kim loại nặng độc hại như chì, thủy ngân, cadmium và kẽm. Một viên pin cũ ném bừa bãi ra bãi rác có thể làm ô nhiễm 500 lít nước hoặc 1 mét khối đất trong vòng 50 năm.",
    recyclable: false,
    recyclabilityLevel: "None",
    reusePotential: "Không thể tái sử dụng thủ công tại nhà vì rò rỉ hóa chất độc hại gây bỏng da và ung thư cực kỳ nguy hiểm.",
    decompositionTime: "Hơn 100 năm (vỏ kim loại phân hủy chậm, chất độc tồn lưu mãi mãi)",
    treatmentGuide: [
      "Khi pin hết điện, tháo pin khỏi thiết bị ngay lập tức để tránh chảy nước axit phá hỏng mạch.",
      "Dùng băng dính dán kín hai đầu cực của pin để tránh hiện tượng đoản mạch gây cháy nổ khi thu gom.",
      "Chứa pin trong chai nhựa khô, đậy nắp kín.",
      "ệt đối không vứt chung vào thùng rác sinh hoạt thông thường.",
      "Mang chai chứa pin đến các điểm thu gom pin chuyên dụng gần nhất."
    ],
    warning: "CẢNH BÁO: Không bao giờ tháo vỏ pin, đập vỡ hoặc ném pin vào lò lửa vì pin có thể nổ mạnh và tỏa ra khí cực độc.",
    environmentalImpact: {
      co2SavedPerKg: 2.1,
      waterSavedPerKg: 500.0, // Tiết kiệm cực lớn nguồn nước không bị nhiễm độc kim loại nặng
      energySavedPerKg: 5.0,
      landfillAvoidedPerKg: 1.0,
      source: "Chương trình Việt Nam Tái Chế (Vietnam Recycles)"
    },
    sampleImage: "https://images.unsplash.com/photo-1622445262465-2481c4574875?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: "m-ewaste",
    nameVi: "Rác điện tử / Linh kiện điện thoại cũ",
    nameEn: "Electronic Waste",
    category: WasteCategory.E_WASTE,
    description: "Rác thải điện tử bao gồm bo mạch điện tử, sạc cũ, tai nghe hỏng, màn hình máy tính. Chúng chứa các kim loại quý như vàng, bạc, đồng nhưng cũng chứa nhiều độc chất như chì trong mối hàn, brom hóa chất chống cháy.",
    recyclable: true,
    recyclabilityLevel: "Medium",
    reusePotential: "Có thể tháo gỡ các linh kiện còn hoạt động để sửa chữa các thiết bị khác hoặc bán cho các cơ sở sửa chữa điện tử thu mua linh kiện cũ.",
    decompositionTime: "Hàng trăm năm",
    treatmentGuide: [
      "Lưu trữ rác điện tử ở nơi khô ráo, cao ráo, tránh xa tầm tay trẻ em.",
      "Hạn chế đập vỡ màn hình hoặc bo mạch vì có thể giải phóng bột phốt pho độc hại.",
      "Đem tới trạm thu hồi đồ điện tử chuyên sâu để được tháo dỡ đúng quy trình công nghiệp sinh thái bảo vệ môi trường."
    ],
    warning: "CẢNH BÁO: Không tự ý dùng axit để phân tách vàng/đồng từ bo mạch cũ tại nhà vì quá trình này sinh ra khí axit ngạt vô cùng độc hại cho hệ hô hấp.",
    environmentalImpact: {
      co2SavedPerKg: 10.5, // Giảm phát thải CO2 cực mạnh từ việc không phải khai mỏ kim loại mới
      waterSavedPerKg: 150.0,
      energySavedPerKg: 28.0,
      landfillAvoidedPerKg: 1.0,
      source: "Quy chuẩn môi trường WEEE châu Âu & Tổng cục Môi trường Việt Nam"
    },
    sampleImage: "https://images.unsplash.com/photo-1603126857599-f6e157fa2fe6?auto=format&fit=crop&q=80&w=600"
  }
];

export const DEFAULT_COLLECTION_POINTS: CollectionPoint[] = [
  {
    id: "cp-greenlife-hn",
    name: "Điểm Thu Gom Green Life - Hoàn Kiếm",
    address: "18 Hàng Quạt, Hàng Gai, Hoàn Kiếm, Hà Nội",
    latitude: 21.0319,
    longitude: 105.8501,
    acceptedMaterials: [WasteCategory.BATTERY, WasteCategory.E_WASTE, WasteCategory.PLASTIC, WasteCategory.PAPER_CARDBOARD, WasteCategory.METAL],
    phone: "0987 654 321",
    openingHours: "08:00 - 17:30 (Thứ 7 & Chủ Nhật hàng tuần)",
    description: "Tổ chức hoạt động đổi rác lấy sen đá, sách truyện cũ. Tiếp nhận thu gom đặc biệt các loại pin cũ nguy hại và rác điện tử gia đình."
  },
  {
    id: "cp-pin-hn",
    name: "Điểm Thu Hồi Pin Cũ Đống Đa",
    address: "40 Cát Linh, Chợ Dừa, Đống Đa, Hà Nội",
    latitude: 21.0294,
    longitude: 105.8291,
    acceptedMaterials: [WasteCategory.BATTERY, WasteCategory.E_WASTE],
    phone: "0912 345 678",
    openingHours: "08:00 - 17:00 (Từ thứ 2 đến thứ 6)",
    description: "Điểm chuyên sâu tiếp nhận pin tiểu, pin điện thoại, sạc dự phòng hư hỏng để vận chuyển về nhà máy xử lý chất thải độc hại."
  },
  {
    id: "cp-bachthao-hn",
    name: "Thùng Rác Phân Loại Công Viên Bách Thảo",
    address: "1 Hoàng Hoa Thám, Ngọc Hà, Ba Đình, Hà Nội",
    latitude: 21.0382,
    longitude: 105.8298,
    acceptedMaterials: [WasteCategory.PLASTIC, WasteCategory.PAPER_CARDBOARD, WasteCategory.METAL],
    phone: "024 3823 4567",
    openingHours: "06:00 - 21:00 (Mỗi ngày)",
    description: "Cụm thùng rác phân loại 3 màu thông minh đặt tại sảnh chính công viên, phục vụ người dân đi dạo và du khách."
  },
  {
    id: "cp-vnu-hn",
    name: "Trạm Xanh Sinh Viên - ĐH Quốc Gia Cầu Giấy",
    address: "144 Xuân Thủy, Dịch Vọng Hậu, Cầu Giấy, Hà Nội",
    latitude: 21.0368,
    longitude: 105.7825,
    acceptedMaterials: [WasteCategory.PLASTIC, WasteCategory.PAPER_CARDBOARD, WasteCategory.TEXTILE, WasteCategory.E_WASTE],
    phone: "0936 112 233",
    openingHours: "07:00 - 18:00 (Thứ 2 - Thứ 6)",
    description: "Mô hình trạm phân loại rác do CLB Môi Trường sinh viên quản lý, có hoạt động quy đổi điểm lấy giáo trình cũ."
  },
  {
    id: "cp-vincom-hn",
    name: "Thùng Phân Loại Rác Vincom Bà Triệu",
    address: "191 Bà Triệu, Lê Đại Hành, Hai Bà Trưng, Hà Nội",
    latitude: 21.0125,
    longitude: 105.8492,
    acceptedMaterials: [WasteCategory.PLASTIC, WasteCategory.GLASS, WasteCategory.METAL],
    phone: "024 3974 9999",
    openingHours: "09:30 - 22:00 (Mỗi ngày)",
    description: "Điểm thu gom sọt rác tái chế đặt tại tầng hầm B1 trung tâm thương mại Vincom Bà Triệu."
  },
  {
    id: "cp-hotay-hn",
    name: "Điểm Thu Gom Rác Điện Tử Hồ Tây",
    address: "684 Lạc Long Quân, Nhật Tân, Tây Hồ, Hà Nội",
    latitude: 21.0715,
    longitude: 105.8152,
    acceptedMaterials: [WasteCategory.E_WASTE, WasteCategory.BATTERY, WasteCategory.METAL],
    phone: "0978 445 566",
    openingHours: "08:00 - 17:00 (Hàng ngày)",
    description: "Trạm tiếp nhận thiết bị điện tử hư hỏng, bo mạch cũ thuộc chương trình Việt Nam Tái Chế."
  },
  {
    id: "cp-livesmart-hcm",
    name: "Trạm Sống Xanh Việt Nam - Quận 1",
    address: "120 Trần Hưng Đạo, Phường Phạm Ngũ Lão, Quận 1, TP. Hồ Chí Minh",
    latitude: 10.7681,
    longitude: 106.6905,
    acceptedMaterials: [WasteCategory.BATTERY, WasteCategory.E_WASTE, WasteCategory.PLASTIC, WasteCategory.TEXTILE, WasteCategory.GLASS],
    phone: "028 3838 1234",
    openingHours: "07:30 - 19:00 (Hàng ngày)",
    description: "Điểm thu gom cố định thuộc chiến dịch thành phố sạch. Có cân rác tính điểm đổi quà tiêu dùng sinh thái thân thiện."
  },
  {
    id: "cp-tramxanh-hcm",
    name: "Trạm Thu Gom Phân Loại Thảo Cầm Viên",
    address: "2 Nguyễn Bỉnh Khiêm, Bến Nghé, Quận 1, TP. Hồ Chí Minh",
    latitude: 10.7792,
    longitude: 106.7053,
    acceptedMaterials: [WasteCategory.PLASTIC, WasteCategory.PAPER_CARDBOARD, WasteCategory.METAL, WasteCategory.GLASS],
    phone: "0909 999 888",
    openingHours: "07:00 - 18:30 (Hàng ngày)",
    description: "Trạm thu gom mô hình giáo dục trực quan đặt cạnh cổng phụ Thảo Cầm Viên, khuyến khích các em nhỏ phân loại chai lọ khi tới tham quan."
  },
  {
    id: "cp-landmark-hcm",
    name: "Thùng Rác Tái Chế Thông Minh Landmark 81",
    address: "720A Điện Biên Phủ, Phường 22, Bình Thạnh, TP. Hồ Chí Minh",
    latitude: 10.7951,
    longitude: 106.7218,
    acceptedMaterials: [WasteCategory.PLASTIC, WasteCategory.METAL, WasteCategory.PAPER_CARDBOARD],
    phone: "028 3939 8888",
    openingHours: "08:00 - 22:00 (Mỗi ngày)",
    description: "Thùng rác phân loại cảm ứng thông minh tự động ép bẹp chai nhựa PET và lon nhôm đặt tại công viên bờ sông Landmark."
  },
  {
    id: "cp-lequydon-hcm",
    name: "Trạm Thu Gom Giấy & Quần Áo Lê Quý Đôn",
    address: "110 Nguyễn Thị Minh Khai, Phường 6, Quận 3, TP. Hồ Chí Minh",
    latitude: 10.7788,
    longitude: 106.6912,
    acceptedMaterials: [WasteCategory.PAPER_CARDBOARD, WasteCategory.TEXTILE],
    phone: "028 3930 4567",
    openingHours: "07:00 - 17:30 (Thứ 2 - Thứ 7)",
    description: "Trạm quy đổi quần áo cũ sạch sẽ quyên góp cho trẻ em vùng cao và thu gom bìa sách vở cũ tái chế."
  },
  {
    id: "cp-thaodien-hcm",
    name: "Điểm Đổi Rác Tái Chế Thảo Điền",
    address: "28 Thảo Điền, Phường Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh",
    latitude: 10.8035,
    longitude: 106.7328,
    acceptedMaterials: [WasteCategory.PLASTIC, WasteCategory.GLASS, WasteCategory.E_WASTE, WasteCategory.TEXTILE],
    phone: "0918 223 344",
    openingHours: "08:00 - 18:00 (Hàng ngày)",
    description: "Không gian cộng đồng thân thiện môi trường, tiếp nhận vỏ chai thủy tinh, đồ nhựa dẻo và áo quần cũ."
  },
  {
    id: "cp-crescent-hcm",
    name: "Thùng Phân Loại Rác Công Cộng Crescent Mall",
    address: "101 Tôn Dật Tiên, Tân Phú, Quận 7, TP. Hồ Chí Minh",
    latitude: 10.7291,
    longitude: 106.7182,
    acceptedMaterials: [WasteCategory.PLASTIC, WasteCategory.BATTERY, WasteCategory.METAL],
    phone: "028 5413 3333",
    openingHours: "10:00 - 22:00 (Mỗi ngày)",
    description: "Cụm điểm thu gom rác nhựa và hộp thu pin cúc áo gia đình đặt dọc tuyến hồ Bán Nguyệt."
  },
  {
    id: "cp-ecovn-dn",
    name: "Trung Tâm Thu Gom EcoVN - Đà Nẵng",
    address: "45 Lê Duẩn, Hải Châu 1, Hải Châu, Đà Nẵng",
    latitude: 16.0712,
    longitude: 108.2198,
    acceptedMaterials: [WasteCategory.BATTERY, WasteCategory.E_WASTE, WasteCategory.PLASTIC, WasteCategory.PAPER_CARDBOARD, WasteCategory.METAL, WasteCategory.GLASS, WasteCategory.TEXTILE],
    phone: "0236 3888 999",
    openingHours: "08:00 - 18:00 (Từ thứ 2 đến thứ 7)",
    description: "Trạm liên kết của Sở Tài nguyên Môi trường Đà Nẵng, tiếp nhận toàn bộ các dòng rác thải có thể phân loại tái chế."
  },
  {
    id: "cp-mykhe-dn",
    name: "Trạm Phân Loại Rác Bãi Biển Mỹ Khê",
    address: "Võ Nguyên Giáp, Phước Mỹ, Sơn Trà, Đà Nẵng",
    latitude: 16.0615,
    longitude: 108.2462,
    acceptedMaterials: [WasteCategory.PLASTIC, WasteCategory.METAL, WasteCategory.GLASS],
    phone: "0236 3987 123",
    openingHours: "24/7 (Phục vụ bãi biển)",
    description: "Trạm rác bờ biển sạch xanh ngăn chặn chai nhựa và lon nước rơi xuống biển bảo vệ động vật đại dương."
  },
  {
    id: "cp-pin-dn",
    name: "Điểm Thu Gom Pin & Rác Điện Tử Nguyễn Văn Linh",
    address: "180 Nguyễn Văn Linh, Vĩnh Trung, Thanh Khê, Đà Nẵng",
    latitude: 16.0601,
    longitude: 108.2115,
    acceptedMaterials: [WasteCategory.BATTERY, WasteCategory.E_WASTE],
    phone: "0905 123 789",
    openingHours: "08:00 - 17:30 (Thứ 2 - Thứ 6)",
    description: "Hộp thu pin cũ và thiết bị công nghệ hỏng đặt tại trung tâm điện máy Đà Nẵng."
  },
  {
    id: "cp-ninhkieu-ct",
    name: "Sọt Tái Chế Bến Ninh Kiều - Cần Thơ",
    address: "Hai Bà Trưng, Tân An, Ninh Kiều, Cần Thơ",
    latitude: 10.0325,
    longitude: 105.7861,
    acceptedMaterials: [WasteCategory.PLASTIC, WasteCategory.PAPER_CARDBOARD, WasteCategory.METAL, WasteCategory.GLASS],
    phone: "0292 3812 345",
    openingHours: "06:00 - 22:00 (Hàng ngày)",
    description: "Trạm rác mô hình xanh bảo vệ cảnh quan sông nước miền Tây, thu gom nhựa dùng một lần từ du khách."
  },
  {
    id: "cp-lachong-hp",
    name: "Thùng Rác Tái Chế Công Viên Lạc Hồng",
    address: "Trần Hưng Đạo, Hoàng Văn Thụ, Hồng Bàng, Hải Phòng",
    latitude: 20.8651,
    longitude: 106.6832,
    acceptedMaterials: [WasteCategory.PLASTIC, WasteCategory.PAPER_CARDBOARD, WasteCategory.BATTERY],
    phone: "0225 3842 111",
    openingHours: "07:00 - 20:00 (Hàng ngày)",
    description: "Cụm thùng rác phân loại khu vực trung tâm thành phố Cảng Hải Phòng."
  }
];

export const DEFAULT_ARTICLES: KnowledgeArticle[] = [
  {
    id: "art-1",
    title: "Phân loại rác tại nguồn: Nghĩa vụ pháp lý và Hành động thực tế từ 2025",
    slug: "phan-loai-rac-tai-nguon-tu-2025",
    category: "Chính sách & Lối sống",
    summary: "Tìm hiểu quy định phân loại rác thải sinh hoạt thành 3 nhóm cốt lõi theo Luật Bảo vệ môi trường và hướng dẫn thực hành đơn giản cho mỗi gia đình.",
    content: `### 1. Quy định mới của pháp luật về rác thải sinh hoạt

Theo Luật Bảo vệ môi trường mới nhất, từ ngày **01/01/2025**, việc phân loại rác thải sinh hoạt tại nguồn là quy định bắt buộc đối với mọi cá nhân, hộ gia đình và tổ chức. Việc không phân loại hoặc phân loại không đúng quy định sẽ bị từ chối thu gom và có thể bị phạt hành chính.

Quy định này nhằm giảm thiểu khối lượng rác chôn lấp, tối đa hóa lượng rác tái chế và thúc đẩy nền kinh tế tuần hoàn tại Việt Nam.

### 2. Ba nhóm rác cơ bản cần phân biệt

Mỗi gia đình cần trang bị hoặc phân khu vực rác nhà bếp thành 3 nhóm rõ rệt:

1. **Chất thải rắn có khả năng tái chế, tái sử dụng**: Bao gồm giấy, bìa các-tông, chai vỏ nhựa, lon nhôm kim loại, chai lọ thủy tinh... Nhóm này sẽ được chuyển giao cho các cơ sở thu mua phế liệu hoặc các nhà máy tái chế chuyên nghiệp.
2. **Chất thải thực phẩm (Rác hữu cơ)**: Gồm thức ăn thừa, cuống rau hỏng, vỏ trái cây, bã trà, xương động vật nhỏ... Nhóm này được thu gom riêng để làm phân bón hữu cơ compost hoặc thức ăn chăn nuôi.
3. **Chất thải sinh hoạt khác**: Các loại rác không tái chế được như tã bỉm, giấy vệ sinh bẩn, khẩu trang dùng một lần, sành sứ vỡ... Nhóm này sẽ được mang đi chôn lấp hoặc đốt phát điện hợp vệ sinh.

---

### 3. Những lợi ích thiết thực khi bạn phân loại rác đúng cách

* **Giảm tải cho môi trường**: Hạn chế diện tích các bãi rác khổng lồ đang gây ô nhiễm nguồn nước ngầm xung quanh thành phố.
* **Tiết kiệm tài nguyên quốc gia**: Tái chế 1 tấn giấy giúp cứu sống 17 cây gỗ lớn và tiết kiệm 26.000 lít nước sạch.
* **Giảm hiệu ứng nhà kính**: Việc chôn lấp rác thực phẩm hỗn tạp sinh ra lượng khí Metan cực lớn. Phân loại và ủ phân hữu cơ giúp giảm thiểu phát thải loại khí gây biến đổi khí hậu này.

*Hãy bắt đầu ngay hôm nay! Phân loại rác tại nguồn là biểu hiện của một lối sống hiện đại, có trách nhiệm với tương lai thế hệ mai sau.*`,
    thumbnail: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=600",
    readTime: "4 phút đọc",
    publishedAt: "01/08/2026"
  },
  {
    id: "art-2",
    title: "Mối họa giấu mặt: Vì sao chúng ta tuyệt đối không được ném Pin cũ vào sọt rác?",
    slug: "vi-sao-khong-nem-pin-cu-vao-sot-rac",
    category: "Chất thải nguy hại",
    summary: "Một viên pin nhỏ chứa hàng loạt kim loại nặng cực độc hại có thể làm ô nhiễm hàng trăm lít nước ngầm. Tìm hiểu cách thu gom pin cũ an toàn tại nhà.",
    content: `### 1. Thành phần độc hại bên trong viên pin nhỏ bé

Hầu hết các loại pin thông dụng hiện nay (pin tiểu AA, AAA, pin điện thoại, pin laptop, pin cúc áo...) đều hoạt động dựa trên các phản ứng hóa học chứa kim loại nặng như:
* **Chì (Pb)**: Gây tổn thương nghiêm trọng cho não bộ, hệ thần kinh và thận, đặc biệt nguy hại cho trẻ em.
* **Thủy ngân (Hg)**: Chất độc thần kinh cực mạnh, tích lũy trong chuỗi thức ăn (như cá) gây ngộ độc mãn tính.
* **Cadmium (Cd)**: Gây xơ cứng động mạch, suy thận, loãng xương và là một chất gây ung thư đã được chứng minh.
* **Axit sulfuric & Lithium**: Có tính ăn mòn cao, dễ cháy nổ khi gặp điều kiện ẩm ướt hoặc va đập mạnh.

### 2. Con đường đầu độc môi trường của pin cũ

Khi bạn vô tình ném một viên pin hết hạn vào sọt rác sinh hoạt:
1. Pin sẽ theo xe thu gom ra **bãi rác lộ thiên**.
2. Dưới tác động của mưa, ánh nắng mặt trời và axit sinh ra từ rác hữu cơ, lớp vỏ kim loại của pin sẽ nhanh chóng bị gỉ sét, bào mòn.
3. Các **hóa chất độc hại chảy tràn** ra bãi đất, thấm sâu xuống các tầng **nước ngầm** hoặc chảy ra sông ngòi.
4. Cây trồng hút nước ô nhiễm, cá sống dưới nước ngộ độc kim loại, và cuối cùng con người ăn các nông thủy sản này, khép kín chu trình nhiễm độc nguy hiểm.

---

### 3. Hướng dẫn thu gom pin cũ an toàn đúng cách tại nhà

Để ngăn chặn mối nguy này, hãy thực hiện quy trình đơn giản sau tại gia đình bạn:

* **Bước 1**: Chuẩn bị một chai nhựa khô ráo sạch sẽ hoặc một chiếc hộp có nắp đậy chặt. Dán nhãn bên ngoài ghi rõ **'PIN CŨ CHỜ THU GOM'**.
* **Bước 2**: Mỗi khi có pin hết điện từ điều khiển, đồ chơi, chuột máy tính... hãy dán một miếng băng dính nhỏ che kín hai đầu cực của pin (để tránh đoản mạch sinh nhiệt tự cháy). Sau đó thả pin vào hộp tích trữ.
* **Bước 3**: Để chai đựng pin ở nơi cao ráo, mát mẻ, tránh xa tầm tay trẻ em và vật nuôi.
* **Bước 4**: Khi chai đã đầy hoặc định kỳ 6 tháng một lần, hãy tra cứu bản đồ điểm thu gom của **EcoVision AI** để đem pin tới nộp cho các đơn vị xử lý rác thải nguy hại chuyên nghiệp.

*Một hành động nhỏ gom một viên pin là bạn đã cứu sống hàng trăm lít nước sạch cho thiên nhiên!*`,
    thumbnail: "https://images.unsplash.com/photo-1622445262465-2481c4574875?auto=format&fit=crop&q=80&w=600",
    readTime: "5 phút đọc",
    publishedAt: "28/07/2026"
  },
  {
    id: "art-3",
    title: "Kinh tế tuần hoàn: Khi rác thải không còn là điểm cuối của chu kỳ",
    slug: "kinh-te-tuan-hoan-vong-lap-xanh",
    category: "Kinh tế xanh",
    summary: "Khám phá mô hình kinh tế tuần hoàn - từ thiết kế bền vững, kéo dài vòng đời sản phẩm đến tái chế triệt để, hướng đi bắt buộc cho một Việt Nam bền vững.",
    content: `### 1. Sự bế tắc của Mô hình Kinh tế Tuyến tính truyền thống

Từ cuộc cách mạng công nghiệp, thế giới vận hành chủ yếu theo mô hình **Kinh tế tuyến tính (Linear Economy)**, tuân theo chuỗi hoạt động một chiều:
\`Khai thác tài nguyên\` -> \`Sản xuất hàng hóa\` -> \`Tiêu dùng\` -> \`Thải bỏ trực tiếp ra môi trường\`.

Mô hình này đang dẫn nhân loại tới khủng hoảng vì:
* Tài nguyên thiên nhiên dần cạn kiệt.
* Khối lượng rác thải khổng lồ vượt quá khả năng tự thanh lọc của Trái Đất.
* Biến đổi khí hậu, nước biển dâng và ô nhiễm vi nhựa toàn cầu đe dọa trực tiếp sự sinh tồn của muôn loài.

### 2. Kinh tế Tuần hoàn (Circular Economy) là gì?

Khác với nền kinh tế tuyến tính 'khai thác và vứt bỏ', **Kinh tế tuần hoàn** là một chu trình khép kín, được lấy cảm hứng từ các vòng lặp hoàn hảo trong tự nhiên (nơi không có khái niệm rác thải, chất thải của loài này là thức ăn của loài khác).

Nền kinh tế tuần hoàn vận hành dựa trên 3 nguyên tắc cốt lõi:
1. **Thiết kế loại bỏ chất thải và ô nhiễm**: Ngay từ khâu chế tạo sản phẩm, các kỹ sư phải tính toán làm sao để bao bì và linh kiện dễ dàng tháo rời, sửa chữa, nâng cấp hoặc tự phân hủy an toàn.
2. **Kéo dài tối đa vòng đời của sản phẩm và vật liệu**: Ưu tiên các hoạt động bảo trì, sửa chữa, tái sử dụng (Reuse), chia sẻ sản phẩm (như dịch vụ thuê pin điện thoại, thuê xe) thay vì mua mới liên tục.
3. **Tái sinh các hệ thống tự nhiên**: Trả lại các chất dinh dưỡng hữu cơ cho đất trồng dưới dạng compost sạch, hạn chế hóa chất nông nghiệp độc hại.

---

### 3. Vai trò của mỗi công dân trong nền Kinh tế Tuần hoàn

Nền kinh tế tuần hoàn không phải là câu chuyện vĩ mô của các nhà hoạch định chính sách, nó bắt nguồn từ thói quen tiêu dùng hàng ngày của chúng ta:

* **Tối giản nhu cầu**: Suy nghĩ kỹ trước khi mua sắm, từ chối túi nilông dùng một lần.
* **Tái sử dụng sáng tạo**: Biến những vỏ hộp carton, chai nhựa cũ thành những vật dụng tiện ích trong gia đình.
* **Phân loại triệt để**: Gửi đúng rác tái chế về các nhà máy xử lý để chúng quay lại làm nguyên liệu đầu vào cho chu kỳ sản xuất mới.

*Khi rác thải được phân loại đúng cách, nó sẽ không còn là chất thải gây ô nhiễm, mà là nguồn tài nguyên thứ cấp giá trị cao cung cấp cho nền kinh tế tương lai.*`,
    thumbnail: "https://images.unsplash.com/photo-1516216628859-9bccecab13ca?auto=format&fit=crop&q=80&w=600",
    readTime: "6 phút đọc",
    publishedAt: "20/07/2026"
  }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    question: "Loại rác nào sau đây có thể phân hủy sinh học nhanh nhất và có thể ủ thành phân compost tại nhà?",
    options: [
      "Vỏ chai nhựa đựng nước ép trái cây",
      "Vỏ chuối, bã cà phê và rau thừa từ nhà bếp",
      "Giấy hộp carton bị dính mỡ pizza",
      "Quần áo cũ làm từ sợi nilon"
    ],
    correctAnswerIndex: 1,
    explanation: "Vỏ chuối, bã cà phê và thực phẩm thừa là rác hữu cơ tự nhiên, chứa nhiều chất dinh dưỡng dễ bị vi sinh vật phân hủy trong vòng vài tuần, rất thích hợp để làm phân bón hữu cơ compost cho cây trồng."
  },
  {
    id: "q2",
    question: "Khi một viên pin cũ (như pin tiểu AA) hết năng lượng, hành động nào sau đây là ĐÚNG quy chuẩn bảo vệ môi trường?",
    options: [
      "Vứt chung vào thùng rác sinh hoạt thông thường để xe rác mang đi chôn lấp",
      "Đem đốt trong lò rác gia đình hoặc nhóm lửa trại",
      "Thu gom gom góp vào chai nhựa khô, dán kín 2 đầu cực và mang tới điểm thu gom pin chuyên dụng",
      "Tháo vỏ pin lấy bột đen bên trong bón cho đất trồng hoa"
    ],
    correctAnswerIndex: 2,
    explanation: "Pin chứa kim loại nặng cực độc (chì, cadmium, thủy ngân) nên tuyệt đối không được chôn lấp chung hay đốt cháy. Bạn cần gom góp riêng trong chai khô và đem tới các điểm tiếp nhận chuyên sâu để xử lý hóa học đặc biệt."
  },
  {
    id: "q3",
    question: "Vật liệu nào sau đây có khả năng tái chế vô hạn lần 100% mà không bị suy giảm chất lượng vật lý?",
    options: [
      "Nhựa PET (Chai nước ngọt)",
      "Giấy bìa các-tông",
      "Thủy tinh và Nhôm (lon nước ngọt)",
      "Vải dệt từ sợi tổng hợp"
    ],
    correctAnswerIndex: 2,
    explanation: "Thủy tinh và Nhôm có cấu trúc nguyên tố cực kỳ bền vững, có thể nấu chảy và tái sinh vô hạn lần mà chất lượng vẫn hoàn hảo như mới. Trong khi đó, sợi giấy sẽ bị ngắn đi sau 5-7 lần tái chế, và cấu trúc nhựa sẽ bị thoái hóa nhiệt sau vài chu kỳ."
  },
  {
    id: "q4",
    question: "Trước khi vứt một chai nhựa PET đựng nước ngọt vào thùng rác tái chế, bạn nên thực hiện thao tác chuẩn bị nào?",
    options: [
      "Đổ hết nước thừa, súc sơ bằng nước sạch, bóp dẹp để giảm thể tích",
      "Cắt nhỏ chai nhựa thành nhiều mảnh vụn nhỏ bằng kéo",
      "Đun nóng chai cho chảy ra thành cục nhựa đặc",
      "Giữ nguyên chai chứa đầy nước ngọt để công nhân vệ sinh uống"
    ],
    correctAnswerIndex: 0,
    explanation: "Quy chuẩn phân loại nhựa PET đúng cách là đổ sạch lòng chai, tráng sạch đường ngọt bám dính tránh thu hút côn trùng, bóp dẹt để tiết kiệm diện tích lưu trữ và vận chuyển. Không nên cắt vụn nhỏ vì các hạt nhựa quá nhỏ có thể lọt qua sàng lọc ở nhà máy tái chế."
  },
  {
    id: "q5",
    question: "Theo mô hình Kinh tế tuần hoàn (Circular Economy), rác thải được định nghĩa như thế nào?",
    options: [
      "Là thứ vô giá trị, bắt buộc phải chôn sâu hoặc tiêu hủy vĩnh viễn",
      "Là nguồn tài nguyên bị đặt sai vị trí, là nguyên liệu đầu vào tiềm năng cho một chu kỳ sản xuất mới",
      "Là sản phẩm lỗi do con người phát minh ra, không thể khắc phục",
      "Là nguồn khí đốt tự nhiên cần được khuyến khích thiêu đốt"
    ],
    correctAnswerIndex: 1,
    explanation: "Trong kinh tế tuần hoàn, không có khái niệm chất thải bỏ phí. Mọi vật liệu sau khi kết thúc vòng đời sử dụng đều được coi là nguồn nguyên liệu thứ cấp có giá trị để tái sinh, tuần hoàn trở lại chuỗi cung ứng sản xuất."
  }
];
