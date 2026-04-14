"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, X } from "lucide-react";

import Header from "@/components/Header";
import StatsCards from "@/components/StatsCards";
import QualityScore from "@/components/QualityScore";
import TestGenerator from "@/components/TestGenerator";
import TestRunner from "@/components/TestRunner";
import BugAnalyzer from "@/components/BugAnalyzer";

import * as api from "@/lib/api";
import type {
  BugReport,
  DashboardStats,
  GenerateTestsResponse,
  RunTestsResponse,
} from "@/types";

export default function HomePage() {
  // ── Connection ────────────────────────────────────────────────────────────
  const [isConnected, setIsConnected] = useState(false);

  // ── Stats ─────────────────────────────────────────────────────────────────
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // ── Test generation ───────────────────────────────────────────────────────
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedSuite, setGeneratedSuite] = useState<GenerateTestsResponse | null>(null);
  const [suiteId, setSuiteId] = useState<number | null>(null);

  // ── Test execution ────────────────────────────────────────────────────────
  const [isRunning, setIsRunning] = useState(false);
  const [runResults, setRunResults] = useState<RunTestsResponse | null>(null);

  // ── Bug analysis ──────────────────────────────────────────────────────────
  const [bugReports, setBugReports] = useState<Map<number, BugReport>>(new Map());
  const [analyzingIds, setAnalyzingIds] = useState<Set<number>>(new Set());

  // ── Error ─────────────────────────────────────────────────────────────────
  const [error, setError] = useState<string | null>(null);

  // ── Derived quality score ─────────────────────────────────────────────────
  const currentScore = runResults?.quality_score ?? null;

  // ── Load stats ────────────────────────────────────────────────────────────
  const refreshStats = useCallback(async () => {
    try {
      const data = await api.getStats();
      setStats(data);
      setIsConnected(true);
    } catch {
      setIsConnected(false);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStats();
    const interval = setInterval(refreshStats, 30_000);
    return () => clearInterval(interval);
  }, [refreshStats]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleGenerate = useCallback(
    async (featureDesc: string, baseUrl: string, suiteName: string) => {
      setIsGenerating(true);
      setError(null);
      setGeneratedSuite(null);
      setSuiteId(null);
      setRunResults(null);
      setBugReports(new Map());
      try {
        const result = await api.generateTests({
          feature_description: featureDesc,
          base_url: baseUrl,
          suite_name: suiteName,
        });
        setGeneratedSuite(result);
        setSuiteId(result.suite_id);
        await refreshStats();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to generate tests");
      } finally {
        setIsGenerating(false);
      }
    },
    [refreshStats],
  );

  const handleRun = useCallback(async () => {
    if (!suiteId) return;
    setIsRunning(true);
    setError(null);
    setRunResults(null);
    setBugReports(new Map());
    try {
      const results = await api.runTests(suiteId);
      setRunResults(results);
      await refreshStats();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to run tests");
    } finally {
      setIsRunning(false);
    }
  }, [suiteId, refreshStats]);

  const handleAnalyze = useCallback(async (resultId: number) => {
    setAnalyzingIds((prev) => new Set([...prev, resultId]));
    setError(null);
    try {
      const report = await api.analyzeFailure(resultId);
      setBugReports((prev) => new Map([...prev, [resultId, report]]));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to analyze failure");
    } finally {
      setAnalyzingIds((prev) => {
        const next = new Set(prev);
        next.delete(resultId);
        return next;
      });
    }
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-cyber-bg bg-grid-pattern bg-grid">
      <Header isConnected={isConnected} />

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
        {/* Hero tagline */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            AI-Powered{" "}
            <span
              className="bg-gradient-to-r from-cyber-cyan to-cyber-purple bg-clip-text text-transparent"
            >
              QA Automation
            </span>{" "}
            Studio
          </h1>
          <p className="mt-2 text-sm text-cyber-text-dim">
            Describe a feature → generate tests → run them → heal failures. All in one place.
          </p>
        </motion.div>

        {/* Error toast */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex items-start gap-3 rounded-xl border border-cyber-red/30 bg-cyber-red-dim/40 px-4 py-3"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-cyber-red" />
              <span className="flex-1 text-sm text-cyber-red">{error}</span>
              <button onClick={() => setError(null)}>
                <X className="h-4 w-4 text-cyber-red/60 hover:text-cyber-red" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats row */}
        <StatsCards stats={stats} isLoading={statsLoading} />

        {/* Generator + Quality score */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <TestGenerator
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
              result={generatedSuite}
            />
          </div>
          <div>
            <QualityScore stats={stats} currentScore={currentScore} />
          </div>
        </div>

        {/* Runner */}
        <TestRunner
          suiteId={suiteId}
          onRun={handleRun}
          onAnalyze={handleAnalyze}
          runResults={runResults}
          isRunning={isRunning}
          bugReports={bugReports}
          analyzingIds={analyzingIds}
        />

        {/* Bug Healer */}
        <BugAnalyzer bugReports={bugReports} />

        {/* History table */}
        {stats && stats.recent_runs.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="glass-card overflow-hidden"
          >
            <div className="border-b border-cyber-border px-6 py-4">
              <h2 className="text-sm font-semibold text-white">Recent Runs</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-cyber-border/50 bg-black/10">
                    {["Suite", "Quality", "Passed", "Failed", "Total", "Date"].map(
                      (h) => (
                        <th
                          key={h}
                          className="px-4 py-2.5 text-left font-semibold uppercase tracking-widest text-cyber-text-dim"
                        >
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {stats.recent_runs.map((run, i) => (
                    <motion.tr
                      key={run.run_id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="border-b border-cyber-border/30 hover:bg-white/[0.015] transition-colors"
                    >
                      <td className="max-w-[200px] truncate px-4 py-3 font-medium text-cyber-text">
                        {run.suite_name}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="font-bold"
                          style={{
                            color:
                              run.quality_score >= 80
                                ? "#00ff88"
                                : run.quality_score >= 60
                                  ? "#ffb800"
                                  : "#ff3b3b",
                          }}
                        >
                          {run.quality_score.toFixed(0)}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-cyber-green">{run.passed}</td>
                      <td className="px-4 py-3 text-cyber-red">{run.failed}</td>
                      <td className="px-4 py-3 text-cyber-text-dim">{run.total}</td>
                      <td className="px-4 py-3 font-mono text-cyber-text-dim">
                        {new Date(run.started_at).toLocaleString()}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Footer */}
        <div className="pb-8 text-center text-xs text-cyber-text-dim/40">
          OmniTest AI · Built with FastAPI + Next.js 14 + GPT-4o · Page Object Model Architecture
        </div>
      </main>
    </div>
  );
}
