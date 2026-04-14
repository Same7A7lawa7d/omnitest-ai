export interface TestCase {
  name: string;
  method: string;
  endpoint: string;
  input: Record<string, unknown> | null;
  headers: Record<string, string> | null;
  expected_status: number;
  expected_response: Record<string, unknown> | null;
  test_type: "positive" | "negative" | "edge";
  description: string;
}

export interface GenerateTestsRequest {
  feature_description: string;
  base_url: string;
  suite_name?: string;
}

export interface GenerateTestsResponse {
  suite_id: number;
  suite_name: string;
  test_cases: TestCase[];
  total_count: number;
  breakdown: { positive: number; negative: number; edge: number };
}

export interface TestResult {
  result_id: number;
  test_case_id: number;
  test_name: string;
  method: string;
  endpoint: string;
  test_type: string;
  status: "PASS" | "FAIL" | "ERROR";
  expected_status: number;
  actual_status: number | null;
  response_body: string | null;
  error: string | null;
  duration_ms: number | null;
  has_bug_report: boolean;
}

export interface RunTestsResponse {
  run_id: number;
  total: number;
  passed: number;
  failed: number;
  errors: number;
  quality_score: number;
  duration_ms: number;
  results: TestResult[];
}

export interface BugReport {
  id: number;
  result_id: number;
  root_cause: string;
  severity: "critical" | "high" | "medium" | "low";
  explanation: string;
  recommended_fix: string;
  code_suggestion: string | null;
  affected_components: string[];
  created_at: string;
}

export interface DashboardStats {
  total_suites: number;
  total_runs: number;
  total_tests_executed: number;
  overall_pass_rate: number;
  overall_quality_score: number;
  recent_runs: RecentRun[];
  severity_breakdown: Record<string, number>;
}

export interface RecentRun {
  run_id: number;
  suite_name: string;
  started_at: string;
  quality_score: number;
  passed: number;
  failed: number;
  total: number;
}
