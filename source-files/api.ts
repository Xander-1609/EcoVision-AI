import { DEFAULT_MATERIALS, DEFAULT_COLLECTION_POINTS, DEFAULT_ARTICLES, QUIZ_QUESTIONS } from "../data/mockData";
import { Material, CollectionPoint, KnowledgeArticle, QuizQuestion } from "../app/types";

const API_BASE_URL = "";

export interface HealthCheckResponse {
  success: boolean;
  services: {
    server: string;
    gemini: string;
    storage: string;
  };
}

export async function checkBackendHealth(): Promise<HealthCheckResponse> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/health`);
    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch (e) {
    console.warn("Backend health check failed, utilizing offline simulations:", e);
  }
  return {
    success: false,
    services: {
      server: "offline",
      gemini: "demo",
      storage: "offline"
    }
  };
}

export async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit,
  fallbackData?: T
): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    
    // Check Content-Type header to ensure we only try parsing JSON
    const contentType = response.headers.get("content-type") || "";
    
    if (!response.ok) {
      let errorMessage = "Không thể kết nối với hệ thống máy chủ.";
      if (contentType.includes("application/json")) {
        try {
          const errorData = await response.json();
          errorMessage = errorData.error?.message || errorData.error || errorMessage;
        } catch (_) {}
      }
      throw new Error(errorMessage);
    }

    if (!contentType.includes("application/json")) {
      throw new Error("Máy chủ phản hồi định dạng dữ liệu không chính xác.");
    }

    const data = await response.json();
    return data as T;
  } catch (error: any) {
    console.warn(`API Error on ${endpoint}: ${error.message || error}. Falling back to offline simulator.`);
    if (fallbackData !== undefined) {
      return fallbackData;
    }
    throw error;
  }
}

// Fallback services
export async function fetchMaterials(): Promise<Material[]> {
  return apiRequest<Material[]>("/api/materials", undefined, DEFAULT_MATERIALS);
}

export async function fetchCollectionPoints(): Promise<CollectionPoint[]> {
  return apiRequest<CollectionPoint[]>("/api/collection-points", undefined, DEFAULT_COLLECTION_POINTS);
}

export async function fetchArticles(): Promise<KnowledgeArticle[]> {
  return apiRequest<KnowledgeArticle[]>("/api/articles", undefined, DEFAULT_ARTICLES);
}

export async function fetchQuizQuestions(): Promise<QuizQuestion[]> {
  return apiRequest<QuizQuestion[]>("/api/quiz", undefined, QUIZ_QUESTIONS);
}
