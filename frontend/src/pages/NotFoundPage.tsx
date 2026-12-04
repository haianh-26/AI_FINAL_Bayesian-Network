import { ButtonLink, EmptyState } from "../components/ui";
import { useI18n } from "../i18n/I18nContext";

export function NotFoundPage() {
  const { t } = useI18n();
  return (
    <EmptyState title={t("notFound.title")}>
      <p>{t("notFound.text")}</p>
      <ButtonLink to="/" className="mt-4">
        {t("notFound.back")}
      </ButtonLink>
    </EmptyState>
  );
}
