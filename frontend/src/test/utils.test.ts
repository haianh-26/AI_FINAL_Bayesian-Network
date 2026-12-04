import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";
import { toApiError } from "../services/api";
import { formatNumber, formatPercent } from "../utils/format";

describe("formatPercent", () => {
  it("formats probabilities", () => {
    expect(formatPercent(0.9415)).toBe("94.2%");
    expect(formatPercent(1)).toBe("100.0%");
    expect(formatPercent(0)).toBe("0.0%");
    expect(formatPercent(0.0004)).toBe("<0.1%");
    expect(formatPercent(0.99995)).toBe(">99.9%");
    expect(formatPercent(Number.NaN)).toBe("–");
  });
  it("formats numbers", () => {
    expect(formatNumber(0.15664, 3)).toBe("0.157");
    expect(formatNumber(null)).toBe("–");
  });
});

function axiosError(status: number | null, detail?: unknown): AxiosError {
  const err = new AxiosError("failed", "ERR");
  if (status !== null) {
    err.response = {
      status,
      statusText: "",
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: { detail },
    };
  }
  return err;
}

describe("toApiError", () => {
  it("reports an unreachable backend", () => {
    expect(toApiError(axiosError(null)).message).toMatch(/Cannot connect to HealthCheck/);
  });
  it("reads FastAPI validation errors", () => {
    const e = toApiError(axiosError(422, [{ msg: "Value error, Duplicate symptoms are not allowed: cough" }]));
    expect(e.status).toBe(422);
    expect(e.message).toBe("Duplicate symptoms are not allowed: cough");
  });
  it("reads unknown-symptom errors", () => {
    const e = toApiError(axiosError(422, { message: "Unknown symptom name(s).", unknown_symptoms: ["foo"] }));
    expect(e.message).toBe("Unknown symptom name(s). (foo)");
  });
  it("explains an unavailable service", () => {
    expect(toApiError(axiosError(503, { message: "not available" })).message).toMatch(/temporarily unavailable/);
  });
});
