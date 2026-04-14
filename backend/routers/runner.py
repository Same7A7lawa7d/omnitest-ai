import json
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import (
    RunTestsRequest,
    RunTestsResponse,
    TestCase,
    TestResult,
    TestResultSchema,
    TestRun,
    TestSuite,
)
from services.test_runner import run_suite

router = APIRouter()


@router.post("/run-tests", response_model=RunTestsResponse)
async def run_tests(
    request: RunTestsRequest,
    db: Session = Depends(get_db),
):
    # ── 1. Load suite ─────────────────────────────────────────────────────────
    suite: TestSuite | None = (
        db.query(TestSuite).filter(TestSuite.id == request.suite_id).first()
    )
    if not suite:
        raise HTTPException(status_code=404, detail=f"Suite {request.suite_id} not found")

    test_cases: list[TestCase] = (
        db.query(TestCase).filter(TestCase.suite_id == suite.id).all()
    )
    if not test_cases:
        raise HTTPException(status_code=400, detail="Suite has no test cases")

    # ── 2. Build execution input ──────────────────────────────────────────────
    tc_dicts = [
        {
            "id": tc.id,
            "name": tc.name,
            "method": tc.method,
            "endpoint": tc.endpoint,
            "input": json.loads(tc.input_data) if tc.input_data else None,
            "headers": json.loads(tc.headers_data) if tc.headers_data else None,
            "expected_status": tc.expected_status,
            "expected_response": (
                json.loads(tc.expected_response) if tc.expected_response else None
            ),
        }
        for tc in test_cases
    ]

    # ── 3. Create run record ──────────────────────────────────────────────────
    run = TestRun(suite_id=suite.id)
    db.add(run)
    db.flush()

    # ── 4. Execute (synchronous runner, called from async handler — OK for SQLite MVP) ──
    raw_results = run_suite(tc_dicts, suite.base_url)

    # ── 5. Persist results ────────────────────────────────────────────────────
    passed = failed = errors = 0
    total_duration = 0.0
    result_records: list[TestResult] = []

    for tc, raw in zip(test_cases, raw_results):
        tr = TestResult(
            run_id=run.id,
            test_case_id=tc.id,
            status=raw["status"],
            actual_status=raw.get("actual_status"),
            response_body=raw.get("response_body"),
            error_message=raw.get("error"),
            duration_ms=raw.get("duration_ms"),
        )
        db.add(tr)
        result_records.append(tr)

        if raw["status"] == "PASS":
            passed += 1
        elif raw["status"] == "FAIL":
            failed += 1
        else:
            errors += 1

        total_duration += raw.get("duration_ms") or 0.0

    total = len(test_cases)
    quality_score = round((passed / total * 100) if total > 0 else 0.0, 1)

    run.total = total
    run.passed = passed
    run.failed = failed
    run.errors = errors
    run.quality_score = quality_score
    run.completed_at = datetime.utcnow()

    db.commit()
    db.refresh(run)
    for tr in result_records:
        db.refresh(tr)

    # ── 6. Build response ─────────────────────────────────────────────────────
    schemas = [
        TestResultSchema(
            result_id=tr.id,
            test_case_id=tc.id,
            test_name=tc.name,
            method=tc.method,
            endpoint=tc.endpoint,
            test_type=tc.test_type,
            status=tr.status,
            expected_status=tc.expected_status,
            actual_status=tr.actual_status,
            response_body=tr.response_body,
            error=tr.error_message,
            duration_ms=tr.duration_ms,
            has_bug_report=False,
        )
        for tc, tr in zip(test_cases, result_records)
    ]

    return RunTestsResponse(
        run_id=run.id,
        total=total,
        passed=passed,
        failed=failed,
        errors=errors,
        quality_score=quality_score,
        duration_ms=round(total_duration, 2),
        results=schemas,
    )
