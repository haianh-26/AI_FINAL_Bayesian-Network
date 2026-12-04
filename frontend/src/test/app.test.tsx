/**
 * Component / integration tests for the HealthCheck UI.
 * The API module is replaced by a test double that returns responses captured
 * from the real FastAPI backend (src/test/fixtures/*.json).
 */
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { AssessmentProvider } from "../context/AssessmentContext";
import { ApiError } from "../services/api";
import type {
  DiseaseListResponse,
  HealthResponse,
  ModelInfo,
  PredictResponse,
  SymptomListResponse,
} from "../types/api";
import diseasesFx from "./fixtures/diseases.json";
import healthFx from "./fixtures/health.json";
import modelInfoFx from "./fixtures/model_info.json";
import predictFx from "./fixtures/predict.json";
import symptomsFx from "./fixtures/symptoms.json";

const mocks = vi.hoisted(() => ({
  health: vi.fn(),
  symptoms: vi.fn(),
  predict: vi.fn(),
  diseases: vi.fn(),
  disease: vi.fn(),
  modelInfo: vi.fn(),
}));

vi.mock("../services/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../services/api")>();
  return { ...actual, api: mocks };
});

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AssessmentProvider>
        <App />
      </AssessmentProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  Object.values(mocks).forEach((m) => m.mockReset());
  mocks.health.mockResolvedValue(healthFx as HealthResponse);
  mocks.symptoms.mockResolvedValue(symptomsFx as SymptomListResponse);
  mocks.predict.mockResolvedValue(predictFx as PredictResponse);
  mocks.diseases.mockResolvedValue(diseasesFx as DiseaseListResponse);
  mocks.modelInfo.mockResolvedValue(modelInfoFx as unknown as ModelInfo);
});

describe("navigation", () => {
  it("renders the home page with CTA and model status", async () => {
    renderAt("/");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/understand how your symptoms/i);
    expect(screen.getByRole("link", { name: /start symptom assessment/i })).toHaveAttribute("href", "/check");
    expect(await screen.findByText(/Bayesian Network v1\.0\.0 loaded/)).toBeInTheDocument();
  });

  it("navigates between pages with the main menu", async () => {
    const user = userEvent.setup();
    renderAt("/");
    const nav = screen.getByRole("navigation", { name: "Main" });
    await user.click(within(nav).getByRole("link", { name: "About" }));
    expect(await screen.findByRole("heading", { name: /Bayesian Network for Disease Diagnosis/ })).toBeInTheDocument();
    await user.click(within(nav).getByRole("link", { name: "Health Information" }));
    expect(await screen.findByRole("heading", { name: /Conditions covered by the model/ })).toBeInTheDocument();
    await user.click(within(nav).getByRole("link", { name: "Symptom Checker" }));
    expect(await screen.findByRole("heading", { name: /Select your symptoms/ })).toBeInTheDocument();
  });

  it("shows a not-found page for unknown routes", () => {
    renderAt("/does-not-exist");
    expect(screen.getByText("Page not found")).toBeInTheDocument();
  });
});

describe("symptom checker", () => {
  it("loads all symptoms from the API", async () => {
    renderAt("/check");
    expect(screen.getByRole("status")).toHaveTextContent(/loading symptoms/i);
    expect(await screen.findByText(`Showing ${symptomsFx.total} of ${symptomsFx.total} symptoms`)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { pressed: false }).length).toBeGreaterThanOrEqual(symptomsFx.total);
  });

  it("filters symptoms with the search box and shows an empty state", async () => {
    const user = userEvent.setup();
    renderAt("/check");
    const search = await screen.findByLabelText("Search symptoms");
    await user.type(search, "fever");
    expect(screen.getByText(/Showing 2 of/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /High fever/ })).toBeInTheDocument();
    await user.clear(search);
    await user.type(search, "xyz-not-real");
    expect(screen.getByText("No matching symptoms")).toBeInTheDocument();
  });

  it("selects, deselects and clears symptoms", async () => {
    const user = userEvent.setup();
    renderAt("/check");
    const fever = await screen.findByRole("button", { name: /High fever/ });
    const review = screen.getByRole("button", { name: /review symptoms/i });
    expect(review).toBeDisabled();
    await user.click(fever);
    expect(fever).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: /^Headache/ }));
    expect(screen.getByTestId("selected-count")).toHaveTextContent("2");
    expect(review).toBeEnabled();
    await user.click(fever);
    expect(screen.getByTestId("selected-count")).toHaveTextContent("1");
    await user.click(screen.getByRole("button", { name: /clear all/i }));
    expect(screen.getByTestId("selected-count")).toHaveTextContent("0");
  });

  it("filters by category", async () => {
    const user = userEvent.setup();
    renderAt("/check");
    const group = await screen.findByRole("group", { name: /filter by category/i });
    await user.click(within(group).getByRole("button", { name: /Mood & concentration/ }));
    const mental = symptomsFx.categories.find((c) => c.id === "mental")!;
    expect(screen.getByText(`Showing ${mental.count} of ${symptomsFx.total} symptoms`)).toBeInTheDocument();
  });

  it("shows an error state with retry when the API fails", async () => {
    mocks.symptoms.mockRejectedValueOnce(new ApiError("Cannot reach the HealthCheck API", null));
    const user = userEvent.setup();
    renderAt("/check");
    expect(await screen.findByRole("alert")).toHaveTextContent("Cannot reach the HealthCheck API");
    await user.click(screen.getByRole("button", { name: /try again/i }));
    expect(await screen.findByText(/Showing \d+ of/)).toBeInTheDocument();
    expect(mocks.symptoms).toHaveBeenCalledTimes(2);
  });
});

describe("review and results", () => {
  async function selectThree(user: ReturnType<typeof userEvent.setup>) {
    await user.click(await screen.findByRole("button", { name: /High fever/ }));
    await user.click(screen.getByRole("button", { name: /^Headache/ }));
    await user.click(screen.getByRole("button", { name: /^Cough/ }));
    await user.click(screen.getByRole("button", { name: /review symptoms/i }));
  }

  it("explains PRESENT vs UNKNOWN semantics and allows removal", async () => {
    const user = userEvent.setup();
    renderAt("/check");
    await selectThree(user);
    expect(await screen.findByRole("heading", { name: /Review your symptoms/ })).toBeInTheDocument();
    expect(screen.getByText(/Selected symptoms = PRESENT/)).toBeInTheDocument();
    expect(screen.getByText(/Unselected symptoms = UNKNOWN/)).toBeInTheDocument();
    expect(screen.getByText("3 symptoms selected")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Remove Cough" }));
    expect(screen.getByText("2 symptoms selected")).toBeInTheDocument();
  });

  it("submits the selection and renders the real prediction response", async () => {
    const user = userEvent.setup();
    renderAt("/check");
    await selectThree(user);
    await user.click(await screen.findByRole("button", { name: /confirm and get results/i }));
    expect(mocks.predict).toHaveBeenCalledWith(["high_fever", "headache", "cough"]);
    expect(await screen.findByRole("heading", { name: /Your assessment results/ })).toBeInTheDocument();
    for (const p of predictFx.predictions) {
      const card = screen.getByTestId(`prediction-${p.rank}`);
      expect(within(card).getByText(p.name)).toBeInTheDocument();
    }
    expect(screen.getByTestId("probability-chart")).toBeInTheDocument();
    expect(screen.getAllByText(/not a medical diagnosis/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/General medical information about/).length).toBe(3);
  });

  it("shows the API error message when prediction fails", async () => {
    mocks.predict.mockRejectedValueOnce(new ApiError("Unknown symptom name(s).", 422));
    const user = userEvent.setup();
    renderAt("/check");
    await selectThree(user);
    await user.click(await screen.findByRole("button", { name: /confirm and get results/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Unknown symptom name(s).");
  });

  it("shows empty states when there is nothing to review or show", () => {
    renderAt("/review");
    expect(screen.getByText("No symptoms selected")).toBeInTheDocument();
  });

  it("results page without a prediction shows an empty state", async () => {
    renderAt("/results");
    expect(await screen.findByText("No results yet")).toBeInTheDocument();
  });

  it("starting a new assessment clears the selection", async () => {
    const user = userEvent.setup();
    renderAt("/check");
    await selectThree(user);
    await user.click(await screen.findByRole("button", { name: /confirm and get results/i }));
    await user.click(await screen.findByRole("button", { name: /start a new assessment/i }));
    await waitFor(() => expect(screen.getByTestId("selected-count")).toHaveTextContent("0"));
  });
});

describe("health information and about", () => {
  it("lists every condition from the knowledge base", async () => {
    renderAt("/health-info");
    await screen.findAllByRole("link", { name: /Hepatitis A/ });
    const links = screen.getAllByRole("link").filter((a) => a.getAttribute("href")?.startsWith("/health-info/"));
    expect(links).toHaveLength(diseasesFx.total);
    for (const d of diseasesFx.diseases) {
      expect(links.some((a) => a.textContent?.startsWith(d.name))).toBe(true);
    }
  });

  it("shows evaluation metrics from the API on the About page", async () => {
    renderAt("/about");
    expect(await screen.findByText("Independent Testing dataset")).toBeInTheDocument();
    expect(screen.getByText("Pattern-grouped cross-validation (Training)")).toBeInTheDocument();
  });
});
