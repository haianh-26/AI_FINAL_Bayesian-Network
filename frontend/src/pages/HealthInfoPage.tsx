import { ArrowLeft, ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { DiseaseInfoPanel } from "../components/DiseaseInfoPanel";
import { ButtonLink, Card, Disclaimer, EmptyState, ErrorState, LoadingState, PageHeader } from "../components/ui";
import { useAsync } from "../hooks/useAsync";
import { api } from "../services/api";

export function HealthInfoPage() {
  const { data, error, loading, reload } = useAsync(() => api.diseases(), []);
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.diseases ?? []).filter(
      (d) => !q || d.name.toLowerCase().includes(q) || d.label.toLowerCase().includes(q),
    );
  }, [data, query]);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Health information" title="Conditions covered by the model">
        General educational information about each of the conditions in the training dataset, summarised from WHO, NHS
        and MedlinePlus. This information is kept separate from the Bayesian Network and does not affect predictions.
      </PageHeader>

      <div className="relative max-w-md">
        <label htmlFor="disease-search" className="sr-only">
          Search conditions
        </label>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input
          id="disease-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search conditions…"
          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-navy focus:border-teal-dark focus:outline-none"
        />
      </div>

      {loading && <LoadingState label="Loading health information…" />}
      {error && <ErrorState message={error.message} onRetry={reload} />}
      {data && filtered.length === 0 && <EmptyState title="No matching conditions" />}
      {data && filtered.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((d) => (
            <li key={d.slug}>
              <Link
                to={`/health-info/${d.slug}`}
                className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-teal"
              >
                <span className="flex items-center justify-between gap-2 font-semibold text-navy">
                  {d.name}
                  <ChevronRight className="h-4 w-4 flex-none text-slate-400 group-hover:text-teal-dark" aria-hidden="true" />
                </span>
                {d.description && <span className="mt-1 line-clamp-3 text-sm text-slate-600">{d.description}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {data && <Disclaimer text={data.disclaimer} compact />}
    </div>
  );
}

export function DiseaseDetailPage() {
  const { slug = "" } = useParams();
  const { data, error, loading, reload } = useAsync(() => api.disease(slug), [slug]);
  return (
    <div className="space-y-6">
      <ButtonLink to="/health-info" variant="ghost" className="px-2">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All conditions
      </ButtonLink>
      {loading && <LoadingState />}
      {error && <ErrorState message={error.message} onRetry={error.status === 404 ? undefined : reload} />}
      {data && (
        <>
          <PageHeader eyebrow="Health information" title={data.name}>
            {data.name !== data.label && <span className="text-sm text-slate-500">Dataset label: {data.label}</span>}
          </PageHeader>
          <Card className="p-6">
            <DiseaseInfoPanel info={data} />
          </Card>
          <Disclaimer compact />
        </>
      )}
    </div>
  );
}
