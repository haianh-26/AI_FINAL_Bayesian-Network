import { ArrowRight, BarChart3, ClipboardCheck, ListChecks, Network } from "lucide-react";
import { ButtonLink, Card, Disclaimer } from "../components/ui";
import { useAsync } from "../hooks/useAsync";
import { useI18n } from "../i18n/I18nContext";
import { api } from "../services/api";

const STEPS = [
  {
    icon: ListChecks,
    title: "home.step1.title",
    text: "home.step1.text",
  },
  {
    icon: ClipboardCheck,
    title: "home.step2.title",
    text: "home.step2.text",
  },
  {
    icon: Network,
    title: "home.step3.title",
    text: "home.step3.text",
  },
  {
    icon: BarChart3,
    title: "home.step4.title",
    text: "home.step4.text",
  },
] as const;

export function HomePage() {
  const { t } = useI18n();
  const health = useAsync(() => api.health(), []);
  return (
    <div className="space-y-14">
      <section className="grid items-center gap-10 rounded-2xl bg-navy px-6 py-12 text-white sm:px-10 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-teal">{t("home.eyebrow")}</p>
          <h1 className="mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl">
            {t("home.title")}
          </h1>
          <p className="mt-4 max-w-xl text-slate-300">{t("home.intro")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/check" variant="accent" className="px-5 py-3 text-base">
              {t("home.start")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink to="/about" variant="ghost" className="px-5 py-3 text-base text-white hover:bg-navy-700">
              {t("home.learnMore")}
            </ButtonLink>
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-300">{t("home.status")}</p>
            {health.loading && <p className="mt-2 text-slate-300">{t("home.connecting")}</p>}
            {health.error && <p className="mt-2 text-amber-300">{t("home.unavailable")}</p>}
            {health.data && (
              <dl className="mt-3 grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-slate-400">{t("home.symptoms")}</dt>
                  <dd className="text-3xl font-bold text-white">{health.data.n_symptoms}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-slate-400">{t("home.conditions")}</dt>
                  <dd className="text-3xl font-bold text-white">{health.data.n_diseases}</dd>
                </div>
                <div className="col-span-2 flex items-center gap-2 text-sm">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${health.data.model_loaded ? "bg-teal" : "bg-amber-400"}`}
                    aria-hidden="true"
                  />
                  <span className="text-slate-300">
                    {health.data.model_loaded ? t("home.ready") : t("home.notReady")}
                  </span>
                </div>
              </dl>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="how-it-works">
        <h2 id="how-it-works" className="text-2xl font-bold">
          {t("home.howItWorks")}
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-dark">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-semibold">{t(title)}</h3>
              <p className="mt-1 text-sm text-slate-600">{t(text)}</p>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="educational" className="grid items-start gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 id="educational" className="text-xl font-bold">
            {t("home.eduTitle")}
          </h2>
          <p className="mt-2 text-sm text-slate-600">{t("home.eduText")}</p>
        </Card>
        <Disclaimer />
      </section>
    </div>
  );
}
