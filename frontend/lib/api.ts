import type {
  BugReport,
  DashboardStats,
  GenerateTestsRequest,
  GenerateTestsResponse,
  RunTestsResponse,
} from "@/types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function request<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      detail = body.detail ?? JSON.stringify(body);
    } catch {
      // ignore parse error
    }
    throw new Error(detail);
  }

  return res.json() as Promise<T>;
}

// ── Public API ────────────────────────────────────────────────────────────────

export function generateTests(
  payload: GenerateTestsRequest,
): Promise<GenerateTestsResponse> {
  return request("/api/generate-tests", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function runTests(suiteId: number): Promise<RunTestsResponse> {
  return request("/api/run-tests", {
    method: "POST",
    body: JSON.stringify({ suite_id: suiteId }),
  });
}

export function analyzeFailure(resultId: number): Promise<BugReport> {
  return request("/api/analyze-failure", {
    method: "POST",
    body: JSON.stringify({ result_id: resultId }),
  });
}

export function getStats(): Promise<DashboardStats> {
  return request("/api/stats");
}

export function getHistory(limit = 20) {
  return request(`/api/history?limit=${limit}`);
}

export function getRunDetail(runId: number) {
  return request(`/api/runs/${runId}`);
}

export function getAllSuites() {
  return request(`/api/suites`);
}
