"""
OmniTest AI — FastAPI Backend Entry Point
Run with: uvicorn main:app --reload --port 8000
"""
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv

# Load .env from project root BEFORE any module that reads env vars
load_dotenv(dotenv_path=Path(__file__).parent.parent / ".env")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import Base, engine
from routers import analyzer, generate, history, runner


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="OmniTest AI",
    description="Production-grade AI-powered QA automation platform",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(generate.router, prefix="/api", tags=["Test Generation"])
app.include_router(runner.router,   prefix="/api", tags=["Test Execution"])
app.include_router(analyzer.router, prefix="/api", tags=["Bug Analysis"])
app.include_router(history.router,  prefix="/api", tags=["History & Stats"])


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "ok", "service": "OmniTest AI Backend", "version": "1.0.0"}
