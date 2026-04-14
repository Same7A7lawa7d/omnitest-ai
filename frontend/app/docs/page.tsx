"use client";

import { motion } from "framer-motion";
import { Zap, FlaskConical, Play, Bug, BarChart3, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import Header from "@/components/Header";

const SECTIONS = [
  {
    icon: Zap,
    color: "text-cyber-cyan",
    bg: "bg-cyber-cyan-dim border-cyber-cyan/20",
    title: "1 — Generate Test Suite",
    summary: "Describe any API feature in plain English and let AI build your test suite.",
    content: [
      {
        label: "Feature Description",
        text: 'Write a plain English description of the API you want to test. Example: "User login API — POST /login with email and password, returns JWT token. Wrong credentials return 401. Missing fields return 422."',
      },
      {
        label: "Base URL",
        text: "The root URL of the API you are testing. Example: http://localhost:8000 or https://api.yourapp.com",
      },
      {
        label: "Suite Name",
        text: "Give your test suite a descriptive name like 'Login API Tests' or 'User Auth Suite'.",
      },
      {
        label: "What happens",
        text: "The AI generates 13+ test cases covering positive paths (happy path), negative paths (wrong input, 401, 404), and edge cases (empty strings, SQL injection, huge payloads). All cases are saved to the database.",
      },
    ],
  },
  {
    icon: Play,
    color: "text-cyber-green",
    bg: "bg-cyber-green-dim border-cyber-green/20",
    title: "2 — Run Tests",
    summary: "Execute your generated test suite against a real API endpoint.",
    content: [
      {
        label: "How it works",
        text: "After generating a suite, click 'Run Tests'. The system sends real HTTP requests to your Base URL for each test case using the Page Object Model (POM) pattern.",
      },
      {
        label: "PASS",
        text: "The actual HTTP status code matches the expected status AND (if defined) the response body fields match.",
      },
      {
        label: "FAIL",
        text: "The status code or response body did not match expectations. The API behaved differently than specified.",
      },
      {
        label: "ERROR",
        text: "Could not reach the server — connection refused, timeout, or DNS failure. Make sure your Base URL is correct and the server is running.",
      },
    ],
  },
  {
    icon: Bug,
    color: "text-cyber-red",
    bg: "bg-cyber-red-dim border-cyber-red/20",
    title: "3 — Analyze Failures",
    summary: "Click Analyze on any FAIL or ERROR to get an AI-powered root cause report.",
    content: [
      {
        label: "Root Cause",
        text: "AI identifies the most likely reason the test failed — missing validation, wrong status code, auth issue, etc.",
      },
      {
        label: "Severity",
        text: "Critical / High / Medium / Low — how serious the failure is in a production context.",
      },
      {
        label: "Recommended Fix",
        text: "Step-by-step fix recommendation written by AI based on the failure context.",
      },
      {
        label: "Code Suggestion",
        text: "A concrete code snippet showing how the fix could be implemented in the backend.",
      },
    ],
  },
  {
    icon: FlaskConical,
    color: "text-cyber-purple",
    bg: "bg-cyber-purple-dim border-cyber-purple/20",
    title: "4 — Suites Page",
    summary: "View, manage and re-run all your saved test suites from one place.",
    content: [
      {
        label: "Expand a Suite",
        text: "Click any suite row to expand and see all its test cases — method, endpoint, type, and expected status.",
      },
      {
        label: "Re-run",
        text: "Hit Run on any suite directly from the Suites page without going back to the Dashboard.",
      },
    ],
  },
  {
    icon: BarChart3,
    color: "text-cyber-yellow",
    bg: "bg-cyber-yellow-dim border-cyber-yellow/20",
    title: "5 — History Page",
    summary: "Full audit trail of every test run ever executed.",
    content: [
      {
        label: "Run history",
        text: "Every time you click Run Tests, a run record is created with pass/fail/error counts, quality score, and timestamps.",
      },
      {
        label: "Expand a run",
        text: "Click any row to expand and see the individual result of every test case in that run.",
      },
      {
        label: "Quality Score",
        text: "Quality Score = (passed / total) × 100. Green ≥ 80%, Yellow ≥ 60%, Red < 60%.",
      },
    ],
  },
];

export default function DocsPage() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-cyber-bg bg-grid-pattern bg-grid">
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-8 space-y-6">

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-white">
            <span className="bg-gradient-to-r from-cyber-cyan to-cyber-purple bg-clip-text text-transparent">Documentation</span>
          </h1>
          <p className="text-sm text-cyber-text-dim mt-1">How to use OmniTest AI — step by step</p>
        </motion.div>

        {/* Architecture note */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card px-6 py-4 border-cyber-cyan/20"
        >
          <p className="text-sm text-cyber-text leading-relaxed">
            <span className="text-cyber-cyan font-semibold">OmniTest AI</span> is a full-stack QA automation platform built with{" "}
            <span className="text-cyber-purple font-semibold">FastAPI + SQLAlchemy</span> on the backend and{" "}
            <span className="text-cyber-purple font-semibold">Next.js 14 + TypeScript</span> on the frontend.
            It uses the <span className="text-cyber-cyan font-semibold">Page Object Model (POM)</span> pattern for test execution
            and <span className="text-cyber-cyan font-semibold">Claude AI</span> for test generation and failure analysis.
          </p>
        </motion.div>

        {/* Accordion sections */}
        <div className="space-y-3">
          {SECTIONS.map((sec, i) => {
            const Icon = sec.icon;
            const isOpen = open === i;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.06 }}
                className="glass-card overflow-hidden"
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-4 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-lg border ${sec.bg}`}>
                      <Icon className={`h-4.5 w-4.5 ${sec.color}`} />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-bold text-white">{sec.title}</p>
                      <p className="text-xs text-cyber-text-dim mt-0.5">{sec.summary}</p>
                    </div>
                  </div>
                  {isOpen
                    ? <ChevronUp className="h-4 w-4 text-cyber-text-dim flex-shrink-0" />
                    : <ChevronDown className="h-4 w-4 text-cyber-text-dim flex-shrink-0" />}
                </button>

                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="border-t border-cyber-border/30 px-6 py-4 space-y-4 bg-black/10"
                  >
                    {sec.content.map((item, j) => (
                      <div key={j}>
                        <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${sec.color}`}>{item.label}</p>
                        <p className="text-sm text-cyber-text-dim leading-relaxed">{item.text}</p>
                      </div>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Stack */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card px-6 py-5"
        >
          <p className="text-xs font-bold uppercase tracking-widest text-cyber-text-dim mb-3">Tech Stack</p>
          <div className="flex flex-wrap gap-2">
            {["Python", "FastAPI", "SQLAlchemy", "SQLite", "Pydantic", "Claude AI", "Next.js 14", "TypeScript", "Tailwind CSS", "Framer Motion", "Recharts", "Page Object Model"].map((t) => (
              <span key={t} className="text-[11px] font-semibold px-2.5 py-1 rounded border border-cyber-border bg-cyber-surface text-cyber-text-dim">
                {t}
              </span>
            ))}
          </div>
        </motion.div>

        <div className="pb-8 text-center text-xs text-cyber-text-dim/40">
          OmniTest AI · Built with FastAPI + Next.js 14 + Claude AI · Page Object Model Architecture
        </div>
      </main>
    </div>
  );
}
