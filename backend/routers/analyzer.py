import json

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import (
    AnalyzeFailureRequest,
    BugReport,
    BugReportSchema,
    TestCase,
    TestResult,
)
from services import ai_service

router = APIRouter()


@router.post("/analyze-failure", response_model=BugReportSchema)
async def analyze_failure(
    request: AnalyzeFailureRequest,
    db: Session = Depends(get_db),
):
    # ── 1. Load result ────────────────────────────────────────────────────────
    result: TestResult | None = (
        db.query(TestResult).filter(TestResult.id == request.result_id).first()
    )
    if not result:
        raise HTTPException(status_code=404, detail="Test result not found")
    if result.status == "PASS":
        raise HTTPException(status_code=400, detail="Cannot analyze a passing test")

    # ── 2. Return cached report if already analyzed ───────────────────────────
    if result.bug_report:
        existing = result.bug_report
        return BugReportSchema(
            id=existing.id,
            result_id=existing.result_id,
            root_cause=existing.root_cause,
            severity=existing.severity,
            explanation=existing.explanation,
            recommended_fix=existing.recommended_fix,
            code_suggestion=existing.code_suggestion,
            affected_components=(
                json.loads(existing.affected_components)
                if existing.affected_components
                else []
            ),
            created_at=existing.created_at,
        )

    # ── 3. Call AI ────────────────────────────────────────────────────────────
    tc: TestCase = result.test_case

    try:
        analysis = await ai_service.analyze_failure(
            test_name=tc.name,
            description=tc.description,
            method=tc.method,
            endpoint=tc.endpoint,
            input_data=json.loads(tc.input_data) if tc.input_data else None,
            expected_status=tc.expected_status,
            actual_status=result.actual_status,
            response_body=result.response_body,
            error=result.error_message,
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"AI service error: {exc}")

    # ── 4. Persist & return ───────────────────────────────────────────────────
    bug = BugReport(
        result_id=result.id,
        root_cause=analysis.get("root_cause", "Unknown"),
        severity=analysis.get("severity", "medium"),
        explanation=analysis.get("explanation", ""),
        recommended_fix=analysis.get("recommended_fix", ""),
        code_suggestion=analysis.get("code_suggestion"),
        affected_components=json.dumps(analysis.get("affected_components", [])),
    )
    db.add(bug)
    db.commit()
    db.refresh(bug)

    return BugReportSchema(
        id=bug.id,
        result_id=bug.result_id,
        root_cause=bug.root_cause,
        severity=bug.severity,
        explanation=bug.explanation,
        recommended_fix=bug.recommended_fix,
        code_suggestion=bug.code_suggestion,
        affected_components=(
            json.loads(bug.affected_components) if bug.affected_components else []
        ),
        created_at=bug.created_at,
    )
