import { Card, Disclaimer, ErrorState, PageHeader } from "../components/ui";
import { useAsync } from "../hooks/useAsync";
import type { TranslationKey } from "../i18n/en";
import { useI18n } from "../i18n/I18nContext";
import { api } from "../services/api";

const HOW_TO: TranslationKey[] = ["about.how1", "about.how2", "about.how3"];
const IMPORTANT: TranslationKey[] = ["about.imp1", "about.imp2", "about.imp3", "about.imp4"];

export function AboutPage() {
  const { t, errorMessage } = useI18n();
  const health = useAsync(() => api.health(), []);
  return (
    <div className="space-y-10">
      <PageHeader eyebrow={t("about.eyebrow")} title={t("about.title")}>
        {t("about.intro")}
      </PageHeader>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-xl font-bold">{t("about.howTitle")}</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-600">
            {HOW_TO.map((step) => (
              <li key={step}>{t(step)}</li>
            ))}
          </ol>
        </Card>
        <Card className="p-6">
          <h2 className="text-xl font-bold">{t("about.coversTitle")}</h2>
          <p className="mt-2 text-sm text-slate-600">{t("about.coversText")}</p>
          {health.error && (
            <div className="mt-4">
              <ErrorState message={errorMessage(health.error)} onRetry={health.reload} />
            </div>
          )}
          {health.data && (
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              {[
                [t("home.symptoms"), health.data.n_symptoms],
                [t("home.conditions"), health.data.n_diseases],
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

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-xl font-bold">{t("about.importantTitle")}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
            {IMPORTANT.map((item) => (
              <li key={item}>{t(item)}</li>
            ))}
          </ul>
        </Card>
        <Card className="p-6">
          <h2 className="text-xl font-bold">{t("about.sourcesTitle")}</h2>
          <p className="mt-2 text-sm text-slate-600">{t("about.sourcesText")}</p>
        </Card>
      </section>

      <Disclaimer />
    </div>
  );
}
