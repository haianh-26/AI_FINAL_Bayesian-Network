import { ArrowLeft, ChevronDown, Database, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DiseaseInfoPanel } from "../components/DiseaseInfoPanel";
import { ProbabilityChart } from "../components/ProbabilityChart";
import { SelectedSymptomsList } from "../components/SelectedSymptomsList";
import { StepIndicator } from "../components/StepIndicator";
import { Button, ButtonLink, Card, Disclaimer, EmptyState, PageHeader } from "../components/ui";
import { useAssessment } from "../context/AssessmentContext";
import type { DiseasePrediction } from "../types/api";
import { formatPercent } from "../utils/format";

function PredictionCard({ p }: { p: DiseasePrediction }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4 p-5" data-testid={`prediction-${p.rank}`}>
        <div className="flex items-start gap-4">
          <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
            {p.rank}
          </span>
          <div>
            <h3 className="text-lg font-semibold">{p.name}</h3>
            {p.name !== p.disease && <p className="text-xs text-slate-500">Dataset label: {p.disease}</p>}
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-navy">{formatPercent(p.probability)}</p>
          <p className="text-xs text-slate-500">posterior probability</p>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
          <div className="h-full rounded-full bg-teal" style={{ width: `${Math.max(p.probability * 100, 0.5)}%` }} />
        </div>
      </div>

      <div className="border-t border-slate-100 bg-slate-50 px-5 py-4">
        <h4 className="flex items-center gap-2 text-sm font-semibold">
          <Database className="h-4 w-4 text-teal-dark" aria-hidden="true" /> Learned from the dataset
        </h4>
        <p className="mt-1 text-xs text-slate-500">
          How often each of your symptoms appeared with this disease in the training data — P(symptom | disease), with
          Laplace smoothing.
        </p>
        <ul className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          {p.symptom_likelihoods.map((s) => (
            <li key={s.id} className="flex justify-between gap-2 border-b border-slate-200/70 py-1">
              <span>{s.label}</span>
              <span className="font-medium tabular-nums text-navy">{formatPercent(s.probability_given_disease)}</span>
            </li>
          ))}
        </ul>
      </div>

      {p.info && (
        <details className="group border-t border-slate-100">
          <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-sm font-semibold text-navy hover:bg-slate-50">
            General medical information about {p.name}
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="px-5 pb-5">
            <p className="mb-4 text-xs text-slate-500">
              Educational content summarised from WHO, NHS and MedlinePlus. It is separate from the model and does not
              affect the prediction.
            </p>
            <DiseaseInfoPanel info={p.info} />
          </div>
        </details>
      )}
    </Card>
  );
}

export function ResultsPage() {
  const { result, selected, reset } = useAssessment();
  const navigate = useNavigate();

  if (!result) {
    return (
      <div>
        <StepIndicator current={2} />
        <EmptyState title="No results yet">
          <p>Select and review your symptoms to run an assessment.</p>
          <ButtonLink to={selected.length ? "/review" : "/check"} className="mt-4">
            {selected.length ? "Go to review" : "Start an assessment"}
          </ButtonLink>
        </EmptyState>
      </div>
    );
  }

  const top = result.predictions[0];
  return (
    <div className="space-y-6">
      <StepIndicator current={2} />
      <PageHeader eyebrow="Step 3" title="Your assessment results">
        Based on {result.selected_symptoms.length} selected symptom{result.selected_symptoms.length === 1 ? "" : "s"},
        the condition most consistent with your answers in the training data is <strong>{top.name}</strong> (
        {formatPercent(top.probability)}).
      </PageHeader>

      <Disclaimer text={result.disclaimer} />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-3 font-semibold">Top 3 predicted conditions</h2>
          <ProbabilityChart predictions={result.predictions} />
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold">Evidence used</h2>
          <div className="mt-3">
            <SelectedSymptomsList symptoms={result.selected_symptoms} />
          </div>
          <p className="mt-4 text-xs text-slate-500">{result.evidence_semantics}</p>
          <dl className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <div className="flex justify-between">
              <dt>Model</dt>
              <dd className="text-right">v{result.model.version}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Inference</dt>
              <dd className="text-right">{result.model.inference}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Diseases / symptoms</dt>
              <dd>
                {result.model.n_diseases} / {result.model.n_symptoms}
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      <section aria-label="Prediction details" className="space-y-4">
        {result.predictions.map((p) => (
          <PredictionCard key={p.disease} p={p} />
        ))}
      </section>

      <Card className="p-5 text-sm text-slate-600">
        <h2 className="mb-1 font-semibold text-navy">How to read these numbers</h2>
        Posterior probabilities describe how well your selected symptoms match the patterns in a small public dataset of
        41 conditions, assuming symptoms are independent given the disease. A high percentage is not clinical
        certainty: the dataset does not contain every possible condition, and the model knows nothing about your
        history, examination or tests.
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button
          onClick={() => {
            reset();
            navigate("/check");
          }}
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start a new assessment
        </Button>
        <ButtonLink to="/review" variant="secondary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Edit symptoms
        </ButtonLink>
      </div>
    </div>
  );
}
