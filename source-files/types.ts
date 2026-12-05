export enum WasteCategory {
  PLASTIC = "Plastic",
  PAPER_CARDBOARD = "Paper/Cardboard",
  METAL = "Metal",
  GLASS = "Glass",
  TEXTILE = "Textile",
  ORGANIC = "Organic",
  BATTERY = "Battery",
  E_WASTE = "E-Waste",
  OTHER = "Other"
}

export interface Material {
  id: string;
  nameVi: string;
  nameEn: string;
  category: WasteCategory;
  description: string;
  recyclable: boolean;
  recyclabilityLevel: "High" | "Medium" | "Low" | "None"; // Mức độ ưu tiên tái chế
  reusePotential: string;
  decompositionTime?: string; // Thời gian phân hủy
  treatmentGuide: string[]; // Các bước xử lý
  warning?: string;
  environmentalImpact: {
    co2SavedPerKg: number; // kg CO2e
    waterSavedPerKg: number; // Lít
    energySavedPerKg: number; // kWh
    landfillAvoidedPerKg: number; // kg
    source: string;
  };
  sampleImage?: string; // URL ảnh mẫu cho demo
}

export interface CollectionPoint {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  acceptedMaterials: string[]; // List of categories (e.g. ['Battery', 'Plastic'])
  phone?: string;
  openingHours?: string;
  description?: string;
  status?: "active" | "inactive";
  createdAt?: string;
  updatedAt?: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  content: string; // Markdown supported
  thumbnail: string;
  readTime: string;
  publishedAt: string;
}

export interface Prediction {
  categoryName: string;
  probability: number;
}

export interface ClassificationResult {
  materialName: string;
  category: WasteCategory;
  confidence: number;
  topPredictions: Prediction[];
  description: string;
  recyclable: boolean;
  reusePotential: string;
  treatmentGuide: string[];
  warning?: string;
  environmentalImpact: {
    co2SavedPerKg: number;
    waterSavedPerKg: number;
    energySavedPerKg: number;
    landfillAvoidedPerKg: number;
  };
  estimatedDimensions?: {
    widthCm: number;
    heightCm: number;
    depthCm: number;
    shape: "Cylinder" | "Box" | "Sphere";
    volumeCm3: number;
  };
  densityEstimation?: {
    materialDensity: number; // g/cm^3
    fillRatio: number; // % (e.g. 0.05 for empty bottle)
    calculatedWeightGrams: number;
  };
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}
