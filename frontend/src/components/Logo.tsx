import { HeartPulse } from "lucide-react";
import { useState } from "react";
import { useI18n } from "../i18n/I18nContext";

/**
 * Uses /assets/logo.png when the file exists (add it to frontend/public/assets/),
 * otherwise falls back to a clean text logo.
 */
export function Logo({ inverted = false }: { inverted?: boolean }) {
  const { t } = useI18n();
  const [imageOk, setImageOk] = useState(true);
  const text = inverted ? "text-white" : "text-navy";
  return (
    <span className="flex items-center gap-2">
      {imageOk ? (
        <img
          src="/assets/logo.png"
          alt={t("logo.alt")}
          className="h-9 w-auto"
          onError={() => setImageOk(false)}
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal text-navy"
        >
          <HeartPulse className="h-5 w-5" strokeWidth={2.25} />
        </span>
      )}
      <span className={`text-lg font-semibold tracking-tight ${text}`}>
        Health<span className={inverted ? "text-teal" : "text-teal-dark"}>Check</span>
      </span>
    </span>
  );
}
