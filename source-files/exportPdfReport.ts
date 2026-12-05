import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { AnalyticsPayload } from "./AdminWasteAnalyticsChart";

export interface PdfExportOptions {
  timeframe?: "day" | "week" | "month";
  includeUserDetails?: boolean;
  includeRecentLogs?: boolean;
  reportTitle?: string;
  adminEmail?: string;
}

export function generateAdminWastePdf(
  data: AnalyticsPayload,
  systemStats?: any,
  options: PdfExportOptions = {}
) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  const {
    timeframe = "week",
    includeUserDetails = true,
    includeRecentLogs = true,
    reportTitle = "BÁO CÁO THỐNG KÊ PHÂN LOẠI RÁC THẢI & TÁC ĐỘNG MÔI TRƯỜNG",
    adminEmail = "admin@ecovision.vn"
  } = options;

  const now = new Date();
  const dateStr = now.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });
  const timeStr = now.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit"
  });

  // Primary Palette
  const PRIMARY_COLOR: [number, number, number] = [16, 185, 129]; // Emerald #10B981
  const DARK_TEXT: [number, number, number] = [30, 41, 59];       // Slate 800
  const MUTED_TEXT: [number, number, number] = [100, 116, 139];   // Slate 500
  const BG_LIGHT: [number, number, number] = [248, 250, 252];      // Slate 50

  // 1. Header Banner
  doc.setFillColor(16, 185, 129);
  doc.rect(0, 0, 210, 24, "F");

  // Logo / Title inside banner
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("ECOVISION - HE THONG QUAN TRI MOI TRUONG", 14, 12);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("SMART WASTE MANAGEMENT & AI SORTING PLATFORM", 14, 18);
  doc.text(`Ngay xuat: ${dateStr} - ${timeStr}`, 145, 18);

  let currentY = 32;

  // 2. Report Main Header
  doc.setTextColor(DARK_TEXT[0], DARK_TEXT[1], DARK_TEXT[2]);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(reportTitle, 14, currentY);

  currentY += 6;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(MUTED_TEXT[0], MUTED_TEXT[1], MUTED_TEXT[2]);
  doc.text(`Ky bao cao: ${timeframe === "day" ? "Theo Ngay (7 ngay gan nhat)" : timeframe === "week" ? "Theo Tuan (8 tuan gan nhat)" : "Theo Thang (12 thang)"} | Nguoi xuat: ${adminEmail}`, 14, currentY);

  currentY += 8;

  // 3. Summary Metric Boxes (KPIs)
  const kpis = data.kpis || {
    totalVolume: 0,
    totalCo2: 0,
    totalWater: 0,
    totalEnergy: 0,
    totalSessions: 0,
    totalUniqueUsers: 0,
    totalRegisteredUsers: 0,
    topCategory: "Nhua",
    recyclingRate: "94.8%"
  };

  const boxWidth = 44;
  const boxHeight = 22;
  const startX = 14;

  const kpiItems = [
    { label: "TONG KHOI LUONG", value: `${kpis.totalVolume} kg`, sub: `Tu ${kpis.totalUniqueUsers} user` },
    { label: "CO2 GIAM THIEU", value: `${kpis.totalCo2} kg`, sub: "Phat thai tranh duoc" },
    { label: "NUOC TIET KIEM", value: `${kpis.totalWater} L`, sub: `Dien: ${kpis.totalEnergy} kWh` },
    { label: "SO LUOT PHAN LOAI", value: `${kpis.totalSessions} luot`, sub: `Ty le: ${kpis.recyclingRate}` }
  ];

  kpiItems.forEach((kpi, index) => {
    const x = startX + index * (boxWidth + 4.5);
    doc.setFillColor(BG_LIGHT[0], BG_LIGHT[1], BG_LIGHT[2]);
    doc.roundedRect(x, currentY, boxWidth, boxHeight, 2, 2, "F");
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, currentY, boxWidth, boxHeight, 2, 2, "D");

    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(MUTED_TEXT[0], MUTED_TEXT[1], MUTED_TEXT[2]);
    doc.text(kpi.label, x + 3.5, currentY + 6);

    // Value
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(16, 185, 129);
    doc.text(kpi.value, x + 3.5, currentY + 13);

    // Sub
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(MUTED_TEXT[0], MUTED_TEXT[1], MUTED_TEXT[2]);
    doc.text(kpi.sub, x + 3.5, currentY + 18);
  });

  currentY += boxHeight + 10;

  // 4. Category Breakdown Table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(DARK_TEXT[0], DARK_TEXT[1], DARK_TEXT[2]);
  doc.text("1. PHAN BO RONG THEO PHAN LOAI RAC THAI (CATEGORY BREAKDOWN)", 14, currentY);
  currentY += 4;

  const totalVol = kpis.totalVolume || 1;
  const catTotals = data.categoryTotals || {
    plastic: 0,
    paper: 0,
    metal: 0,
    glass: 0,
    organic: 0,
    hazardous: 0
  };

  const categoryRows = [
    ["Nhua tai che (Plastic)", `${catTotals.plastic} kg`, `${((catTotals.plastic / totalVol) * 100).toFixed(1)}%`, `${(catTotals.plastic * 2.5).toFixed(2)} kg CO2e`, "Tai che thanh hat nhua & bao bi"],
    ["Giay & Carton (Paper)", `${catTotals.paper} kg`, `${((catTotals.paper / totalVol) * 100).toFixed(1)}%`, `${(catTotals.paper * 1.3).toFixed(2)} kg CO2e`, "Tai che thanh giay tai sinh & tap vo"],
    ["Kim loai (Metal / Can)", `${catTotals.metal} kg`, `${((catTotals.metal / totalVol) * 100).toFixed(1)}%`, `${(catTotals.metal * 9.0).toFixed(2)} kg CO2e`, "Nau luyen lai phoi nhom & thep"],
    ["Thuy tinh (Glass)", `${catTotals.glass} kg`, `${((catTotals.glass / totalVol) * 100).toFixed(1)}%`, `${(catTotals.glass * 0.3).toFixed(2)} kg CO2e`, "Rua sach tai su dung & nghien men"],
    ["Rac huu co (Organic)", `${catTotals.organic} kg`, `${((catTotals.organic / totalVol) * 100).toFixed(1)}%`, `${(catTotals.organic * 0.6).toFixed(2)} kg CO2e`, "U phan compost sinh hoc bon cay"],
    ["Rac nguy hai / Pin (Hazardous)", `${catTotals.hazardous} kg`, `${((catTotals.hazardous / totalVol) * 100).toFixed(1)}%`, `${(catTotals.hazardous * 4.0).toFixed(2)} kg CO2e`, "Xu ly hoa chat chuyen dung an toan"]
  ];

  autoTable(doc, {
    startY: currentY,
    head: [["Nhom vat lieu", "Tong khoi luong", "Ty trong", "CO2 giam thieu", "Giai phap tai che huong den"]],
    body: categoryRows,
    theme: "striped",
    headStyles: {
      fillColor: [16, 185, 129],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8.5
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [30, 41, 59]
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    margin: { left: 14, right: 14 }
  });

  currentY = (doc as any).lastAutoTable.finalY + 10;

  // 5. Time Series Trend Table
  const timeData = (data.timeframes && data.timeframes[timeframe]) || [];
  if (timeData.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(DARK_TEXT[0], DARK_TEXT[1], DARK_TEXT[2]);
    doc.text("2. DIEN BIEN THEO THOI GIAN (TIME-SERIES AGGREGATION)", 14, currentY);
    currentY += 4;

    const timeRows = timeData.map((row: any) => [
      row.timeLabel,
      `${row.plastic || 0} kg`,
      `${row.paper || 0} kg`,
      `${row.metal || 0} kg`,
      `${row.glass || 0} kg`,
      `${row.organic || 0} kg`,
      `${row.hazardous || 0} kg`,
      `${row.total || 0} kg`,
      `${row.co2 || 0} kg CO2`
    ]);

    autoTable(doc, {
      startY: currentY,
      head: [["Moc thoi gian", "Nhua", "Giay", "Kim loai", "Thuy tinh", "Huu co", "Nguy hai", "Tong rác", "CO2 giam"]],
      body: timeRows,
      theme: "grid",
      headStyles: {
        fillColor: [51, 65, 85], // Slate 700
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 8
      },
      bodyStyles: {
        fontSize: 7.5,
        textColor: [30, 41, 59]
      },
      margin: { left: 14, right: 14 }
    });

    currentY = (doc as any).lastAutoTable.finalY + 10;
  }

  // 6. User Ranking & Participation Table (Page 2 if needed)
  if (includeUserDetails && data.userBreakdown && data.userBreakdown.length > 0) {
    // Check page break
    if (currentY > 220) {
      doc.addPage();
      currentY = 20;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(DARK_TEXT[0], DARK_TEXT[1], DARK_TEXT[2]);
    doc.text("3. BANG DONG GOP CUA TUNG NGUOI DUNG & DAI SU (USER LEADERBOARD)", 14, currentY);
    currentY += 4;

    const userRows = data.userBreakdown.map((u, idx) => [
      `#${idx + 1}`,
      u.fullName || u.email,
      u.email,
      u.role === "admin" ? "Quan tri vien" : "Nguoi dung",
      `${u.totalWeightKg} kg`,
      `${u.totalCo2Saved} kg`,
      `${u.totalWaterSaved} L`,
      `${u.totalSessions} luot`,
      u.dominantCategory
    ]);

    autoTable(doc, {
      startY: currentY,
      head: [["Hang", "Ho va Ten", "Email", "Vai tro", "Tong rac", "CO2 giam", "Nuoc tiet kiem", "So luot", "Nhom chu dao"]],
      body: userRows,
      theme: "striped",
      headStyles: {
        fillColor: [16, 185, 129],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 8
      },
      bodyStyles: {
        fontSize: 7.5,
        textColor: [30, 41, 59]
      },
      margin: { left: 14, right: 14 }
    });

    currentY = (doc as any).lastAutoTable.finalY + 10;
  }

  // 7. Recent Community Logs Journal
  if (includeRecentLogs && data.recentLogs && data.recentLogs.length > 0) {
    if (currentY > 220) {
      doc.addPage();
      currentY = 20;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(DARK_TEXT[0], DARK_TEXT[1], DARK_TEXT[2]);
    doc.text("4. NHAT KY GHI NHAN PHAN LOAI GAN NHAT (RECENT LOGS AUDIT)", 14, currentY);
    currentY += 4;

    const logRows = data.recentLogs.slice(0, 15).map((l) => [
      new Date(l.timestamp).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      }),
      l.userName,
      l.materialName,
      `${l.weightKg} kg`,
      `${l.co2Saved} kg CO2`,
      l.location
    ]);

    autoTable(doc, {
      startY: currentY,
      head: [["Thoi gian", "Nguoi thuc hien", "Ten vat lieu phan loai", "Khoi luong", "Giam thieu", "Dia diem thu gom"]],
      body: logRows,
      theme: "grid",
      headStyles: {
        fillColor: [71, 85, 105], // Slate 600
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 8
      },
      bodyStyles: {
        fontSize: 7.5,
        textColor: [30, 41, 59]
      },
      margin: { left: 14, right: 14 }
    });

    currentY = (doc as any).lastAutoTable.finalY + 12;
  }

  // 8. Sign-off / Verification Footer
  if (currentY > 230) {
    doc.addPage();
    currentY = 25;
  }

  doc.setDrawColor(203, 213, 225);
  doc.line(14, currentY, 196, currentY);
  currentY += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(MUTED_TEXT[0], MUTED_TEXT[1], MUTED_TEXT[2]);
  doc.text("Bao cao duoc tao tu he thong tu dong EcoVision. So lieu duoc xac thuc tu hoat dong cua toan bo nguoi dung.", 14, currentY);

  currentY += 12;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(DARK_TEXT[0], DARK_TEXT[1], DARK_TEXT[2]);
  doc.text("NGUOI LAP BAO CAO", 30, currentY);
  doc.text("DAI DIEN BAN QUAN TRI ECOVISION", 125, currentY);

  currentY += 5;
  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(MUTED_TEXT[0], MUTED_TEXT[1], MUTED_TEXT[2]);
  doc.text("(Ky va ghi ro ho ten)", 36, currentY);
  doc.text("(Ky, dong dau xac nhan)", 138, currentY);

  // Footer page numbering
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(MUTED_TEXT[0], MUTED_TEXT[1], MUTED_TEXT[2]);
    doc.text(`Trang ${i} / ${pageCount} - EcoVision Environmental Intelligence Report`, 14, 290);
    doc.text("Bảo mật nội bộ", 175, 290);
  }

  // Save the PDF
  const filename = `EcoVision_BaoCao_ThongKe_RacThai_${timeframe}_${now.toISOString().slice(0, 10)}.pdf`;
  doc.save(filename);
  return filename;
}
