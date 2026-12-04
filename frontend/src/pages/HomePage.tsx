import { ArrowRight, BarChart3, ClipboardCheck, ListChecks, Network } from "lucide-react";
import { ButtonLink, Card, Disclaimer } from "../components/ui";
import { useAsync } from "../hooks/useAsync";
import { api } from "../services/api";

const STEPS = [
  {
    icon: ListChecks,
    title: "1. Select your symptoms",
    text: "Search or browse the symptoms the model was trained on and select the ones that are present.",
  },
  {
    icon: ClipboardCheck,
    title: "2. Review your selection",
    text: "Confirm the list. Selected symptoms count as present; everything else is treated as unknown.",
  },
  {
    icon: Network,
    title: "3. Bayesian inference",
    text: "A Bayesian Network computes P(disease | symptoms) exactly with Variable Elimination.",
  },
  {
    icon: BarChart3,
    title: "4. Explore the results",
    text: "See the three most probable conditions, their posterior probabilities and trusted educational information.",
  },
];

export function HomePage() {
  const health = useAsync(() => api.health(), []);
  return (
    <div className="space-y-14">
      <section className="grid items-center gap-10 rounded-2xl bg-navy px-6 py-12 text-white sm:px-10 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-teal">Smart Symptom Checker</p>
          <h1 className="mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl">
            Understand how your symptoms relate to common conditions
          </h1>
          <p className="mt-4 max-w-xl text-slate-300">
            HealthCheck uses a Bayesian Network learned from a public symptom–disease dataset to estimate which
            conditions are most consistent with the symptoms you select — and shows you exactly how confident the model
            is.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/check" variant="accent" className="px-5 py-3 text-base">
              Start Symptom Assessment <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink to="/about" variant="ghost" className="px-5 py-3 text-base text-white hover:bg-navy-700">
              How the model works
            </ButtonLink>
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-300">Model status</p>
            {health.loading && <p className="mt-2 text-slate-300">Connecting to the API…</p>}
            {health.error && <p className="mt-2 text-amber-300">API unavailable — start the backend to run assessments.</p>}
            {health.data && (
              <dl className="mt-3 grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-slate-400">Symptoms</dt>
                  <dd className="text-3xl font-bold text-white">{health.data.n_symptoms}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-slate-400">Conditions</dt>
                  <dd className="text-3xl font-bold text-white">{health.data.n_diseases}</dd>
                </div>
                <div className="col-span-2 flex items-center gap-2 text-sm">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${health.data.model_loaded ? "bg-teal" : "bg-amber-400"}`}
                    aria-hidden="true"
                  />
                  <span className="text-slate-300">
                    {health.data.model_loaded
                      ? `Bayesian Network v${health.data.model_version} loaded`
                      : "Model not loaded"}
                  </span>
                </div>
              </dl>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="how-it-works">
        <h2 id="how-it-works" className="text-2xl font-bold">
          How it works
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-dark">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="educational" className="grid items-start gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 id="educational" className="text-xl font-bold">
            Educational, not diagnostic
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            The predictions are statistical associations learned from a small public dataset with 41 conditions. They
            cannot account for your medical history, examination or tests, and they are not a diagnosis. Use HealthCheck
            to learn how probabilistic reasoning works — and talk to a health professional about your health.
          </p>
        </Card>
        <Disclaimer />
      </section>
    </div>
  );
}
