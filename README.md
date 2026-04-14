# OmniTest AI — Autonomous QA Automation Studio

> Describe a feature → AI generates tests → system runs them → AI heals failures. All in one place.

Built with **FastAPI · SQLAlchemy · Claude AI · Next.js 14 · TypeScript · Page Object Model**

---

## What is OmniTest AI?

OmniTest AI is a full-stack QA automation platform that automates the entire software testing lifecycle using artificial intelligence.

Instead of a QA engineer spending days manually writing test cases, executing them, and writing bug reports — OmniTest does all of it in under 60 seconds.

**The problem it solves:**

Manual QA testing is:
- Slow — writing test cases takes hours per feature
- Inconsistent — different engineers test different things
- Repetitive — the same types of bugs are missed every time
- Expensive — senior QA engineers cost money and time

OmniTest replaces the repetitive parts with AI, so QA engineers can focus on what matters: judgment, exploration, and quality strategy.

**Why this matters in real engineering work:**

Every company that ships software needs to test it. API testing specifically is one of the most critical and common forms of testing in the industry. Tools that automate this cycle — generate, run, analyze — are used by QA teams at companies like Google, Meta, Netflix, and every startup shipping APIs.

---

## Live Demo Flow

```
1. Describe your API in plain English
2. Click "Generate Test Suite" → AI creates 13+ test cases
3. Click "Run Tests" → system fires real HTTP requests
4. See PASS / FAIL / ERROR results in real time
5. Click "Analyze" on any failure → AI explains root cause + fix
```

---

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     BROWSER (User)                      │
│              Next.js 14 · TypeScript · Tailwind         │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP (fetch)
                         ▼
┌─────────────────────────────────────────────────────────┐
│                  FASTAPI BACKEND (:8000)                 │
│                                                         │
│  /api/generate-tests  →  ai_service.py  →  Claude AI   │
│  /api/run-tests       →  test_runner.py →  Target API   │
│  /api/analyze-failure →  ai_service.py  →  Claude AI   │
│  /api/stats           →  history.py     →  Database     │
│  /api/suites          →  history.py     →  Database     │
│  /api/history         →  history.py     →  Database     │
└──────────┬──────────────────────────┬───────────────────┘
           │ SQLAlchemy ORM           │ HTTP requests
           ▼                          ▼
┌──────────────────┐       ┌──────────────────────────┐
│  SQLite Database │       │   Target API (:8001)     │
│  omnitest.db     │       │   (API being tested)     │
└──────────────────┘       └──────────────────────────┘
```

### Full Data Flow — Step by Step

**Step 1 — Test Generation:**
```
User fills form → POST /api/generate-tests
→ Pydantic validates input (min length, required fields)
→ ai_service calls Claude AI with structured prompt
→ Claude returns JSON with 13+ test cases
→ Backend saves TestSuite + TestCase rows to SQLite
→ Frontend displays test cases table
```

**Step 2 — Test Execution:**
```
User clicks Run → POST /api/run-tests { suite_id }
→ Backend loads test cases from database
→ Creates TestRun record
→ test_runner.py fires real HTTP requests to target API
→ Each result: compare actual vs expected status + body fields
→ PASS / FAIL / ERROR saved as TestResult rows
→ Quality score calculated: (passed / total) × 100
→ Frontend shows colored results table
```

**Step 3 — Failure Analysis:**
```
User clicks Analyze → POST /api/analyze-failure { result_id }
→ Backend loads TestResult + linked TestCase
→ Check cache: bug report already exists? Return it
→ Send failure context to Claude AI
→ Claude returns: root_cause, severity, fix, code snippet
→ BugReport saved to database
→ Frontend shows bug report card
```

---

## Project Structure

```
qa-automation-project/
│
├── backend/
│   ├── main.py                  # FastAPI app entry point — mounts all routers
│   ├── database.py              # SQLite engine + session factory + get_db()
│   ├── models.py                # ORM models (5 tables) + Pydantic schemas
│   ├── services/
│   │   ├── ai_service.py        # Claude AI integration — generate + analyze
│   │   └── test_runner.py       # POM HTTP runner — APIEndpoint, APIClient, Executor
│   └── routers/
│       ├── generate.py          # POST /api/generate-tests
│       ├── runner.py            # POST /api/run-tests
│       ├── analyzer.py          # POST /api/analyze-failure
│       └── history.py          # GET /api/stats, /suites, /history, /runs/{id}
│
├── frontend/
│   ├── app/
│   │   ├── layout.tsx           # Root HTML layout for all pages
│   │   ├── page.tsx             # Dashboard — main state + orchestration
│   │   ├── history/page.tsx     # Run history with expandable rows
│   │   ├── suites/page.tsx      # All test suites — view + re-run
│   │   └── docs/page.tsx        # Interactive documentation
│   ├── components/
│   │   ├── Header.tsx           # Sticky nav with active page highlighting
│   │   ├── StatsCards.tsx       # 4 live stat cards
│   │   ├── QualityScore.tsx     # Radial gauge chart (Recharts)
│   │   ├── TestGenerator.tsx    # Feature form + generated test cases table
│   │   ├── TestRunner.tsx       # Run button + results table + analyze
│   │   └── BugAnalyzer.tsx      # AI bug report cards
│   ├── lib/api.ts               # Typed fetch wrappers for all endpoints
│   └── types/index.ts           # TypeScript interfaces (mirrors Pydantic schemas)
│
├── demo_api/
│   └── main.py                  # Demo e-commerce API to test against (:8001)
│
└── README.md
```

---

## Core Features

### 1. AI Test Case Generation

**What it does:**
Takes a plain English description of any API feature and generates a complete test suite covering positive paths, negative paths, and edge cases.

**Why it matters in real QA jobs:**
Writing test cases manually is the most time-consuming part of QA work. A junior QA engineer might take 4-6 hours to write a comprehensive test suite for one feature. This generates one in seconds — and covers cases a human might forget (SQL injection, empty strings, boundary values).

**How it works:**
```python
# Structured prompt tells Claude exactly what format to return
_GENERATE_PROMPT = """
Generate a comprehensive test plan...
Return JSON with "test_cases" array.
Coverage requirements:
- At least 5 positive cases (happy path)
- At least 5 negative cases (wrong input, auth failure)
- At least 3 edge cases (empty strings, special chars, huge payloads)
"""
```
Claude returns structured JSON → backend validates and saves to database → frontend renders table.

---

### 2. Real HTTP Test Execution (Page Object Model)

**What it does:**
Executes every test case by sending real HTTP requests to the target API and comparing actual vs expected results.

**Why it matters:**
This is exactly how professional API testing works. Tools like Postman, Newman, and pytest-requests all work the same way — send a request, compare the response. Understanding this pattern is a core QA engineering skill.

**How it works — Page Object Model pattern:**
```
APIEndpoint      → data class: HTTP method + path
APIClient        → owns the HTTP session, builds full URLs
TestCaseExecutor → runs one test, validates result
run_suite()      → orchestrates execution of entire suite
```

The POM pattern means if the base URL changes, you change it in one place only — not in every test case.

**Two-level validation:**
```python
# Level 1: HTTP status code
passed = response.status_code == test_case["expected_status"]

# Level 2: Response body fields
if passed and test_case.get("expected_response"):
    body = response.json()
    for key, expected_val in test_case["expected_response"].items():
        if body.get(key) != expected_val:
            passed = False
```
A test only passes if BOTH levels match. This catches bugs where the status code is correct but the data returned is wrong.

---

### 3. Result Classification

**Three result states:**

| State | Meaning |
|-------|---------|
| PASS | Status code matched + body fields matched |
| FAIL | Status code or body did not match expectations |
| ERROR | Could not reach the server (connection refused, timeout) |

**Why distinguish FAIL from ERROR:**
- FAIL means the API is reachable but behaving wrong → bug in the code
- ERROR means the server is down or unreachable → infrastructure issue

These require completely different responses from an engineering team.

**Quality Score:**
```python
quality_score = (passed / total) * 100
```
A single number that represents suite health. Green ≥ 80%, Yellow ≥ 60%, Red < 60%.

---

### 4. AI Bug Analysis

**What it does:**
For any failed or errored test, sends the full failure context to Claude AI and receives a structured bug report.

**Why it matters:**
Writing a good bug report is a skill. A bad bug report says "it doesn't work." A good bug report says: root cause, what component is affected, how severe it is, and what the fix is. This feature generates professional bug reports automatically.

**What the report contains:**

| Field | Example |
|-------|---------|
| root_cause | "Endpoint missing input validation for email format" |
| severity | critical / high / medium / low |
| explanation | Detailed technical analysis |
| recommended_fix | Step-by-step fix instructions |
| code_suggestion | Actual code showing the fix |
| affected_components | ["API Route Handler", "Validation Layer"] |

**Smart caching:**
```python
if result.bug_report:
    return cached_report  # Don't call AI again
```
If you already analyzed a failure, the cached report is returned instantly. This saves API costs and is faster.

---

## How the Code Works

### How requests are sent

```python
class APIClient:
    def __init__(self, base_url: str):
        self.base_url = base_url.rstrip("/")
        self.session = requests.Session()
        self.session.headers.update({"Content-Type": "application/json"})

    def request(self, endpoint: APIEndpoint, **kwargs) -> requests.Response:
        url = self.base_url + endpoint.path
        return self.session.request(endpoint.method, url, timeout=10, **kwargs)
```

`requests.Session()` reuses the TCP connection between requests — faster than creating a new connection for every test. The 10-second timeout prevents tests from hanging forever if the server is slow.

### How results are validated

```python
def execute(self, test_case: dict) -> dict:
    try:
        response = self.client.request(endpoint, **kwargs)
        passed = response.status_code == test_case["expected_status"]

        if passed and test_case.get("expected_response"):
            body = response.json()
            for key, val in test_case["expected_response"].items():
                if body.get(key) != val:
                    passed = False

        return {"status": "PASS" if passed else "FAIL", ...}

    except requests.exceptions.ConnectionError:
        return {"status": "ERROR", "error": "Connection refused"}
    except requests.exceptions.Timeout:
        return {"status": "ERROR", "error": "Request timed out"}
```

### How database transactions work

```python
suite = TestSuite(name=..., feature_description=..., base_url=...)
db.add(suite)
db.flush()      # get suite.id WITHOUT committing

for raw in raw_cases:
    tc = TestCase(suite_id=suite.id, ...)  # can now use suite.id
    db.add(tc)

db.commit()     # save everything at once (atomic)
```

`flush()` vs `commit()` — if the system crashes between saving the suite and saving the test cases, `commit()` ensures nothing is saved partially. Either everything saves, or nothing does. This is called an **atomic transaction**.

### How the dependency injection works

```python
@router.post("/generate-tests")
async def generate_tests(
    request: GenerateTestsRequest,  # Pydantic validates this automatically
    db: Session = Depends(get_db),  # FastAPI provides a fresh DB session
):
```

`Depends(get_db)` tells FastAPI to call `get_db()` and inject the result. The session is automatically closed after the request — even if an exception occurs.

---

## What You Learn From This Project

| Skill | What you practiced | How to go deeper |
|-------|--------------------|-----------------|
| **REST API testing** | Sending GET/POST/PUT/DELETE, validating responses | Test a real public API like `jsonplaceholder.typicode.com` |
| **FastAPI** | Routers, Pydantic validation, async handlers, dependency injection | Add a new router with CRUD for tags |
| **SQLAlchemy ORM** | Models, relationships, querying, transactions | Add a new table, write a migration |
| **Page Object Model** | Structuring test code in layers | Add header validation to TestCaseExecutor |
| **Prompt Engineering** | Getting structured output from AI | Modify the prompt to also generate performance thresholds |
| **Next.js 14** | App Router, client components, pages | Add a search bar to the Suites page |
| **TypeScript** | Interfaces, typed API calls | Add a new interface and see type errors caught at compile time |
| **React patterns** | useState, useEffect, lifting state up, cleanup functions | Add a filter dropdown to History page |
| **HTTP protocol** | Status codes, headers, request body, response body | Learn what every 2xx, 4xx, 5xx code means |
| **Debugging** | Reading error traces, isolating problems | Break something intentionally and fix it |

---

## Limitations

### Current limitations and why they exist:

**1. SQLite database**
SQLite is a file-based database. Only one write can happen at a time. If two users run tests simultaneously, one will wait.
*Real systems use PostgreSQL or MySQL which support thousands of concurrent writes.*

**2. Synchronous test runner**
`run_suite()` is a synchronous function called from an async FastAPI handler. While tests run (could be 30+ seconds for a large suite), the server event loop is partially blocked.
*Real systems use a job queue (Celery + Redis) so tests run in the background and results are fetched via polling.*

**3. Mock AI in demo mode**
The current `ai_service.py` returns hardcoded test cases to allow testing without an API key.
*Real mode uses Claude AI which costs ~$0.01–0.05 per test suite generation.*

**4. No authentication**
Anyone who knows the URL can use the system and consume API credits.
*Real systems require login, API keys, or OAuth.*

**5. No parallel test execution**
Tests run one by one sequentially. 20 tests × 10s timeout = 200 seconds worst case.
*Real systems run tests in parallel threads or processes.*

**6. In-memory demo API**
The demo e-commerce API stores data in Python dicts. Restarting it resets all data.
*Real systems use persistent databases.*

---

## Improvements Roadmap

### Phase 1 — Stability (Week 1)
- [ ] Move test execution to background thread: `asyncio.run_in_executor()`
- [ ] Add API key authentication middleware
- [ ] Add rate limiting on AI endpoints (`slowapi`)
- [ ] Add structured logging (`python-logging`)

### Phase 2 — Features (Week 2)
- [ ] Add test suite editing (delete/edit individual test cases)
- [ ] Add single test case re-run
- [ ] Add response time assertion (fail if duration > threshold)
- [ ] Add CSV export for test reports

### Phase 3 — Production (Week 3)
- [ ] Switch to PostgreSQL
- [ ] Add Docker + docker-compose (one command startup)
- [ ] Add Pytest tests for the backend itself
- [ ] Add GitHub Actions CI/CD workflow

### Phase 4 — Scale (Week 4)
- [ ] Parallel test execution with thread pool
- [ ] Deploy to cloud (Railway / Render / AWS)
- [ ] Add Slack/email notifications on test failures
- [ ] Add trend charts (pass rate over time)

---

## How to Run the Project

### Requirements
- Python 3.11+
- Node.js 18+
- Git

### Step 1 — Clone and set up Python environment

```bash
git clone https://github.com/YOUR_USERNAME/omnitest-ai.git
cd omnitest-ai

python -m venv venv

# Windows:
venv\Scripts\activate

# Mac/Linux:
source venv/bin/activate

pip install fastapi uvicorn sqlalchemy pydantic python-dotenv requests anthropic
```

### Step 2 — Configure environment

Create a `.env` file in the project root:
```
ANTHROPIC_API_KEY=your_key_here
```

> If you don't have an API key, the system runs in mock mode automatically — no key required for testing.

### Step 3 — Run the backend (Terminal 1)

```bash
cd backend
uvicorn main:app --reload
# Running on http://localhost:8000
```

### Step 4 — Run the demo target API (Terminal 2)

```bash
cd demo_api
uvicorn main:app --reload --port 8001
# Running on http://localhost:8001
```

### Step 5 — Run the frontend (Terminal 3)

```bash
cd frontend
npm install
npm run dev
# Running on http://localhost:3000
```

### Step 6 — Open the app

Go to `http://localhost:3000`

### Step 7 — Run your first test

1. **Feature Description:**
```
E-commerce product API — GET /products returns all products, POST /login with email/password returns token or 401, GET /products/{id} returns product or 404, POST /products requires admin token returns 201, DELETE /products/{id} requires admin token, missing fields return 422
```

2. **Base URL:** `http://localhost:8001`
3. **Name:** `E-Commerce API Full Test`
4. Click **Generate Test Suite**
5. Click **Run Tests**
6. Click **Analyze** on any FAIL result

### API Documentation

Once the backend is running, visit:
- `http://localhost:8000/docs` — Interactive Swagger UI
- `http://localhost:8000/redoc` — ReDoc documentation

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Backend | Python + FastAPI | REST API server |
| ORM | SQLAlchemy | Database abstraction layer |
| Validation | Pydantic | Request/response validation |
| Database | SQLite | Data persistence |
| AI | Anthropic Claude | Test generation + failure analysis |
| HTTP Testing | requests | Sending test requests to target API |
| Frontend | Next.js 14 (App Router) | Web interface |
| Language | TypeScript | Type-safe frontend |
| Styling | Tailwind CSS | UI design system |
| Animation | Framer Motion | Page transitions and UI animations |
| Charts | Recharts | Quality score gauge + stats |
| Icons | Lucide React | UI icons |
| Pattern | Page Object Model | Test runner architecture |

---

## Professional Summary

**OmniTest AI** is a production-grade, AI-powered QA automation studio that automates the full software testing lifecycle. Engineers describe any API feature in plain English — the system uses Claude AI to generate a comprehensive test suite (positive, negative, and edge cases), executes those tests against a real API using a Page Object Model HTTP runner, and provides AI-driven root cause analysis for every failure.

Built with FastAPI, SQLAlchemy, and Next.js 14, the platform features a full relational database schema, async AI integration, two-level test assertion (status code + response body), quality score tracking, and a real-time dashboard with run history across all test suites.

This project demonstrates practical knowledge of REST API testing, QA automation architecture, AI API integration, full-stack development, and software engineering best practices including SOLID principles, dependency injection, and atomic database transactions.

---

## Author

**Sameeh Toma**
QA Automation Engineer · Full-Stack Developer
samehtoma1811@gmail.com

---

*OmniTest AI — Built with FastAPI + Next.js 14 + Claude AI + Page Object Model Architecture*
