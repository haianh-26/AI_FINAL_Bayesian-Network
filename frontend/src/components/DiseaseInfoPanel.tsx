import { AlertOctagon, BookOpen, ExternalLink, HeartHandshake, Stethoscope } from "lucide-react";
import type { ReactNode } from "react";
import type { DiseaseInfo } from "../types/api";

function Section({ icon, title, items, tone = "default" }: {
  icon: ReactNode;
  title: string;
  items: string[];
  tone?: "default" | "warning";
}) {
  if (!items.length) return null;
  return (
    <div className={tone === "warning" ? "rounded-lg border border-red-200 bg-red-50 p-4" : ""}>
      <h4 className={`mb-2 flex items-center gap-2 text-sm font-semibold ${tone === "warning" ? "text-red-800" : ""}`}>
        {icon}
        {title}
      </h4>
      <ul className={`list-disc space-y-1 pl-5 text-sm ${tone === "warning" ? "text-red-900" : "text-slate-700"}`}>
        {items.map((it) => (
          <li key={it}>{it}</li>
        ))}
      </ul>
    </div>
  );
}

/** Educational information from the knowledge base (separate from model inference). */
export function DiseaseInfoPanel({ info }: { info: DiseaseInfo }) {
  if (!info.info_available) {
    return <p className="text-sm text-slate-600">Verified educational information is not available for this condition.</p>;
  }
  return (
    <div className="space-y-5">
      {info.description && <p className="text-slate-700">{info.description}</p>}
      <div className="grid gap-5 md:grid-cols-2">
        <Section icon={<Stethoscope className="h-4 w-4 text-teal-dark" aria-hidden="true" />} title="Common symptoms" items={info.common_symptoms} />
        <Section icon={<HeartHandshake className="h-4 w-4 text-teal-dark" aria-hidden="true" />} title="General self-care" items={info.self_care} />
        <Section icon={<BookOpen className="h-4 w-4 text-teal-dark" aria-hidden="true" />} title="When to seek medical attention" items={info.when_to_seek_care} />
        <Section icon={<AlertOctagon className="h-4 w-4 text-red-700" aria-hidden="true" />} title="Warning signs" items={info.warning_signs} tone="warning" />
      </div>
      {info.references.length > 0 && (
        <div>
          <h4 className="mb-2 text-sm font-semibold">References</h4>
          <ul className="space-y-1 text-sm">
            {info.references.map((r) => (
              <li key={r.url}>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-teal-dark underline-offset-2 hover:underline"
                >
                  {r.publisher}: {r.title}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
