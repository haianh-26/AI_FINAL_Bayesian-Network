import { ArrowLeft, Info, Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { SelectedSymptomsList } from "../components/SelectedSymptomsList";
import { StepIndicator } from "../components/StepIndicator";
import { Button, ButtonLink, Card, EmptyState, ErrorState, PageHeader } from "../components/ui";
import { useAssessment } from "../context/AssessmentContext";
import { api, toApiError } from "../services/api";

export function ReviewPage() {
  const { selected, remove, setResult } = useAssessment();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
      setError(toApiError(e).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <StepIndicator current={1} />
      <PageHeader eyebrow="Step 2" title="Review your symptoms">
        Check the list below before running the Bayesian Network. You can remove symptoms or go back to add more.
      </PageHeader>

      {selected.length === 0 ? (
        <EmptyState title="No symptoms selected">
          <p>Select at least one symptom before requesting results.</p>
          <ButtonLink to="/check" className="mt-4">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Go to symptom selection
          </ButtonLink>
        </EmptyState>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">
                {selected.length} symptom{selected.length === 1 ? "" : "s"} selected
              </h2>
              <ButtonLink to="/check" variant="ghost" className="px-2 py-1">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Add more
              </ButtonLink>
            </div>
            <div className="mt-4">
              <SelectedSymptomsList symptoms={selected} onRemove={remove} />
            </div>
            {error && (
              <div className="mt-5">
                <ErrorState message={error} onRetry={submit} />
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
              <Button onClick={submit} disabled={submitting} className="px-5">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Running inference…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" aria-hidden="true" /> Confirm and get results
                  </>
                )}
              </Button>
              <ButtonLink to="/check" variant="secondary">
                Back to symptom list
              </ButtonLink>
            </div>
          </Card>

          <Card className="h-fit border-teal/40 bg-teal-50 p-5">
            <h2 className="flex items-center gap-2 font-semibold">
              <Info className="h-5 w-5 text-teal-dark" aria-hidden="true" /> How your answers are used
            </h2>
            <ul className="mt-3 space-y-3 text-sm text-slate-700">
              <li>
                <strong className="text-navy">Selected symptoms = PRESENT.</strong> Each one is entered into the
                Bayesian Network as observed evidence.
              </li>
              <li>
                <strong className="text-navy">Unselected symptoms = UNKNOWN.</strong> They are <em>not</em> assumed to be
                absent. The model sums over both possibilities (marginalisation).
              </li>
              <li>
                The result is the posterior probability <code className="rounded bg-white px-1">P(disease | symptoms)</code>{" "}
                for each of the conditions in the training dataset.
              </li>
            </ul>
          </Card>
        </div>
      )}
    </div>
  );
}
