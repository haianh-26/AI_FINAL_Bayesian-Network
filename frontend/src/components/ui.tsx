import { AlertTriangle, Inbox, Loader2, RefreshCw, ShieldAlert } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";

type Variant = "primary" | "accent" | "secondary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  primary: "bg-navy text-white hover:bg-navy-700 disabled:bg-slate-300 disabled:text-slate-500",
  accent: "bg-teal text-navy hover:bg-[#13a594] disabled:bg-slate-300 disabled:text-slate-500",
  secondary:
    "border border-slate-300 bg-white text-navy hover:border-navy hover:bg-navy-50 disabled:text-slate-400",
  ghost: "text-navy hover:bg-navy-50 disabled:text-slate-400",
  danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50 disabled:text-slate-400",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed";

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  className = "",
  ...props
}: LinkProps & { variant?: Variant }) {
  return <Link className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}>{children}</div>;
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-6">
      {eyebrow && <p className="text-sm font-semibold uppercase tracking-wide text-teal-dark">{eyebrow}</p>}
      <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{title}</h1>
      {children && <div className="mt-2 max-w-3xl text-slate-600">{children}</div>}
    </div>
  );
}

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex items-center justify-center gap-3 py-16 text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin text-teal-dark" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center">
      <AlertTriangle className="h-7 w-7 text-red-600" aria-hidden="true" />
      <p className="max-w-lg text-sm text-red-800">{message}</p>
      {onRetry && (
        <Button variant="danger" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <Inbox className="h-7 w-7 text-slate-400" aria-hidden="true" />
      <p className="font-semibold text-navy">{title}</p>
      {children && <div className="max-w-md text-sm text-slate-600">{children}</div>}
    </div>
  );
}

export function Disclaimer({ text, compact = false }: { text?: string; compact?: boolean }) {
  return (
    <div
      role="note"
      className={`flex gap-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 ${compact ? "p-3 text-xs" : "p-4 text-sm"}`}
    >
      <ShieldAlert className="mt-0.5 h-5 w-5 flex-none text-amber-700" aria-hidden="true" />
      <p>
        <strong className="font-semibold">Medical disclaimer. </strong>
        {text ??
          "HealthCheck is an academic project. Its results are statistical estimates learned from a public dataset and are not a medical diagnosis. If you are unwell, contact a qualified health professional; in an emergency, call your local emergency number."}
      </p>
    </div>
  );
}
