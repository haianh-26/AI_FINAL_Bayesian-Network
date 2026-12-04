import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AssessmentProvider } from "./context/AssessmentContext";
import { LanguageProvider } from "./i18n/I18nContext";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      <BrowserRouter>
        <AssessmentProvider>
          <App />
        </AssessmentProvider>
      </BrowserRouter>
    </LanguageProvider>
  </StrictMode>,
);
