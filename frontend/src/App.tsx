import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { LoadingState } from "./components/ui";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ReviewPage } from "./pages/ReviewPage";
import { SymptomCheckerPage } from "./pages/SymptomCheckerPage";

// Heavier pages (Recharts, long content) are code-split.
const ResultsPage = lazy(() => import("./pages/ResultsPage").then((m) => ({ default: m.ResultsPage })));
const AboutPage = lazy(() => import("./pages/AboutPage").then((m) => ({ default: m.AboutPage })));
const HealthInfoPage = lazy(() => import("./pages/HealthInfoPage").then((m) => ({ default: m.HealthInfoPage })));
const DiseaseDetailPage = lazy(() =>
  import("./pages/HealthInfoPage").then((m) => ({ default: m.DiseaseDetailPage })),
);

export default function App() {
  return (
    <Suspense fallback={<LoadingState />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="check" element={<SymptomCheckerPage />} />
          <Route path="review" element={<ReviewPage />} />
          <Route path="results" element={<ResultsPage />} />
          <Route path="health-info" element={<HealthInfoPage />} />
          <Route path="health-info/:slug" element={<DiseaseDetailPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
