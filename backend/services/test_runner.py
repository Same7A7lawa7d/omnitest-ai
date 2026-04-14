"""
Test Runner Service — implements the Page Object Model (POM) pattern for API testing.

Architecture:
  APIEndpoint      → Data class representing a single endpoint (method + path)
  APIClient        → POM base: encapsulates an app's HTTP surface, owns the session
  TestCaseExecutor → Runs one test case via an APIClient; validates status + body
  run_suite()      → Orchestrates execution of an entire test suite
"""
import time
from dataclasses import dataclass
from typing import Optional

import requests


# ─────────────────────────────────────────────────────────────────────────────
# POM Layer 1 — Endpoint descriptor
# ─────────────────────────────────────────────────────────────────────────────

@dataclass
class APIEndpoint:
    """Represents a single API endpoint — the atomic unit of the POM for APIs."""

    method: str
    path: str

    def __post_init__(self) -> None:
        self.method = self.method.upper()
        if not self.path.startswith("/"):
            self.path = "/" + self.path


# ─────────────────────────────────────────────────────────────────────────────
# POM Layer 2 — Application-level client (the "Page Object")
# ─────────────────────────────────────────────────────────────────────────────

class APIClient:
    """
    Base API client — the Page Object equivalent for API testing.

    One instance per target application. Owns a persistent requests.Session so
    connection pooling and shared headers are handled transparently.
    Extend this class for application-specific helpers (auth, retry logic, etc.).
    """

    def __init__(self, base_url: str) -> None:
        self.base_url = base_url.rstrip("/")
        self.session = requests.Session()
        self.session.headers.update({"Content-Type": "application/json"})

    def request(
        self,
        endpoint: APIEndpoint,
        timeout: int = 10,
        **kwargs,
    ) -> requests.Response:
        url = self.base_url + endpoint.path
        return self.session.request(endpoint.method, url, timeout=timeout, **kwargs)

    def close(self) -> None:
        self.session.close()

    def __enter__(self):
        return self

    def __exit__(self, *_):
        self.close()


# ─────────────────────────────────────────────────────────────────────────────
# POM Layer 3 — Test-case executor
# ─────────────────────────────────────────────────────────────────────────────

class TestCaseExecutor:
    """
    Executes a single test case dict against the given APIClient.
    Validates HTTP status code and optional expected-response fields.
    Returns a result dict consumed by the router / DB layer.
    """

    def __init__(self, client: APIClient) -> None:
        self.client = client

    def execute(self, test_case: dict) -> dict:
        endpoint = APIEndpoint(test_case["method"], test_case["endpoint"])
        kwargs: dict = {}

        if test_case.get("input"):
            kwargs["json"] = test_case["input"]
        if test_case.get("headers"):
            kwargs["headers"] = test_case["headers"]

        t0 = time.perf_counter()

        try:
            response = self.client.request(endpoint, **kwargs)
            duration_ms = round((time.perf_counter() - t0) * 1000, 2)

            passed = response.status_code == test_case["expected_status"]

            # Optional deep-field validation
            if passed and test_case.get("expected_response"):
                try:
                    body = response.json()
                    for key, expected_val in test_case["expected_response"].items():
                        if body.get(key) != expected_val:
                            passed = False
                            break
                except Exception:
                    passed = False

            return {
                "status": "PASS" if passed else "FAIL",
                "actual_status": response.status_code,
                "response_body": response.text[:2000],
                "error": None,
                "duration_ms": duration_ms,
            }

        except requests.exceptions.ConnectionError as exc:
            return self._error_result(t0, f"Connection refused — is the server running? ({exc})")
        except requests.exceptions.Timeout:
            return self._error_result(t0, "Request timed out after 10 s")
        except Exception as exc:
            return self._error_result(t0, str(exc))

    @staticmethod
    def _error_result(t0: float, message: str) -> dict:
        return {
            "status": "ERROR",
            "actual_status": None,
            "response_body": None,
            "error": message,
            "duration_ms": round((time.perf_counter() - t0) * 1000, 2),
        }


# ─────────────────────────────────────────────────────────────────────────────
# Suite orchestrator
# ─────────────────────────────────────────────────────────────────────────────

def run_suite(test_cases: list[dict], base_url: str) -> list[dict]:
    """
    Run an entire list of test-case dicts against base_url.
    Returns one result dict per input test case (same order).
    """
    results: list[dict] = []
    with APIClient(base_url) as client:
        executor = TestCaseExecutor(client)
        for tc in test_cases:
            result = executor.execute(tc)
            result["test_case_id"] = tc.get("id")
            results.append(result)
    return results
