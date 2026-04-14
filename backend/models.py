from datetime import datetime
from typing import Any, Optional

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from pydantic import BaseModel, Field

from database import Base


# ─────────────────────────────────────────
# SQLAlchemy ORM Models
# ─────────────────────────────────────────

class TestSuite(Base):
    __tablename__ = "test_suites"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    feature_description: Mapped[str] = mapped_column(Text)
    base_url: Mapped[str] = mapped_column(String(500))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    test_cases: Mapped[list["TestCase"]] = relationship(
        back_populates="suite", cascade="all, delete-orphan"
    )
    runs: Mapped[list["TestRun"]] = relationship(
        back_populates="suite", cascade="all, delete-orphan"
    )


class TestCase(Base):
    __tablename__ = "test_cases"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    suite_id: Mapped[int] = mapped_column(ForeignKey("test_suites.id"))
    name: Mapped[str] = mapped_column(String(300))
    method: Mapped[str] = mapped_column(String(10))
    endpoint: Mapped[str] = mapped_column(String(500))
    input_data: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    headers_data: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    expected_status: Mapped[int] = mapped_column(Integer)
    expected_response: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    test_type: Mapped[str] = mapped_column(String(20))  # positive | negative | edge
    description: Mapped[str] = mapped_column(Text)

    suite: Mapped["TestSuite"] = relationship(back_populates="test_cases")
    results: Mapped[list["TestResult"]] = relationship(back_populates="test_case")


class TestRun(Base):
    __tablename__ = "test_runs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    suite_id: Mapped[int] = mapped_column(ForeignKey("test_suites.id"))
    started_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    total: Mapped[int] = mapped_column(Integer, default=0)
    passed: Mapped[int] = mapped_column(Integer, default=0)
    failed: Mapped[int] = mapped_column(Integer, default=0)
    errors: Mapped[int] = mapped_column(Integer, default=0)
    quality_score: Mapped[float] = mapped_column(Float, default=0.0)

    suite: Mapped["TestSuite"] = relationship(back_populates="runs")
    results: Mapped[list["TestResult"]] = relationship(
        back_populates="run", cascade="all, delete-orphan"
    )


class TestResult(Base):
    __tablename__ = "test_results"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    run_id: Mapped[int] = mapped_column(ForeignKey("test_runs.id"))
    test_case_id: Mapped[int] = mapped_column(ForeignKey("test_cases.id"))
    status: Mapped[str] = mapped_column(String(10))  # PASS | FAIL | ERROR
    actual_status: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    response_body: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    duration_ms: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    run: Mapped["TestRun"] = relationship(back_populates="results")
    test_case: Mapped["TestCase"] = relationship(back_populates="results")
    bug_report: Mapped[Optional["BugReport"]] = relationship(
        back_populates="result", uselist=False
    )


class BugReport(Base):
    __tablename__ = "bug_reports"
    __table_args__ = (UniqueConstraint("result_id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    result_id: Mapped[int] = mapped_column(ForeignKey("test_results.id"))
    root_cause: Mapped[str] = mapped_column(Text)
    severity: Mapped[str] = mapped_column(String(20))
    explanation: Mapped[str] = mapped_column(Text)
    recommended_fix: Mapped[str] = mapped_column(Text)
    code_suggestion: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    affected_components: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # JSON
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    result: Mapped["TestResult"] = relationship(back_populates="bug_report")


# ─────────────────────────────────────────
# Pydantic Schemas
# ─────────────────────────────────────────

class TestCaseSchema(BaseModel):
    name: str
    method: str
    endpoint: str
    input: Optional[dict[str, Any]] = None
    headers: Optional[dict[str, str]] = None
    expected_status: int
    expected_response: Optional[dict[str, Any]] = None
    test_type: str
    description: str

    model_config = {"from_attributes": True}


class GenerateTestsRequest(BaseModel):
    feature_description: str = Field(..., min_length=10)
    base_url: str = Field(..., min_length=5)
    suite_name: str = Field(default="Generated Suite")


class GenerateTestsResponse(BaseModel):
    suite_id: int
    suite_name: str
    test_cases: list[TestCaseSchema]
    total_count: int
    breakdown: dict[str, int]


class RunTestsRequest(BaseModel):
    suite_id: int


class TestResultSchema(BaseModel):
    result_id: int
    test_case_id: int
    test_name: str
    method: str
    endpoint: str
    test_type: str
    status: str
    expected_status: int
    actual_status: Optional[int] = None
    response_body: Optional[str] = None
    error: Optional[str] = None
    duration_ms: Optional[float] = None
    has_bug_report: bool = False


class RunTestsResponse(BaseModel):
    run_id: int
    total: int
    passed: int
    failed: int
    errors: int
    quality_score: float
    duration_ms: float
    results: list[TestResultSchema]


class AnalyzeFailureRequest(BaseModel):
    result_id: int


class BugReportSchema(BaseModel):
    id: int
    result_id: int
    root_cause: str
    severity: str
    explanation: str
    recommended_fix: str
    code_suggestion: Optional[str] = None
    affected_components: list[str]
    created_at: datetime

    model_config = {"from_attributes": True}


class DashboardStats(BaseModel):
    total_suites: int
    total_runs: int
    total_tests_executed: int
    overall_pass_rate: float
    overall_quality_score: float
    recent_runs: list[dict]
    severity_breakdown: dict[str, int]
