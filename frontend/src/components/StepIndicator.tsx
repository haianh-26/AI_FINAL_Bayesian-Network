import { Check } from "lucide-react";
import type { TranslationKey } from "../i18n/en";
import { useI18n } from "../i18n/I18nContext";

const STEPS: TranslationKey[] = ["steps.select", "steps.review", "steps.results"];

export function StepIndicator({ current }: { current: 0 | 1 | 2 }) {
  const { t } = useI18n();
  return (
    <ol aria-label={t("steps.aria")} className="mb-6 flex items-center gap-2 text-sm">
      {STEPS.map((key, i) => {
        const label = t(key);
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex items-center gap-2" aria-current={active ? "step" : undefined}>
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                done ? "bg-teal text-navy" : active ? "bg-navy text-white" : "bg-slate-200 text-slate-500"
              }`}
            >
              {done ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
            </span>
            <span className={`hidden sm:inline ${active ? "font-semibold text-navy" : "text-slate-500"}`}>{label}</span>
            {i < STEPS.length - 1 && <span className="mx-1 h-px w-6 bg-slate-300 sm:w-10" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
