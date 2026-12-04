import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import type { TranslationKey } from "../i18n/en";
import { useI18n } from "../i18n/I18nContext";
import { LANGUAGES } from "../i18n/translate";
import { Logo } from "./Logo";

const NAV: { to: string; key: TranslationKey; end?: boolean }[] = [
  { to: "/", key: "nav.home", end: true },
  { to: "/check", key: "nav.checker" },
  { to: "/health-info", key: "nav.healthInfo" },
  { to: "/about", key: "nav.about" },
];

function navClass({ isActive }: { isActive: boolean }) {
  return `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? "bg-navy-50 text-navy" : "text-slate-600 hover:bg-slate-100 hover:text-navy"
  }`;
}

/** EN | VI switcher: changes the display language instantly and remembers the choice. */
function LanguageSwitcher() {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t("lang.label")} className="flex items-center rounded-md border border-slate-200 p-0.5 text-xs font-semibold">
      {LANGUAGES.map((code, i) => (
        <span key={code} className="flex items-center">
          {i > 0 && <span className="px-0.5 text-slate-300" aria-hidden="true">|</span>}
          <button
            type="button"
            lang={code}
            onClick={() => setLang(code)}
            aria-pressed={lang === code}
            title={t(code === "en" ? "lang.en" : "lang.vi")}
            className={`rounded px-2 py-1 transition-colors ${
              lang === code ? "bg-navy text-white" : "text-slate-600 hover:bg-slate-100 hover:text-navy"
            }`}
          >
            {code.toUpperCase()}
          </button>
        </span>
      ))}
    </div>
  );
}

export function Layout() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
        {t("nav.skip")}
      </a>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" aria-label={t("nav.homeLink")}>
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <nav aria-label={t("nav.main")} className="hidden items-center gap-1 md:flex">
              {NAV.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end} className={navClass}>
                  {t(n.key)}
                </NavLink>
              ))}
            </nav>
            <LanguageSwitcher />
            <button
              type="button"
              className="rounded-md p-2 text-navy md:hidden"
              aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
        {open && (
          <nav aria-label={t("nav.mobile")} className="border-t border-slate-200 bg-white px-4 py-2 md:hidden">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={(s) => `block ${navClass(s)}`}>
                {t(n.key)}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-navy text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm sm:px-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md">
            <Logo inverted />
            <p className="mt-3 text-slate-400">{t("footer.tagline")}</p>
          </div>
          <div className="flex gap-6">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="hover:text-white">
                {t(n.key)}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
