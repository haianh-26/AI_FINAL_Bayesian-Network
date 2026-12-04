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
import { LanguageProvider } from "../i18n/I18nContext";
import { LANG_STORAGE_KEY } from "../i18n/translate";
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
    <LanguageProvider>
      <MemoryRouter initialEntries={[path]}>
        <AssessmentProvider>
          <App />
        </AssessmentProvider>
      </MemoryRouter>
    </LanguageProvider>,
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
    expect(await screen.findByText("Ready to use")).toBeInTheDocument();
  });

  it("navigates between pages with the main menu", async () => {
    const user = userEvent.setup();
    renderAt("/");
    const nav = screen.getByRole("navigation", { name: "Main" });
    await user.click(within(nav).getByRole("link", { name: "About" }));
    expect(await screen.findByRole("heading", { name: /About HealthCheck/ })).toBeInTheDocument();
    await user.click(within(nav).getByRole("link", { name: "Health Information" }));
    expect(await screen.findByRole("heading", { name: /Health conditions/ })).toBeInTheDocument();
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
    mocks.symptoms.mockRejectedValueOnce(new ApiError("Cannot connect to HealthCheck right now.", null));
    const user = userEvent.setup();
    renderAt("/check");
    expect(await screen.findByRole("alert")).toHaveTextContent("Cannot connect to HealthCheck right now.");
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

  it("explains how answers are used and allows removal", async () => {
    const user = userEvent.setup();
    renderAt("/check");
    await selectThree(user);
    expect(await screen.findByRole("heading", { name: /Review your symptoms/ })).toBeInTheDocument();
    expect(screen.getByText(/Only your selected symptoms are used/)).toBeInTheDocument();
    expect(screen.getByText(/You don't need to mark symptoms you don't have\./)).toBeInTheDocument();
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
    expect(await screen.findByRole("heading", { name: /Your assessment results/ }, { timeout: 5000 })).toBeInTheDocument();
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
    await user.click(await screen.findByRole("button", { name: /start a new assessment/i }, { timeout: 5000 }));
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

  it("shows a plain-language About page without technical details", async () => {
    renderAt("/about");
    expect(await screen.findByRole("heading", { name: "How to use HealthCheck" })).toBeInTheDocument();
    expect(await screen.findByText(String(healthFx.n_diseases))).toBeInTheDocument();
    for (const word of [/Bayes/i, /dataset/i, /posterior/i, /accuracy/i]) {
      expect(screen.queryByText(word)).toBeNull();
    }
  });
});

describe("bilingual EN | VI", () => {
  function switchTo(user: ReturnType<typeof userEvent.setup>, code: "EN" | "VI") {
    const group = screen.getByRole("group", { name: /Language|Ngôn ngữ/ });
    return user.click(within(group).getByRole("button", { name: code }));
  }

  it("defaults to English and switches instantly, remembering the choice", async () => {
    const user = userEvent.setup();
    renderAt("/");
    expect(document.documentElement.lang).toBe("en");
    expect(screen.getByRole("button", { name: "EN" })).toHaveAttribute("aria-pressed", "true");
    expect(await screen.findByText("Ready to use")).toBeInTheDocument();

    await switchTo(user, "VI");
    const nav = screen.getByRole("navigation", { name: "Điều hướng chính" });
    for (const label of ["Trang chủ", "Kiểm tra triệu chứng", "Thông tin sức khỏe", "Giới thiệu"]) {
      expect(within(nav).getByRole("link", { name: label })).toBeInTheDocument();
    }
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Tìm hiểu mối liên hệ/);
    expect(screen.getByText("Sẵn sàng sử dụng")).toBeInTheDocument();
    expect(screen.getAllByText(/không phải là chẩn đoán y khoa/).length).toBeGreaterThan(0);
    expect(localStorage.getItem(LANG_STORAGE_KEY)).toBe("vi");
    expect(document.documentElement.lang).toBe("vi");
    expect(document.title).toMatch(/Công cụ kiểm tra triệu chứng/);
    expect(mocks.health).toHaveBeenCalledTimes(1); // no refetch or reload on switch

    await switchTo(user, "EN");
    expect(screen.getByText("Ready to use")).toBeInTheDocument();
    expect(localStorage.getItem(LANG_STORAGE_KEY)).toBe("en");
  });

  it("restores the saved language on the next visit", () => {
    localStorage.setItem(LANG_STORAGE_KEY, "vi");
    renderAt("/does-not-exist");
    expect(screen.getByText("Không tìm thấy trang")).toBeInTheDocument();
  });

  it("ignores an invalid saved language", () => {
    localStorage.setItem(LANG_STORAGE_KEY, "fr");
    renderAt("/does-not-exist");
    expect(screen.getByText("Page not found")).toBeInTheDocument();
  });

  it("runs the complete symptom-checking workflow in Vietnamese with unchanged ids and values", async () => {
    localStorage.setItem(LANG_STORAGE_KEY, "vi");
    const user = userEvent.setup();
    renderAt("/check");
    expect(await screen.findByText(`Đang hiển thị ${symptomsFx.total} / ${symptomsFx.total} triệu chứng`)).toBeInTheDocument();
    const group = screen.getByRole("group", { name: "Lọc theo nhóm" });
    expect(within(group).getByRole("button", { name: /Tâm trạng và tập trung/ })).toBeInTheDocument();

    // Search matches the Vietnamese label and still matches English words.
    const search = screen.getByLabelText("Tìm triệu chứng");
    await user.type(search, "sốt");
    expect(screen.getByRole("button", { name: /^Sốt cao/ })).toBeInTheDocument();
    await user.clear(search);
    await user.type(search, "fever");
    expect(screen.getByRole("button", { name: /^Sốt cao/ })).toBeInTheDocument();
    await user.clear(search);

    await user.click(screen.getByRole("button", { name: /^Sốt cao/ }));
    await user.click(screen.getByRole("button", { name: /^Đau đầu$/ }));
    await user.click(screen.getByRole("button", { name: /^Ho$/ }));
    await user.click(screen.getByRole("button", { name: /Xem lại triệu chứng/ }));

    expect(await screen.findByRole("heading", { name: "Xem lại triệu chứng" })).toBeInTheDocument();
    expect(screen.getByText("Đã chọn 3 triệu chứng")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bỏ chọn Ho" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Xác nhận và xem kết quả/ }));
    expect(mocks.predict).toHaveBeenCalledWith(["high_fever", "headache", "cough"]);

    expect(await screen.findByRole("heading", { name: "Kết quả đánh giá của bạn" }, { timeout: 5000 })).toBeInTheDocument();
    const names = ["Cảm lạnh thông thường", "Sốt xuất huyết Dengue", "Sốt thương hàn"];
    predictFx.predictions.forEach((p, i) => {
      const card = screen.getByTestId(`prediction-${p.rank}`);
      expect(within(card).getByText(names[i])).toBeInTheDocument();
      expect(within(card).getByText(`${(p.probability * 100).toFixed(1).replace(".", ",")}%`)).toBeInTheDocument();
    });
    expect(screen.getAllByText(/Thông tin y khoa chung về/)).toHaveLength(3);
    expect(screen.getAllByText("Triệu chứng thường gặp").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Dấu hiệu cảnh báo").length).toBeGreaterThan(0);
    expect(screen.getByText("Nghẹt mũi hoặc chảy nước mũi")).toBeInTheDocument(); // knowledge base text

    // Switching language on the results page re-renders the same result without a new request.
    await switchTo(user, "EN");
    expect(screen.getByRole("heading", { name: "Your assessment results" })).toBeInTheDocument();
    expect(within(screen.getByTestId("prediction-1")).getByText("Common Cold")).toBeInTheDocument();
    expect(within(screen.getByTestId("prediction-1")).getByText("94.2%")).toBeInTheDocument();
    expect(mocks.predict).toHaveBeenCalledTimes(1);
  });

  it("translates API errors in Vietnamese", async () => {
    localStorage.setItem(LANG_STORAGE_KEY, "vi");
    mocks.symptoms.mockRejectedValueOnce(new ApiError("Cannot connect to HealthCheck right now.", null));
    renderAt("/check");
    expect(await screen.findByRole("alert")).toHaveTextContent("Hiện không thể kết nối đến HealthCheck");
    expect(screen.getByRole("button", { name: /Thử lại/ })).toBeInTheDocument();
  });

  it("shows health information and About in Vietnamese", async () => {
    localStorage.setItem(LANG_STORAGE_KEY, "vi");
    renderAt("/health-info");
    expect(await screen.findByRole("heading", { name: "Các bệnh" })).toBeInTheDocument();
    await screen.findAllByRole("link", { name: /Viêm gan A/ });
    const links = screen.getAllByRole("link").filter((a) => a.getAttribute("href")?.startsWith("/health-info/"));
    expect(links).toHaveLength(diseasesFx.total);
    expect(screen.getByText(/Thông tin này mang tính chất chung/)).toBeInTheDocument();
  });

  it("shows the About page in Vietnamese", async () => {
    localStorage.setItem(LANG_STORAGE_KEY, "vi");
    renderAt("/about");
    expect(await screen.findByRole("heading", { name: "Cách sử dụng HealthCheck" })).toBeInTheDocument();
    expect(screen.getByText("Nguồn tin cậy")).toBeInTheDocument();
  });
});
