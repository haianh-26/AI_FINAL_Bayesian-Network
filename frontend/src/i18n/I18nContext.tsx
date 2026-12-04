import { createContext, Fragment, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { DiseaseInfo, DiseaseSummary } from "../types/api";
import type { TranslationKey } from "./en";
import {
  apiText,
  categoryName,
  DEFAULT_LANG,
  diseaseName,
  errorMessage,
  formatPct,
  isLang,
  LANG_STORAGE_KEY,
  localizeDisease,
  symptomLabel,
  translate,
  type Lang,
  type Vars,
} from "./translate";

export interface I18n {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Translate a UI string. */
  t: (key: TranslationKey, vars?: Vars) => string;
  /** Translate a UI string that contains <b>…</b> markup. */
  rich: (key: TranslationKey, vars?: Vars) => ReactNode;
  symptomLabel: (s: { id: string; label: string }) => string;
  categoryName: (id: string, fallback: string) => string;
  diseaseName: (label: string, fallback: string) => string;
  localizeDisease: <T extends DiseaseSummary | DiseaseInfo>(info: T) => T;
  apiText: (key: TranslationKey, fromApi: string) => string;
  errorMessage: (err: { message: string; status: number | null }) => string;
  formatPercent: (p: number, digits?: number) => string;
}

function readStoredLang(): Lang {
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    return isLang(stored) ? stored : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

function renderRich(text: string): ReactNode {
  const parts = text.split(/<b>(.*?)<\/b>/g);
  return parts.map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>));
}

function buildI18n(lang: Lang, setLang: (l: Lang) => void): I18n {
  return {
    lang,
    setLang,
    t: (key, vars) => translate(lang, key, vars),
    rich: (key, vars) => renderRich(translate(lang, key, vars)),
    symptomLabel: (s) => symptomLabel(lang, s.id, s.label),
    categoryName: (id, fallback) => categoryName(lang, id, fallback),
    diseaseName: (label, fallback) => diseaseName(lang, label, fallback),
    localizeDisease: (info) => localizeDisease(lang, info),
    apiText: (key, fromApi) => apiText(lang, key, fromApi),
    errorMessage: (err) => errorMessage(lang, err),
    formatPercent: (p, digits) => formatPct(lang, p, digits),
  };
}

// Without a provider the app renders in English.
const I18nContext = createContext<I18n>(buildI18n(DEFAULT_LANG, () => {}));

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readStoredLang);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      /* storage unavailable: the choice still applies for this visit */
    }
  }, []);

  const value = useMemo(() => buildI18n(lang, setLang), [lang, setLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = value.t("meta.title");
  }, [lang, value]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  return useContext(I18nContext);
}
