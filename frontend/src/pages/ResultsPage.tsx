import { ArrowLeft, ChevronDown, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DiseaseInfoPanel } from "../components/DiseaseInfoPanel";
import { ProbabilityChart } from "../components/ProbabilityChart";
import { SelectedSymptomsList } from "../components/SelectedSymptomsList";
import { StepIndicator } from "../components/StepIndicator";
import { Button, ButtonLink, Card, Disclaimer, EmptyState, PageHeader } from "../components/ui";
import { useAssessment } from "../context/AssessmentContext";
import { useI18n } from "../i18n/I18nContext";
import type { DiseasePrediction } from "../types/api";

function PredictionCard({ p }: { p: DiseasePrediction }) {
  const { t, diseaseName, formatPercent } = useI18n();
  const name = diseaseName(p.disease, p.name);
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4 p-5" data-testid={`prediction-${p.rank}`}>
        <div className="flex items-start gap-4">
          <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
            {p.rank}
          </span>
          <div>
            <h3 className="text-lg font-semibold">{name}</h3>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-navy">{formatPercent(p.probability)}</p>
          <p className="text-xs text-slate-500">{t("results.match")}</p>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
          <div className="h-full rounded-full bg-teal" style={{ width: `${Math.max(p.probability * 100, 0.5)}%` }} />
        </div>
      </div>

      {p.info && (
        <details className="group border-t border-slate-100">
          <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-semibold text-navy hover:bg-slate-50">
            {t("results.aboutCondition", { name })}
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="px-5 pb-5">
            <p className="mb-4 text-xs text-slate-500">{t("results.sourcesNote")}</p>
            <DiseaseInfoPanel info={p.info} />
          </div>
        </details>
      )}
    </Card>
  );
}

export function ResultsPage() {
  const { result, selected, reset } = useAssessment();
  const { t, rich, diseaseName, formatPercent } = useI18n();
  const navigate = useNavigate();

  if (!result) {
    return (
      <div>
        <StepIndicator current={2} />
        <EmptyState title={t("results.emptyTitle")}>
          <p>{t("results.emptyText")}</p>
          <ButtonLink to={selected.length ? "/review" : "/check"} className="mt-4">
            {selected.length ? t("results.goReview") : t("results.start")}
          </ButtonLink>
        </EmptyState>
      </div>
    );
  }

  const top = result.predictions[0];
  return (
    <div className="space-y-6">
      <StepIndicator current={2} />
      <PageHeader eyebrow={t("results.eyebrow")} title={t("results.title")}>
        {rich("results.summary", {
          count: result.selected_symptoms.length,
          name: diseaseName(top.disease, top.name),
          pct: formatPercent(top.probability),
        })}
      </PageHeader>

      <Disclaimer />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-3 font-semibold">{t("results.top3")}</h2>
          <ProbabilityChart predictions={result.predictions} />
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">{t("results.yourSymptoms")}</h2>
          <div className="mt-3">
            <SelectedSymptomsList symptoms={result.selected_symptoms} />
          </div>
        </Card>
      </div>

      <section aria-label={t("results.detailsAria")} className="space-y-4">
        {result.predictions.map((p) => (
          <PredictionCard key={p.disease} p={p} />
        ))}
      </section>

      <Card className="p-5 text-sm text-slate-600">
        <h2 className="mb-1 font-semibold text-navy">{t("results.readTitle")}</h2>
        {t("results.readText")}
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button
          onClick={() => {
            reset();
            navigate("/check");
          }}
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> {t("results.newAssessment")}
        </Button>
        <ButtonLink to="/review" variant="secondary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t("results.editSymptoms")}
        </ButtonLink>
      </div>
    </div>
  );
}
