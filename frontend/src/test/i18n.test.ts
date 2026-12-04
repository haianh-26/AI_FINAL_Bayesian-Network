/**
 * Translation completeness and fallback tests. Coverage is checked against the real
 * API data: the captured /api/symptoms response and the backend knowledge base file.
 */
import { describe, expect, it } from "vitest";
import knowledge from "../../../backend/app/data/medical_knowledge.json";
import { en, type TranslationKey } from "../i18n/en";
import { DISEASES_VI } from "../i18n/knowledge.vi";
import { CATEGORIES_VI, SYMPTOMS_VI } from "../i18n/symptoms.vi";
import {
  apiText,
  categoryName,
  diseaseName,
  errorMessage,
  formatPct,
  localizeDisease,
  symptomLabel,
  translate,
} from "../i18n/translate";
import { vi } from "../i18n/vi";
import type { DiseaseInfo } from "../types/api";
import diseasesFx from "./fixtures/diseases.json";
import symptomsFx from "./fixtures/symptoms.json";

const LIST_FIELDS = ["common_symptoms", "self_care", "when_to_seek_care", "warning_signs"] as const;

describe("Vietnamese coverage", () => {
  it("translates every UI string (plural '_one' variants are not needed in Vietnamese)", () => {
    const missing = (Object.keys(en) as TranslationKey[]).filter(
      (k) => !k.endsWith("_one") && !k.startsWith("lang.") && !vi[k],
    );
    expect(missing).toEqual([]);
  });

  it("translates every symptom and category returned by the API", () => {
    expect(symptomsFx.symptoms.filter((s) => !SYMPTOMS_VI[s.id]).map((s) => s.id)).toEqual([]);
    expect(symptomsFx.categories.filter((c) => !CATEGORIES_VI[c.id]).map((c) => c.id)).toEqual([]);
    expect(Object.keys(SYMPTOMS_VI)).toHaveLength(symptomsFx.total);
  });

  it("translates every disease in the knowledge base, item for item", () => {
    expect(diseasesFx.diseases.filter((d) => !DISEASES_VI[d.label]).map((d) => d.label)).toEqual([]);
    for (const d of knowledge.diseases) {
      const tr = DISEASES_VI[d.label];
      expect(tr, d.label).toBeDefined();
      expect(tr.name && tr.description, d.label).toBeTruthy();
      for (const f of LIST_FIELDS) expect(tr[f].length, `${d.label}.${f}`).toBe(d[f].length);
    }
  });

  it("translates the knowledge-base disclaimer that the API returns", () => {
    expect(en["kb.disclaimer"]).toBe(knowledge._meta.disclaimer);
  });
});

describe("translate()", () => {
  it("interpolates variables and picks singular forms", () => {
    expect(translate("en", "common.symptomsSelected", { count: 1 })).toBe("1 symptom selected");
    expect(translate("en", "common.symptomsSelected", { count: 3 })).toBe("3 symptoms selected");
    expect(translate("vi", "common.symptomsSelected", { count: 1 })).toBe("Đã chọn 1 triệu chứng");
    expect(translate("vi", "checker.showing", { shown: 2, total: 131 })).toBe("Đang hiển thị 2 / 131 triệu chứng");
  });

  it("falls back to English when a Vietnamese string is missing", () => {
    // Language names are intentionally shown in their own language and are not in vi.ts.
    expect(vi["lang.en"]).toBeUndefined();
    expect(translate("vi", "lang.en")).toBe("English");
    expect(translate("vi", "nope" as TranslationKey)).toBe("nope");
  });
});

describe("API data lookups", () => {
  it("translates symptoms, categories and diseases by their stable ids", () => {
    expect(symptomLabel("vi", "high_fever", "High fever")).toBe("Sốt cao");
    expect(symptomLabel("en", "high_fever", "High fever")).toBe("High fever");
    expect(categoryName("vi", "mental", "Mood & concentration")).toBe("Tâm trạng và tập trung");
    expect(diseaseName("vi", "Common Cold", "Common Cold")).toBe("Cảm lạnh thông thường");
  });

  it("falls back to the English API text for unknown ids", () => {
    expect(symptomLabel("vi", "brand_new_symptom", "Brand new symptom")).toBe("Brand new symptom");
    expect(categoryName("vi", "new_cat", "New category")).toBe("New category");
    expect(diseaseName("vi", "Unknown disease", "Unknown Disease")).toBe("Unknown Disease");
    expect(apiText("vi", "kb.disclaimer", "x")).not.toBe("x");
    expect(apiText("en", "kb.disclaimer", "from api")).toBe("from api");
  });

  it("localizes disease information without touching ids or references", () => {
    const d = knowledge.diseases.find((x) => x.label === "Malaria")!;
    const info: DiseaseInfo = { ...d, slug: "malaria", info_available: true };
    const out = localizeDisease("vi", info);
    expect(out.name).toBe("Sốt rét");
    expect(out.label).toBe("Malaria");
    expect(out.slug).toBe("malaria");
    expect(out.references).toEqual(info.references);
    expect(out.common_symptoms[0]).toBe("Sốt");
    expect(localizeDisease("en", info)).toBe(info);
    // A list that does not line up with the English source is shown in English instead.
    const drifted = { ...info, self_care: [...info.self_care, "Extra English item"] };
    expect(localizeDisease("vi", drifted).self_care).toEqual(drifted.self_care);
  });

  it("translates API errors by status and keeps English messages unchanged", () => {
    expect(errorMessage("en", { message: "Unknown symptom name(s).", status: 422 })).toBe("Unknown symptom name(s).");
    expect(errorMessage("vi", { message: "x", status: null })).toMatch(/Hiện không thể kết nối/);
    expect(errorMessage("vi", { message: "x", status: 503 })).toMatch(/tạm thời không khả dụng/);
    expect(errorMessage("vi", { message: "x", status: 422 })).toMatch(/Không thể xử lý/);
    expect(errorMessage("vi", { message: "x", status: 500 })).toBe("Đã xảy ra lỗi. Vui lòng thử lại.");
  });

  it("formats percentages for each language without changing the value", () => {
    expect(formatPct("en", 0.9415)).toBe("94.2%");
    expect(formatPct("vi", 0.9415)).toBe("94,2%");
    expect(formatPct("vi", 0.0004)).toBe("<0,1%");
  });
});
