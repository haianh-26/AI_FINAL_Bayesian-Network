// TypeScript mirrors of the FastAPI Pydantic schemas (backend/app/schemas/api.py).

export interface HealthResponse {
  status: "ok" | "degraded";
  model_loaded: boolean;
  model_version: string | null;
  n_symptoms: number;
  n_diseases: number;
  detail: string | null;
}

export interface Symptom {
  id: string;
  label: string;
  category_id: string;
  category: string;
}

export interface SymptomCategory {
  id: string;
  name: string;
  count: number;
}

export interface SymptomListResponse {
  total: number;
  returned: number;
  categories: SymptomCategory[];
  symptoms: Symptom[];
}

export interface Reference {
  publisher: string;
  title: string;
  url: string;
}

export interface DiseaseInfo {
  label: string;
  slug: string;
  name: string;
  info_available: boolean;
  description: string | null;
  common_symptoms: string[];
  self_care: string[];
  when_to_seek_care: string[];
  warning_signs: string[];
  references: Reference[];
}

export interface DiseaseSummary {
  label: string;
  slug: string;
  name: string;
  description: string | null;
  info_available: boolean;
}

export interface DiseaseListResponse {
  total: number;
  disclaimer: string;
  sources_policy: string;
  diseases: DiseaseSummary[];
}

export interface SymptomLikelihood {
  id: string;
  label: string;
  probability_given_disease: number;
}

export interface DiseasePrediction {
  rank: number;
  disease: string;
  name: string;
  probability: number;
  symptom_likelihoods: SymptomLikelihood[];
  info: DiseaseInfo | null;
}

export interface SelectedSymptom {
  id: string;
  label: string;
}

export interface ModelSummary {
  name: string;
  version: string;
  structure: string;
  inference: string;
  n_symptoms: number;
  n_diseases: number;
}

export interface PredictResponse {
  predictions: DiseasePrediction[];
  selected_symptoms: SelectedSymptom[];
  probability_sum_check: number;
  evidence_semantics: string;
  model: ModelSummary;
  disclaimer: string;
  full_distribution: { disease: string; name: string; probability: number }[] | null;
}

export interface MetricSet {
  n_samples: number;
  accuracy: number;
  top3_accuracy: number;
  precision_macro: number;
  recall_macro: number;
  f1_macro: number;
  precision_weighted: number;
  recall_weighted: number;
  f1_weighted: number;
  log_loss: number;
  brier_multiclass: number;
  mean_true_class_probability: number;
}

export interface PartialEvidenceRow {
  symptoms_revealed: number;
  n_queries: number;
  accuracy: number;
  top3_accuracy: number;
  log_loss: number;
  mean_true_class_probability: number;
}

export interface ModelInfo {
  model_name: string;
  model_version: string;
  trained_at: string;
  structure: string;
  inference: string;
  n_symptoms: number;
  n_diseases: number;
  n_nodes: number;
  n_edges: number;
  training_config: Record<string, unknown> | null;
  dependencies: Record<string, string> | null;
  evaluation: {
    generated_at: string;
    testing: MetricSet;
    testing_ece: number;
    overlap: {
      test_rows: number;
      test_rows_identical_to_a_training_row: number;
      test_symptom_vectors_seen_in_training: number;
    };
    grouped_cv: MetricSet;
    partial_evidence: PartialEvidenceRow[];
  } | null;
}
