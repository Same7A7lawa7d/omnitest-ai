"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  Play,
  Search,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { useState } from "react";
import type { BugReport, RunTestsResponse, TestResult } from "@/types";

interface TestRunnerProps {
  suiteId: number | null;
  onRun: () => Promise<void>;
  onAnalyze: (resultId: number) => Promise<void>;
  runResults: RunTestsResponse | null;
  isRunning: boolean;
  bugReports: Map<number, BugReport>;
  analyzingIds: Set<number>;
}

const METHOD_COLORS: Record<string, string> = {
  GET: "method-get",
  POST: "method-post",
  PUT: "method-put",
  DELETE: "method-delete",
  PATCH: "method-patch",
};

function StatusBadge({ status, isRunning }: { status?: string; isRunning?: boolean }) {
  if (isRunning) {
    return (
      <span className="badge-running">
        <motion.span
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="h-1.5 w-1.5 rounded-full bg-cyber-cyan"
        />
        RUNNING
      </span>
    );
  }
  if (status === "PASS")  return <span className="badge-pass"><CheckCircle2 className="h-3 w-3" />PASS</span>;
  if (status === "FAIL")  return <span className="badge-fail"><XCircle className="h-3 w-3" />FAIL</span>;
  if (status === "ERROR") return <span className="badge-error"><AlertTriangle className="h-3 w-3" />ERROR</span>;
  return null;
}

function ResultRow({
  result,
  index,
  onAnalyze,
  bugReport,
  isAnalyzing,
}: {
  result: TestResult;
  index: number;
  onAnalyze: (id: number) => void;
  bugReport?: BugReport;
  isAnalyzing: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      className="border-b border-cyber-border/50 last:border-0"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.02] transition-colors"
      >
        <StatusBadge status={result.status} />
        <span className={METHOD_COLORS[result.method] ?? "method-get"}>
          {result.method}
        </span>
        <span className="flex-1 truncate font-mono text-xs text-cyber-text-dim">
          {result.endpoint}
        </span>
        <span className="hidden max-w-[180px] truncate text-xs text-cyber-text-dim sm:block">
          {result.test_name}
        </span>
        <span className="text-xs text-cyber-text-dim tabular-nums">
          {result.actual_status ?? "—"} / {result.expected_status}
        </span>
        <span className="text-xs text-cyber-text-dim tabular-nums">
          {result.duration_ms != null ? `${result.duration_ms.toFixed(0)}ms` : "—"}
        </span>
        {expanded ? (
          <ChevronUp className="h-3.5 w-3.5 flex-shrink-0 text-cyber-text-dim" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 flex-shrink-0 text-cyber-text-dim" />
        )}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="bg-black/20 px-4 py-3 space-y-3">
              {result.error && (
                <div className="rounded-lg border border-cyber-red/20 bg-cyber-red-dim/50 p-3">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-cyber-red">
                    Error
                  </p>
                  <p className="font-mono text-xs text-cyber-red/80">{result.error}</p>
                </div>
              )}

              {result.response_body && (
                <div>
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-cyber-text-dim">
                    Response Body
                  </p>
                  <pre className="code-block !text-[11px] max-h-32">
                    {(() => {
                      try {
                        return JSON.stringify(JSON.parse(result.response_body ?? ""), null, 2);
                      } catch {
                        return result.response_body;
                      }
                    })()}
                  </pre>
                </div>
              )}

              {(result.status === "FAIL" || result.status === "ERROR") && !bugReport && (
                <button
                  onClick={() => onAnalyze(result.result_id)}
                  disabled={isAnalyzing}
                  className="btn-ghost text-cyber-purple border-cyber-purple/30 hover:border-cyber-purple/60"
                >
                  {isAnalyzing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Search className="h-3.5 w-3.5" />
                  )}
                  {isAnalyzing ? "AI is diagnosing…" : "Analyze with AI"}
                </button>
              )}

              {bugReport && (
                <div className="rounded-lg border border-cyber-purple/20 bg-cyber-purple-dim/30 p-3">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-cyber-purple">
                    AI Diagnosis
                  </p>
                  <p className="text-xs text-cyber-text">
                    <strong>Root Cause:</strong> {bugReport.root_cause}
                  </p>
                  <p className="mt-1 text-xs text-cyber-text-dim">
                    {bugReport.recommended_fix}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function TestRunner({
  suiteId,
  onRun,
  onAnalyze,
  runResults,
  isRunning,
  bugReports,
  analyzingIds,
}: TestRunnerProps) {
  if (!suiteId) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-card overflow-hidden"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center gap-4 border-b border-cyber-border px-6 py-4">
        <div className="flex items-center gap-3 flex-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyber-green/30 bg-cyber-green-dim">
            <Play className="h-4 w-4 text-cyber-green" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Autonomous Runner</h2>
            <p className="text-xs text-cyber-text-dim">
              Execute your test suite against the target API
            </p>
          </div>
        </div>

        {/* Run button */}
        <button
          onClick={onRun}
          disabled={isRunning}
          className="btn-cyber"
          style={{
            background: isRunning
              ? undefined
              : "linear-gradient(135deg, #00ff88 0%, #00cc6a 100%)",
          }}
        >
          {isRunning ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Running…
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              Run Tests
            </>
          )}
        </button>

        {/* Summary badges */}
        {runResults && (
          <div className="flex items-center gap-2">
            <span className="badge-pass">{runResults.passed} PASS</span>
            <span className="badge-fail">{runResults.failed} FAIL</span>
            {runResults.errors > 0 && (
              <span className="badge-error">{runResults.errors} ERR</span>
            )}
            <span className="rounded-full border border-cyber-cyan/20 bg-cyber-cyan-dim px-2.5 py-0.5 text-xs font-semibold text-cyber-cyan">
              {runResults.quality_score}%
            </span>
          </div>
        )}
      </div>

      {/* Results table */}
      {runResults && (
        <>
          <div className="hidden items-center gap-3 border-b border-cyber-border/50 bg-black/10 px-4 py-2 sm:flex">
            {["Status", "Method", "Endpoint", "Name", "Status Code", "Duration", ""].map(
              (h) => (
                <span
                  key={h}
                  className={`text-[10px] font-semibold uppercase tracking-widest text-cyber-text-dim ${
                    h === "Endpoint" || h === "Name" ? "flex-1" : ""
                  }`}
                >
                  {h}
                </span>
              ),
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {runResults.results.map((result, i) => (
              <ResultRow
                key={result.result_id}
                result={result}
                index={i}
                onAnalyze={onAnalyze}
                bugReport={bugReports.get(result.result_id)}
                isAnalyzing={analyzingIds.has(result.result_id)}
              />
            ))}
          </div>

          <div className="border-t border-cyber-border bg-black/10 px-6 py-3 text-xs text-cyber-text-dim">
            Total duration:{" "}
            <span className="font-mono text-cyber-cyan">
              {runResults.duration_ms.toFixed(0)} ms
            </span>
            {" · "}
            Run ID:{" "}
            <span className="font-mono text-cyber-cyan">#{runResults.run_id}</span>
          </div>
        </>
      )}

      {/* Empty state */}
      {!runResults && !isRunning && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Play className="mb-3 h-10 w-10 text-cyber-border" />
          <p className="text-sm font-medium text-cyber-text-dim">
            Ready to run
          </p>
          <p className="text-xs text-cyber-text-dim/60">
            Click &ldquo;Run Tests&rdquo; to execute your suite
          </p>
        </div>
      )}
    </motion.div>
  );
}
