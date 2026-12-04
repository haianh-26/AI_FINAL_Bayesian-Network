import { ButtonLink, EmptyState } from "../components/ui";

export function NotFoundPage() {
  return (
    <EmptyState title="Page not found">
      <p>The page you are looking for does not exist.</p>
      <ButtonLink to="/" className="mt-4">
        Back to home
      </ButtonLink>
    </EmptyState>
  );
}
