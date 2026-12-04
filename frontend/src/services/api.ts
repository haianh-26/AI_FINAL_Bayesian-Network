import axios, { AxiosError } from "axios";
import type {
  DiseaseInfo,
  DiseaseListResponse,
  HealthResponse,
  ModelInfo,
  PredictResponse,
  SymptomListResponse,
} from "../types/api";

/** Backend base URL, configured with VITE_API_BASE_URL (see frontend/.env). */
export const API_BASE_URL: string = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000").replace(
  /\/+$/,
  "",
);

export const http = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

export class ApiError extends Error {
  status: number | null;
  constructor(message: string, status: number | null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Convert any Axios/FastAPI error into a readable message. */
export function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;
  if (axios.isAxiosError(err)) {
    const e = err as AxiosError<{ detail?: unknown }>;
    const status = e.response?.status ?? null;
    if (!e.response) {
      return new ApiError(
        `Cannot reach the HealthCheck API at ${API_BASE_URL}. Make sure the backend is running.`,
        null,
      );
    }
    const detail = e.response.data?.detail;
    let message = `Request failed (HTTP ${status}).`;
    if (typeof detail === "string") message = detail;
    else if (Array.isArray(detail) && detail.length > 0) {
      message = detail
        .map((d: { msg?: string }) => (d.msg ?? "").replace(/^Value error, /, ""))
        .filter(Boolean)
        .join(" ");
    } else if (detail && typeof detail === "object") {
      const d = detail as { message?: string; unknown_symptoms?: string[]; reason?: string };
      message = d.message ?? message;
      if (d.unknown_symptoms?.length) message += ` (${d.unknown_symptoms.join(", ")})`;
    }
    if (status === 503) message = "The prediction model is not available on the server. " + message;
    return new ApiError(message, status);
  }
  return new ApiError(err instanceof Error ? err.message : "Unexpected error.", null);
}

async function call<T>(fn: () => Promise<{ data: T }>): Promise<T> {
  try {
    return (await fn()).data;
  } catch (err) {
    throw toApiError(err);
  }
}

export const api = {
  health: () => call(() => http.get<HealthResponse>("/health")),
  symptoms: (params?: { search?: string; category?: string }) =>
    call(() => http.get<SymptomListResponse>("/symptoms", { params })),
  predict: (symptoms: string[]) => call(() => http.post<PredictResponse>("/predict", { symptoms })),
  diseases: () => call(() => http.get<DiseaseListResponse>("/diseases")),
  disease: (slug: string) => call(() => http.get<DiseaseInfo>(`/diseases/${encodeURIComponent(slug)}`)),
  modelInfo: () => call(() => http.get<ModelInfo>("/model/info")),
};
