import { ArrowLeft, Info, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { SelectedSymptomsList } from "../components/SelectedSymptomsList";
import { StepIndicator } from "../components/StepIndicator";
import { Button, ButtonLink, Card, EmptyState, ErrorState, PageHeader } from "../components/ui";
import { useAssessment } from "../context/AssessmentContext";
import { useI18n } from "../i18n/I18nContext";
import { api, toApiError, type ApiError } from "../services/api";

export function ReviewPage() {
  const { selected, remove, setResult } = useAssessment();
  const [submitting, setSubmitting] = useState(false);
  // Keep the error itself (not its text) so the message follows a language switch.
  const [error, setError] = useState<ApiError | null>(null);
  const { t, errorMessage } = useI18n();
  const navigate = useNavigate();

  async function submit() {
    if (selected.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await api.predict(selected.map((s) => s.id));
      setResult(result);
      navigate("/results");
    } catch (e) {
      setError(toApiError(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <StepIndicator current={1} />
      <PageHeader eyebrow={t("review.eyebrow")} title={t("review.title")}>
        {t("review.intro")}
      </PageHeader>

      {selected.length === 0 ? (
        <EmptyState title={t("review.emptyTitle")}>
          <p>{t("review.emptyText")}</p>
          <ButtonLink to="/check" className="mt-4">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t("review.goSelect")}
          </ButtonLink>
        </EmptyState>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">
                {t("common.symptomsSelected", { count: selected.length })}
              </h2>
              <ButtonLink to="/check" variant="ghost" className="px-2 py-1">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t("review.addMore")}
              </ButtonLink>
            </div>
            <div className="mt-4">
              <SelectedSymptomsList symptoms={selected} onRemove={remove} />
            </div>
            {error && (
              <div className="mt-5">
                <ErrorState message={errorMessage(error)} onRetry={submit} />
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
              <Button onClick={submit} disabled={submitting} className="px-5">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> {t("review.submitting")}
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" aria-hidden="true" /> {t("review.submit")}
                  </>
                )}
              </Button>
              <ButtonLink to="/check" variant="secondary">
                {t("review.back")}
              </ButtonLink>
            </div>
          </Card>

          <Card className="h-fit border-teal/40 bg-teal-50 p-5">
            <h2 className="flex items-center gap-2 font-semibold">
              <Info className="h-5 w-5 text-teal-dark" aria-hidden="true" /> {t("review.howTitle")}
            </h2>
            <ul className="mt-3 space-y-3 text-sm text-slate-700">
              <li>
                <strong className="text-navy">{t("review.how1Strong")}</strong> {t("review.how1")}
              </li>
              <li>
                <strong className="text-navy">{t("review.how2Strong")}</strong> {t("review.how2")}
              </li>
              <li>{t("review.how3")}</li>
            </ul>
          </Card>
        </div>
      )}
    </div>
  );
}
