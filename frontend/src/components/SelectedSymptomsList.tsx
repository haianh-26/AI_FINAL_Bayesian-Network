import { X } from "lucide-react";
import { useI18n } from "../i18n/I18nContext";
import type { Symptom } from "../types/api";

export function SelectedSymptomsList({
  symptoms,
  onRemove,
}: {
  symptoms: Pick<Symptom, "id" | "label">[];
  onRemove?: (id: string) => void;
}) {
  const { t, symptomLabel } = useI18n();
  return (
    <ul className="flex flex-wrap gap-2" aria-label={t("selected.aria")}>
      {symptoms.map((s) => (
        <li
          key={s.id}
          className="inline-flex items-center gap-1 rounded-full border border-teal/40 bg-teal-50 py-1 pl-3 pr-1 text-sm text-navy"
        >
          <span>{symptomLabel(s)}</span>
          {onRemove ? (
            <button
              type="button"
              onClick={() => onRemove(s.id)}
              className="rounded-full p-1 text-slate-500 hover:bg-white hover:text-red-700"
              aria-label={t("selected.remove", { name: symptomLabel(s) })}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <span className="pr-2" />
          )}
        </li>
      ))}
    </ul>
  );
}
