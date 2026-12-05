/**
 * Google Sheets Database Service for EcoVision AI
 * Provides real-time synchronization, initialization, read, and write operations
 * with Google Sheets & Drive as a cloud database backend.
 */

import { Material, CollectionPoint, KnowledgeArticle, QuizQuestion, WasteCategory } from "../app/types";
import { DEFAULT_MATERIALS, DEFAULT_COLLECTION_POINTS, DEFAULT_ARTICLES, QUIZ_QUESTIONS } from "../data/mockData";

export interface DatabaseSyncStatus {
  isConnected: boolean;
  spreadsheetId: string | null;
  spreadsheetUrl: string | null;
  lastSyncedAt: string | null;
  sheetsCount: number;
  materialsCount: number;
  pointsCount: number;
  articlesCount: number;
  quizCount: number;
}

const DATABASE_SHEET_TITLE = "EcoVision_Database";

// Sheet tab names
export const SHEET_NAMES = {
  MATERIALS: "Materials",
  COLLECTION_POINTS: "CollectionPoints",
  ARTICLES: "Articles",
  QUIZ: "QuizQuestions",
  AUDIT_LOGS: "ClassificationLogs"
};

/**
 * Make an authenticated call to Google Sheets or Drive API
 */
async function sheetsApiFetch(url: string, token: string, options: RequestInit = {}) {
  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  const response = await fetch(url, { ...options, headers });
  if (!response.ok) {
    let errorDetail = "";
    try {
      const errJson = await response.json();
      errorDetail = errJson?.error?.message || response.statusText;
    } catch {
      errorDetail = response.statusText;
    }
    throw new Error(`Google Sheets API Error (${response.status}): ${errorDetail}`);
  }
  return response.json();
}

/**
 * Searches for existing EcoVision_Database spreadsheet in user's Google Drive
 */
export async function findExistingDatabaseSheet(token: string): Promise<string | null> {
  try {
    const q = encodeURIComponent(`name = '${DATABASE_SHEET_TITLE}' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false`);
    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,webViewLink)`;
    const result = await sheetsApiFetch(searchUrl, token);
    
    if (result.files && result.files.length > 0) {
      return result.files[0].id;
    }
  } catch (err) {
    console.warn("Could not search Google Drive for existing sheet:", err);
  }
  return null;
}

/**
 * Initializes a structured Google Spreadsheet with tabs & headers for EcoVision AI
 */
export async function initializeDatabaseSpreadsheet(token: string): Promise<{ id: string; url: string }> {
  // 1. Check if one already exists
  const existingId = await findExistingDatabaseSheet(token);
  if (existingId) {
    return {
      id: existingId,
      url: `https://docs.google.com/spreadsheets/d/${existingId}/edit`
    };
  }

  // 2. Create new spreadsheet with required tabs
  const createUrl = "https://sheets.googleapis.com/v4/spreadsheets";
  const newSheetPayload = {
    properties: {
      title: DATABASE_SHEET_TITLE
    },
    sheets: [
      { properties: { title: SHEET_NAMES.MATERIALS, gridProperties: { frozenRowCount: 1 } } },
      { properties: { title: SHEET_NAMES.COLLECTION_POINTS, gridProperties: { frozenRowCount: 1 } } },
      { properties: { title: SHEET_NAMES.ARTICLES, gridProperties: { frozenRowCount: 1 } } },
      { properties: { title: SHEET_NAMES.QUIZ, gridProperties: { frozenRowCount: 1 } } },
      { properties: { title: SHEET_NAMES.AUDIT_LOGS, gridProperties: { frozenRowCount: 1 } } }
    ]
  };

  const createdSheet = await sheetsApiFetch(createUrl, token, {
    method: "POST",
    body: JSON.stringify(newSheetPayload)
  });

  const spreadsheetId = createdSheet.spreadsheetId;
  const webViewUrl = createdSheet.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  // 3. Seed initial default data with formatted columns
  await seedInitialDataToSheet(spreadsheetId, token);

  return { id: spreadsheetId, url: webViewUrl };
}

/**
 * Seed initial data to the spreadsheet
 */
export async function seedInitialDataToSheet(spreadsheetId: string, token: string) {
  // A. Materials Header & Rows
  const materialsRows = [
    ["ID", "Tên Tiếng Việt", "Tên Tiếng Anh", "Nhóm rác", "Có thể tái chế", "Mức độ ưu tiên", "Tiềm năng tái sử dụng", "Thời gian phân hủy", "CO2 tiết kiệm (kg/kg)", "Nước tiết kiệm (L/kg)", "Năng lượng (kWh/kg)", "Mô tả", "Hướng dẫn xử lý"],
    ...DEFAULT_MATERIALS.map(m => [
      m.id,
      m.nameVi,
      m.nameEn,
      m.category,
      m.recyclable ? "TRUE" : "FALSE",
      m.recyclabilityLevel,
      m.reusePotential,
      m.decompositionTime || "",
      m.environmentalImpact.co2SavedPerKg,
      m.environmentalImpact.waterSavedPerKg,
      m.environmentalImpact.energySavedPerKg,
      m.description,
      (m.treatmentGuide || []).join(" | ")
    ])
  ];

  // B. Collection Points Header & Rows
  const pointsRows = [
    ["ID", "Tên điểm thu gom", "Địa chỉ", "Vĩ độ (Lat)", "Kinh độ (Lng)", "Số điện thoại", "Giờ mở cửa", "Vật liệu tiếp nhận", "Mô tả"],
    ...DEFAULT_COLLECTION_POINTS.map(p => [
      p.id,
      p.name,
      p.address,
      p.latitude,
      p.longitude,
      p.phone || "",
      p.openingHours || "",
      (p.acceptedMaterials || []).join(", "),
      p.description || ""
    ])
  ];

  // C. Articles Header & Rows
  const articlesRows = [
    ["ID", "Tiêu đề", "Chuyên mục", "Thời gian đọc", "Ngày xuất bản", "Tóm tắt", "Hình ảnh", "Nội dung"],
    ...DEFAULT_ARTICLES.map(a => [
      a.id,
      a.title,
      a.category,
      a.readTime,
      a.publishedAt,
      a.summary,
      a.thumbnail,
      a.content.substring(0, 500) // excerpt
    ])
  ];

  // D. Quiz Header & Rows
  const quizRows = [
    ["ID", "Câu hỏi", "Lựa chọn 1", "Lựa chọn 2", "Lựa chọn 3", "Lựa chọn 4", "Đáp án đúng (0-3)", "Giải thích"],
    ...QUIZ_QUESTIONS.map(q => [
      q.id,
      q.question,
      q.options[0] || "",
      q.options[1] || "",
      q.options[2] || "",
      q.options[3] || "",
      q.correctAnswerIndex,
      q.explanation
    ])
  ];

  // E. Audit Log Header
  const auditLogsRows = [
    ["Timestamp", "User Email", "Vật phẩm nhận diện", "Nhóm rác", "Độ tin cậy AI (%)", "CO2 tiết kiệm ước tính", "Trạng thái"]
  ];

  // Batch Update all values
  const batchData = [
    { range: `${SHEET_NAMES.MATERIALS}!A1`, values: materialsRows },
    { range: `${SHEET_NAMES.COLLECTION_POINTS}!A1`, values: pointsRows },
    { range: `${SHEET_NAMES.ARTICLES}!A1`, values: articlesRows },
    { range: `${SHEET_NAMES.QUIZ}!A1`, values: quizRows },
    { range: `${SHEET_NAMES.AUDIT_LOGS}!A1`, values: auditLogsRows }
  ];

  const updateUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`;
  await sheetsApiFetch(updateUrl, token, {
    method: "POST",
    body: JSON.stringify({
      valueInputOption: "USER_ENTERED",
      data: batchData
    })
  });
}

/**
 * Reads all materials from Google Sheet
 */
export async function fetchMaterialsFromSheet(spreadsheetId: string, token: string): Promise<Material[]> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${SHEET_NAMES.MATERIALS}!A2:M`;
  const data = await sheetsApiFetch(url, token);
  const rows: any[][] = data.values || [];

  return rows.map((r, idx) => ({
    id: r[0] || `mat-${idx}`,
    nameVi: r[1] || "Vật liệu",
    nameEn: r[2] || "",
    category: (r[3] as WasteCategory) || WasteCategory.PLASTIC,
    recyclable: r[4] === "TRUE" || r[4] === "true" || r[4] === true,
    recyclabilityLevel: r[5] || "High",
    reusePotential: r[6] || "",
    decompositionTime: r[7] || "Không xác định",
    environmentalImpact: {
      co2SavedPerKg: parseFloat(r[8]) || 1.5,
      waterSavedPerKg: parseFloat(r[9]) || 10,
      energySavedPerKg: parseFloat(r[10]) || 2.5,
      landfillAvoidedPerKg: 1.0,
      source: "Google Sheets Database"
    },
    description: r[11] || "",
    treatmentGuide: r[12] ? r[12].split(" | ") : ["Phân loại và rửa sạch trước khi thu gom."]
  }));
}

/**
 * Reads all collection points from Google Sheet
 */
export async function fetchPointsFromSheet(spreadsheetId: string, token: string): Promise<CollectionPoint[]> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${SHEET_NAMES.COLLECTION_POINTS}!A2:I`;
  const data = await sheetsApiFetch(url, token);
  const rows: any[][] = data.values || [];

  return rows.map((r, idx) => ({
    id: r[0] || `pt-${idx}`,
    name: r[1] || "Điểm thu gom",
    address: r[2] || "Địa chỉ cập nhật",
    latitude: parseFloat(r[3]) || 10.776,
    longitude: parseFloat(r[4]) || 106.701,
    phone: r[5] || "",
    openingHours: r[6] || "7:30 - 17:30",
    acceptedMaterials: r[7] ? r[7].split(",").map((s: string) => s.trim()) : ["Plastic", "Metal"],
    description: r[8] || ""
  }));
}

/**
 * Appends a new classification audit entry to the Google Sheet
 */
export async function logClassificationToSheet(
  spreadsheetId: string,
  token: string,
  userEmail: string,
  materialName: string,
  category: string,
  confidence: number,
  co2Saved: number
) {
  const appendUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${SHEET_NAMES.AUDIT_LOGS}!A:G:append?valueInputOption=USER_ENTERED`;
  const newRow = [
    new Date().toLocaleString("vi-VN"),
    userEmail || "Học sinh / Khách",
    materialName,
    category,
    `${confidence}%`,
    `${co2Saved} kg`,
    "Đã xác nhận phân loại"
  ];

  await sheetsApiFetch(appendUrl, token, {
    method: "POST",
    body: JSON.stringify({
      values: [newRow]
    })
  });
}

/**
 * Appends a new Material to Google Sheet
 */
export async function appendMaterialToSheet(spreadsheetId: string, token: string, material: Material) {
  const appendUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${SHEET_NAMES.MATERIALS}!A:M:append?valueInputOption=USER_ENTERED`;
  const newRow = [
    material.id || `mat-${Date.now()}`,
    material.nameVi,
    material.nameEn || "",
    material.category,
    material.recyclable ? "TRUE" : "FALSE",
    material.recyclabilityLevel,
    material.reusePotential,
    material.decompositionTime || "",
    material.environmentalImpact.co2SavedPerKg,
    material.environmentalImpact.waterSavedPerKg,
    material.environmentalImpact.energySavedPerKg,
    material.description,
    (material.treatmentGuide || []).join(" | ")
  ];

  await sheetsApiFetch(appendUrl, token, {
    method: "POST",
    body: JSON.stringify({
      values: [newRow]
    })
  });
}

/**
 * Appends a new Collection Point to Google Sheet
 */
export async function appendPointToSheet(spreadsheetId: string, token: string, point: CollectionPoint) {
  const appendUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${SHEET_NAMES.COLLECTION_POINTS}!A:I:append?valueInputOption=USER_ENTERED`;
  const newRow = [
    point.id || `pt-${Date.now()}`,
    point.name,
    point.address,
    point.latitude,
    point.longitude,
    point.phone || "",
    point.openingHours || "8:00 - 17:00",
    (point.acceptedMaterials || []).join(", "),
    point.description || ""
  ];

  await sheetsApiFetch(appendUrl, token, {
    method: "POST",
    body: JSON.stringify({
      values: [newRow]
    })
  });
}
