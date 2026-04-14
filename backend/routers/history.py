import json

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from database import get_db
from models import BugReport, DashboardStats, TestCase, TestResult, TestRun, TestSuite

router = APIRouter()


@router.get("/stats", response_model=DashboardStats)
def get_stats(db: Session = Depends(get_db)):
    total_suites = db.query(func.count(TestSuite.id)).scalar() or 0
    total_runs = db.query(func.count(TestRun.id)).scalar() or 0
    total_tests = db.query(func.count(TestResult.id)).scalar() or 0

    passed = (
        db.query(func.count(TestResult.id))
        .filter(TestResult.status == "PASS")
        .scalar()
        or 0
    )
    pass_rate = round((passed / total_tests * 100) if total_tests > 0 else 0.0, 1)

    avg_quality = db.query(func.avg(TestRun.quality_score)).scalar() or 0.0
    avg_quality = round(float(avg_quality), 1)

    recent = (
        db.query(TestRun)
        .join(TestSuite)
        .order_by(TestRun.started_at.desc())
        .limit(5)
        .all()
    )
    recent_runs = [
        {
            "run_id": r.id,
            "suite_name": r.suite.name,
            "started_at": r.started_at.isoformat(),
            "quality_score": r.quality_score,
            "passed": r.passed,
            "failed": r.failed,
            "total": r.total,
        }
        for r in recent
    ]

    severity_rows = (
        db.query(BugReport.severity, func.count(BugReport.id))
        .group_by(BugReport.severity)
        .all()
    )
    severity_breakdown = {row[0]: row[1] for row in severity_rows}

    return DashboardStats(
        total_suites=total_suites,
        total_runs=total_runs,
        total_tests_executed=total_tests,
        overall_pass_rate=pass_rate,
        overall_quality_score=avg_quality,
        recent_runs=recent_runs,
        severity_breakdown=severity_breakdown,
    )


@router.get("/suites")
def get_all_suites(db: Session = Depends(get_db)):
    suites = db.query(TestSuite).order_by(TestSuite.created_at.desc()).all()
    result = []
    for suite in suites:
        cases = db.query(TestCase).filter(TestCase.suite_id == suite.id).all()
        breakdown = {"positive": 0, "negative": 0, "edge": 0}
        tc_list = []
        for tc in cases:
            breakdown[tc.test_type] = breakdown.get(tc.test_type, 0) + 1
            tc_list.append({
                "id": tc.id,
                "name": tc.name,
                "method": tc.method,
                "endpoint": tc.endpoint,
                "test_type": tc.test_type,
                "expected_status": tc.expected_status,
                "description": tc.description,
                "input": json.loads(tc.input_data) if tc.input_data else None,
                "headers": json.loads(tc.headers_data) if tc.headers_data else None,
            })
        result.append({
            "suite_id": suite.id,
            "suite_name": suite.name,
            "feature_description": suite.feature_description,
            "base_url": suite.base_url,
            "created_at": suite.created_at.isoformat(),
            "total_count": len(cases),
            "breakdown": breakdown,
            "test_cases": tc_list,
        })
    return result


@router.get("/history")
def get_history(limit: int = 20, db: Session = Depends(get_db)):
    runs = (
        db.query(TestRun)
        .join(TestSuite)
        .order_by(TestRun.started_at.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "run_id": r.id,
            "suite_id": r.suite_id,
            "suite_name": r.suite.name,
            "feature_description": r.suite.feature_description,
            "base_url": r.suite.base_url,
            "started_at": r.started_at.isoformat(),
            "completed_at": r.completed_at.isoformat() if r.completed_at else None,
            "total": r.total,
            "passed": r.passed,
            "failed": r.failed,
            "errors": r.errors,
            "quality_score": r.quality_score,
        }
        for r in runs
    ]


@router.get("/runs/{run_id}")
def get_run(run_id: int, db: Session = Depends(get_db)):
    run: TestRun | None = db.query(TestRun).filter(TestRun.id == run_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")

    return {
        "run_id": run.id,
        "suite_id": run.suite_id,
        "suite_name": run.suite.name,
        "quality_score": run.quality_score,
        "total": run.total,
        "passed": run.passed,
        "failed": run.failed,
        "errors": run.errors,
        "started_at": run.started_at.isoformat(),
        "completed_at": run.completed_at.isoformat() if run.completed_at else None,
        "results": [
            {
                "result_id": tr.id,
                "test_case_id": tr.test_case.id,
                "test_name": tr.test_case.name,
                "method": tr.test_case.method,
                "endpoint": tr.test_case.endpoint,
                "test_type": tr.test_case.test_type,
                "status": tr.status,
                "expected_status": tr.test_case.expected_status,
                "actual_status": tr.actual_status,
                "response_body": tr.response_body,
                "error": tr.error_message,
                "duration_ms": tr.duration_ms,
                "has_bug_report": tr.bug_report is not None,
            }
            for tr in run.results
        ],
    }
