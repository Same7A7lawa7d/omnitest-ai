import json

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import (
    GenerateTestsRequest,
    GenerateTestsResponse,
    TestCase,
    TestCaseSchema,
    TestSuite,
)
from services import ai_service

router = APIRouter()


@router.post("/generate-tests", response_model=GenerateTestsResponse)
async def generate_tests(
    request: GenerateTestsRequest,
    db: Session = Depends(get_db),
):
    # ── 1. Call AI ────────────────────────────────────────────────────────────
    try:
        raw_cases = await ai_service.generate_test_cases(request.feature_description)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"AI service error: {exc}")

    if not raw_cases:
        raise HTTPException(
            status_code=422,
            detail="AI returned no test cases. Try a more specific feature description.",
        )

    # ── 2. Persist suite ──────────────────────────────────────────────────────
    suite = TestSuite(
        name=request.suite_name,
        feature_description=request.feature_description,
        base_url=request.base_url,
    )
    db.add(suite)
    db.flush()  # get suite.id without full commit

    # ── 3. Persist test cases ─────────────────────────────────────────────────
    saved: list[TestCase] = []
    for raw in raw_cases:
        tc = TestCase(
            suite_id=suite.id,
            name=raw.get("name", "Unnamed Test"),
            method=raw.get("method", "GET").upper(),
            endpoint=raw.get("endpoint", "/"),
            input_data=json.dumps(raw["input"]) if raw.get("input") else None,
            headers_data=json.dumps(raw["headers"]) if raw.get("headers") else None,
            expected_status=int(raw.get("expected_status", 200)),
            expected_response=(
                json.dumps(raw["expected_response"])
                if raw.get("expected_response")
                else None
            ),
            test_type=raw.get("test_type", "positive"),
            description=raw.get("description", ""),
        )
        db.add(tc)
        saved.append(tc)

    db.commit()
    db.refresh(suite)
    for tc in saved:
        db.refresh(tc)

    # ── 4. Build response ─────────────────────────────────────────────────────
    breakdown: dict[str, int] = {"positive": 0, "negative": 0, "edge": 0}
    schemas: list[TestCaseSchema] = []

    for tc in saved:
        breakdown[tc.test_type] = breakdown.get(tc.test_type, 0) + 1
        schemas.append(
            TestCaseSchema(
                name=tc.name,
                method=tc.method,
                endpoint=tc.endpoint,
                input=json.loads(tc.input_data) if tc.input_data else None,
                headers=json.loads(tc.headers_data) if tc.headers_data else None,
                expected_status=tc.expected_status,
                expected_response=(
                    json.loads(tc.expected_response) if tc.expected_response else None
                ),
                test_type=tc.test_type,
                description=tc.description,
            )
        )

    return GenerateTestsResponse(
        suite_id=suite.id,
        suite_name=suite.name,
        test_cases=schemas,
        total_count=len(saved),
        breakdown=breakdown,
    )
