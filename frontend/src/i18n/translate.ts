/**
 * Centralised translation helpers (framework-free so they can be unit tested).
 *
 * Only display text is translated. Stable identifiers returned by the API
 * (symptom ids, category ids, disease labels) are used as lookup keys and are
 * never changed, so requests and prediction values are identical in every language.
 * Whenever a translation is missing, the English text (from en.ts or from the API) is used.
 */
import type { DiseaseInfo, DiseaseSummary } from "../types/api";
import { formatPercent } from "../utils/format";
import { en, type TranslationKey } from "./en";
import { DISEASES_VI, type DiseaseTextVi } from "./knowledge.vi";
import { CATEGORIES_VI, SYMPTOMS_VI } from "./symptoms.vi";
import { vi } from "./vi";

export const LANGUAGES = ["en", "vi"] as const;
export type Lang = (typeof LANGUAGES)[number];
export const DEFAULT_LANG: Lang = "en";
export const LANG_STORAGE_KEY = "healthcheck.lang";

export type Vars = Record<string, string | number>;

const UI: Record<Lang, Partial<Record<TranslationKey, string>>> = { en, vi };

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && (LANGUAGES as readonly string[]).includes(value);
}

function interpolate(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m));
}

/** Translate a UI key. Uses the "_one" variant when vars.count === 1, then falls back to English. */
export function translate(lang: Lang, key: TranslationKey, vars?: Vars): string {
  const singular = vars?.count === 1;
  for (const dict of [UI[lang], UI.en]) {
    const one = singular ? dict[`${key}_one` as TranslationKey] : undefined;
    const text = one ?? dict[key];
    if (text !== undefined) return interpolate(text, vars);
  }
  return key;
}

export function symptomLabel(lang: Lang, id: string, fallback: string): string {
  return (lang === "vi" && SYMPTOMS_VI[id]) || fallback;
}

export function categoryName(lang: Lang, id: string, fallback: string): string {
  return (lang === "vi" && CATEGORIES_VI[id]) || fallback;
}

export function diseaseName(lang: Lang, label: string, fallback: string): string {
  return (lang === "vi" && DISEASES_VI[label]?.name) || fallback;
}

/** Text that comes from the API in English, with an optional translation in the UI dictionary. */
export function apiText(lang: Lang, key: TranslationKey, fromApi: string): string {
  return lang === "en" ? fromApi : (UI[lang][key] ?? fromApi);
}

function localizeList(translated: string[] | undefined, original: string[]): string[] {
  // Lists are aligned item-by-item with the English source; if they ever drift apart,
  // show the English list rather than risk mismatched advice.
  if (!translated || translated.length !== original.length) return original;
  return original.map((text, i) => translated[i] || text);
}

/** Return a copy of a disease record with display text in the chosen language. */
export function localizeDisease<T extends DiseaseSummary | DiseaseInfo>(lang: Lang, info: T): T {
  if (lang === "en") return info;
  const tr: DiseaseTextVi | undefined = DISEASES_VI[info.label];
  if (!tr) return info;
  const out = { ...info, name: tr.name || info.name };
  if (info.description) out.description = tr.description || info.description;
  if ("common_symptoms" in info) {
    const full = out as DiseaseInfo;
    full.common_symptoms = localizeList(tr.common_symptoms, info.common_symptoms);
    full.self_care = localizeList(tr.self_care, info.self_care);
    full.when_to_seek_care = localizeList(tr.when_to_seek_care, info.when_to_seek_care);
    full.warning_signs = localizeList(tr.warning_signs, info.warning_signs);
  }
  return out;
}

/** Readable message for an API error in the chosen language. English keeps the API's own message. */
export function errorMessage(lang: Lang, err: { message: string; status: number | null }): string {
  if (lang === "en") return err.message;
  switch (err.status) {
    case null:
      return translate(lang, "error.network");
    case 503:
      return translate(lang, "error.unavailable");
    case 404:
      return translate(lang, "error.notFound");
    case 400:
    case 422:
      return translate(lang, "error.invalid");
    default:
      return translate(lang, "error.generic");
  }
}

/** Percentage in the language's number format (Vietnamese uses a decimal comma). */
export function formatPct(lang: Lang, p: number, digits = 1): string {
  const s = formatPercent(p, digits);
  return lang === "vi" ? s.replace(".", ",") : s;
}
