import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { PredictResponse, Symptom } from "../types/api";

const STORAGE_KEY = "healthcheck.assessment.v1";

interface StoredState {
  selected: Symptom[];
  result: PredictResponse | null;
}

interface AssessmentContextValue {
  selected: Symptom[];
  selectedIds: Set<string>;
  result: PredictResponse | null;
  toggle: (symptom: Symptom) => void;
  remove: (id: string) => void;
  clear: () => void;
  setResult: (r: PredictResponse | null) => void;
  reset: () => void;
}

const AssessmentContext = createContext<AssessmentContextValue | null>(null);

function load(): StoredState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredState;
      if (Array.isArray(parsed.selected)) return { selected: parsed.selected, result: parsed.result ?? null };
    }
  } catch {
    /* ignore corrupt storage */
  }
  return { selected: [], result: null };
}

export function AssessmentProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(load, []);
  const [selected, setSelected] = useState<Symptom[]>(initial.selected);
  const [result, setResultState] = useState<PredictResponse | null>(initial.result);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ selected, result }));
    } catch {
      /* storage may be unavailable (private mode) - state still works in memory */
    }
  }, [selected, result]);

  const toggle = useCallback((s: Symptom) => {
    setSelected((prev) => (prev.some((p) => p.id === s.id) ? prev.filter((p) => p.id !== s.id) : [...prev, s]));
    setResultState(null); // a changed selection invalidates the previous result
  }, []);
  const remove = useCallback((id: string) => {
    setSelected((prev) => prev.filter((p) => p.id !== id));
    setResultState(null);
  }, []);
  const clear = useCallback(() => {
    setSelected([]);
    setResultState(null);
  }, []);
  const reset = clear;
  const setResult = useCallback((r: PredictResponse | null) => setResultState(r), []);

  const value = useMemo(
    () => ({
      selected,
      selectedIds: new Set(selected.map((s) => s.id)),
      result,
      toggle,
      remove,
      clear,
      setResult,
      reset,
    }),
    [selected, result, toggle, remove, clear, setResult, reset],
  );
  return <AssessmentContext.Provider value={value}>{children}</AssessmentContext.Provider>;
}

export function useAssessment(): AssessmentContextValue {
  const ctx = useContext(AssessmentContext);
  if (!ctx) throw new Error("useAssessment must be used inside <AssessmentProvider>");
  return ctx;
}
