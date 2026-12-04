import { ArrowRight, Check, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SelectedSymptomsList } from "../components/SelectedSymptomsList";
import { StepIndicator } from "../components/StepIndicator";
import { Button, Card, EmptyState, ErrorState, LoadingState, PageHeader } from "../components/ui";
import { useAssessment } from "../context/AssessmentContext";
import { useAsync } from "../hooks/useAsync";
import { useI18n } from "../i18n/I18nContext";
import { api } from "../services/api";
import type { Symptom } from "../types/api";

/** Must match MAX_SYMPTOMS in backend/app/schemas/api.py */
export const MAX_SYMPTOMS = 50;

export function SymptomCheckerPage() {
  const { data, error, loading, reload } = useAsync(() => api.symptoms(), []);
  const { selected, selectedIds, toggle, remove, clear } = useAssessment();
  const { t, rich, symptomLabel, categoryName, errorMessage } = useI18n();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [limitHit, setLimitHit] = useState(false);
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase().replace(/_/g, " ");
    // Matches the displayed (translated) label as well as the English label and id.
    return data.symptoms.filter(
      (s) =>
        (category === "all" || s.category_id === category) &&
        (!q ||
          symptomLabel(s).toLowerCase().includes(q) ||
          s.label.toLowerCase().includes(q) ||
          s.id.replace(/_/g, " ").includes(q)),
    );
  }, [data, query, category, symptomLabel]);

  const grouped = useMemo(() => {
    const map = new Map<string, { name: string; items: Symptom[] }>();
    for (const c of data?.categories ?? []) map.set(c.id, { name: categoryName(c.id, c.name), items: [] });
    for (const s of filtered) map.get(s.category_id)?.items.push(s);
    return [...map.entries()].filter(([, g]) => g.items.length > 0);
  }, [data, filtered, categoryName]);

  function onToggle(s: Symptom) {
    if (!selectedIds.has(s.id) && selected.length >= MAX_SYMPTOMS) {
      setLimitHit(true);
      return;
    }
    setLimitHit(false);
    toggle(s);
  }

  return (
    <div>
      <StepIndicator current={0} />
      <PageHeader eyebrow={t("checker.eyebrow")} title={t("checker.title")}>
        {rich("checker.intro")}
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="p-4 sm:p-5">
            <label htmlFor="symptom-search" className="sr-only">
              {t("checker.searchLabel")}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id="symptom-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("checker.searchPlaceholder")}
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-navy placeholder:text-slate-400 focus:border-teal-dark focus:outline-none"
                maxLength={100}
              />
            </div>

            {data && (
              <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={t("checker.filterLabel")}>
                {[{ id: "all", name: t("checker.all"), count: data.total }, ...data.categories].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    aria-pressed={category === c.id}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      category === c.id
                        ? "border-navy bg-navy text-white"
                        : "border-slate-300 bg-white text-slate-600 hover:border-navy hover:text-navy"
                    }`}
                  >
                    {c.id === "all" ? c.name : categoryName(c.id, c.name)} <span className="opacity-70">({c.count})</span>
                  </button>
                ))}
              </div>
            )}

            <div className="mt-5">
              {loading && <LoadingState label={t("checker.loading")} />}
              {error && <ErrorState message={errorMessage(error)} onRetry={reload} />}
              {data && filtered.length === 0 && (
                <EmptyState title={t("checker.noMatchTitle")}>{t("checker.noMatchText", { query })}</EmptyState>
              )}
              {data && filtered.length > 0 && (
                <div className="space-y-6">
                  <p className="text-xs text-slate-500" aria-live="polite">
                    {t("checker.showing", { shown: filtered.length, total: data.total })}
                  </p>
                  {grouped.map(([id, g]) => (
                    <section key={id} aria-labelledby={`cat-${id}`}>
                      <h2 id={`cat-${id}`} className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                        {g.name}
                      </h2>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {g.items.map((s) => {
                          const on = selectedIds.has(s.id);
                          return (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => onToggle(s)}
                              aria-pressed={on}
                              data-symptom={s.id}
                              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                                on
                                  ? "border-teal bg-teal-50 font-medium text-navy"
                                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                              }`}
                            >
                              <span>{symptomLabel(s)}</span>
                              <span
                                className={`flex h-5 w-5 flex-none items-center justify-center rounded border ${
                                  on ? "border-teal bg-teal text-navy" : "border-slate-300"
                                }`}
                                aria-hidden="true"
                              >
                                {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        <aside className="lg:col-span-1" aria-label={t("checker.selectionAria")}>
          <Card className="p-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{t("checker.selectedTitle")}</h2>
              <span
                className="rounded-full bg-navy px-2.5 py-0.5 text-sm font-semibold text-white"
                data-testid="selected-count"
                aria-label={t("checker.selectedCount", { count: selected.length })}
              >
                {selected.length}
              </span>
            </div>
            <div className="mt-4">
              {selected.length === 0 ? (
                <p className="text-sm text-slate-500">{t("checker.noneSelected")}</p>
              ) : (
                <SelectedSymptomsList symptoms={selected} onRemove={remove} />
              )}
            </div>
            {limitHit && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {t("checker.limit", { max: MAX_SYMPTOMS })}
              </p>
            )}
            <div className="mt-5 flex flex-col gap-2">
              <Button onClick={() => navigate("/review")} disabled={selected.length === 0}>
                {t("checker.review")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button variant="secondary" onClick={clear} disabled={selected.length === 0}>
                <Trash2 className="h-4 w-4" aria-hidden="true" /> {t("checker.clearAll")}
              </Button>
            </div>
          </Card>
        </aside>
      </div>

      {/* Mobile: keep the selection count and next step reachable while scrolling the long list */}
      {selected.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-2px_8px_rgba(16,43,70,0.08)] backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <span className="text-sm font-medium text-navy">
              {t("common.symptomsSelected", { count: selected.length })}
            </span>
            <Button onClick={() => navigate("/review")} className="py-2">
              {t("checker.mobileReview")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
      {selected.length > 0 && <div className="h-16 lg:hidden" aria-hidden="true" />}
    </div>
  );
}
