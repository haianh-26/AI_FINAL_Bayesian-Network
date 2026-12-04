import { Card, Disclaimer, ErrorState, LoadingState, PageHeader } from "../components/ui";
import { useAsync } from "../hooks/useAsync";
import { api } from "../services/api";
import type { MetricSet } from "../types/api";
import { formatNumber, formatPercent } from "../utils/format";

const STACK = [
  { area: "Frontend", items: "React, TypeScript, Vite, Tailwind CSS, React Router, Recharts, Lucide React, Axios" },
  { area: "Backend", items: "Python, FastAPI, Uvicorn, Pydantic" },
  { area: "AI / ML", items: "pgmpy (Bayesian Network + Variable Elimination), pandas, NumPy, scikit-learn, NetworkX" },
];

function MetricTable({ title, m, note }: { title: string; m: MetricSet; note: string }) {
  const rows: [string, string][] = [
    ["Samples", String(m.n_samples)],
    ["Accuracy (top-1)", formatPercent(m.accuracy)],
    ["Top-3 accuracy", formatPercent(m.top3_accuracy)],
    ["Macro precision / recall / F1", `${formatNumber(m.precision_macro)} / ${formatNumber(m.recall_macro)} / ${formatNumber(m.f1_macro)}`],
    ["Weighted F1", formatNumber(m.f1_weighted)],
    ["Log loss", formatNumber(m.log_loss)],
    ["Multiclass Brier score", formatNumber(m.brier_multiclass)],
  ];
  return (
    <Card className="p-5">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-xs text-slate-500">{note}</p>
      <table className="mt-3 w-full text-sm">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} className="border-b border-slate-100 last:border-0">
              <th scope="row" className="py-1.5 text-left font-normal text-slate-600">
                {k}
              </th>
              <td className="py-1.5 text-right font-medium tabular-nums text-navy">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

export function AboutPage() {
  const info = useAsync(() => api.modelInfo(), []);
  const ev = info.data?.evaluation;
  return (
    <div className="space-y-10">
      <PageHeader eyebrow="About" title="Bayesian Network for Disease Diagnosis">
        HealthCheck is a university final project in Artificial Intelligence. It demonstrates how a probabilistic
        graphical model can reason from observed symptoms to likely conditions, and how to communicate the uncertainty of
        that reasoning honestly.
      </PageHeader>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-xl font-bold">The Bayesian Network</h2>
          <p className="mt-2 text-sm text-slate-600">
            The network has one parent node, <strong>Disease</strong>, and one binary child node for every symptom
            (present / not recorded). This Naive Bayes-shaped structure encodes the assumption that symptoms are
            conditionally independent given the disease:
          </p>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-navy-50 p-3 text-sm text-navy">
            P(Disease, S₁…Sₙ) = P(Disease) × ∏ᵢ P(Sᵢ | Disease)
          </pre>
          <p className="mt-3 text-sm text-slate-600">
            When you select symptoms, they are entered as evidence and <strong>Variable Elimination</strong> computes the
            exact posterior P(Disease | evidence). Unselected symptoms are <em>unknown</em>: they are summed out rather
            than assumed absent.
          </p>
        </Card>
        <Card className="p-6">
          <h2 className="text-xl font-bold">Learning from the dataset</h2>
          <p className="mt-2 text-sm text-slate-600">
            All parameters are estimated from the supplied <code>Training.csv</code> only: the prior P(Disease) and, for
            each symptom, P(symptom | disease). Laplace (add-one) smoothing keeps every probability above zero so that an
            unusual combination of symptoms never makes a disease strictly impossible. The separate{" "}
            <code>Testing.csv</code> is used only for evaluation.
          </p>
          {info.data && (
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              {[
                ["Nodes", info.data.n_nodes],
                ["Edges", info.data.n_edges],
                ["Symptoms", info.data.n_symptoms],
                ["Diseases", info.data.n_diseases],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg bg-slate-50 p-3">
                  <dt className="text-xs text-slate-500">{k}</dt>
                  <dd className="text-xl font-bold text-navy">{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </Card>
      </section>

      <section aria-labelledby="evaluation">
        <h2 id="evaluation" className="text-xl font-bold">
          Model evaluation
        </h2>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">
          Figures below are read from the saved evaluation results on the server; they are produced by{" "}
          <code>python -m ml.evaluation.evaluate</code>.
        </p>
        <div className="mt-4">
          {info.loading && <LoadingState label="Loading model information…" />}
          {info.error && <ErrorState message={info.error.message} onRetry={info.reload} />}
          {info.data && !ev && <p className="text-sm text-slate-600">No evaluation results have been generated yet.</p>}
          {ev && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <MetricTable
                  title="Independent Testing dataset"
                  m={ev.testing}
                  note={`Testing.csv, same inference semantics as the app. Note: ${ev.overlap.test_symptom_vectors_seen_in_training} of ${ev.overlap.test_rows} Testing symptom patterns also occur in Training.`}
                />
                <MetricTable
                  title="Pattern-grouped cross-validation (Training)"
                  m={ev.grouped_cv}
                  note="Each held-out symptom pattern is never seen during fitting — a stricter test of generalisation."
                />
              </div>
              <Card className="p-5">
                <h3 className="font-semibold">Accuracy when only a few symptoms are reported (Testing)</h3>
                <table className="mt-3 w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                      <th className="py-1 font-medium">Symptoms revealed</th>
                      <th className="py-1 text-right font-medium">Top-1 accuracy</th>
                      <th className="py-1 text-right font-medium">Top-3 accuracy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ev.partial_evidence.map((r) => (
                      <tr key={r.symptoms_revealed} className="border-t border-slate-100">
                        <td className="py-1.5">{r.symptoms_revealed}</td>
                        <td className="py-1.5 text-right tabular-nums text-navy">{formatPercent(r.accuracy)}</td>
                        <td className="py-1.5 text-right tabular-nums text-navy">{formatPercent(r.top3_accuracy)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-2 text-xs text-slate-500">
                  With few symptoms, many conditions remain plausible — which is why the app shows the top three with
                  their probabilities rather than a single answer.
                </p>
              </Card>
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-xl font-bold">Limitations</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
            <li>The dataset covers only 41 conditions; any other condition can never be suggested.</li>
            <li>
              Symptoms are assumed independent given the disease. Several symptoms in the data always occur together, so
              selecting all of them can make probabilities over-confident.
            </li>
            <li>
              The training data contains few distinct symptom patterns per disease, and most Testing patterns also
              occur in Training, so test accuracy overstates real-world performance.
            </li>
            <li>Age, sex, duration, severity, history and test results are not part of the model.</li>
            <li>Probabilities are relative to the dataset, not population prevalence or clinical risk.</li>
          </ul>
        </Card>
        <Card className="p-6">
          <h2 className="text-xl font-bold">Technology stack</h2>
          <dl className="mt-3 space-y-3 text-sm">
            {STACK.map((s) => (
              <div key={s.area}>
                <dt className="font-semibold text-navy">{s.area}</dt>
                <dd className="text-slate-600">{s.items}</dd>
              </div>
            ))}
          </dl>
          {info.data?.dependencies && (
            <p className="mt-4 text-xs text-slate-500">
              Model v{info.data.model_version} trained {new Date(info.data.trained_at).toLocaleString()} with pgmpy{" "}
              {info.data.dependencies.pgmpy}, Python {info.data.dependencies.python}.
            </p>
          )}
        </Card>
      </section>

      <Disclaimer />
    </div>
  );
}
