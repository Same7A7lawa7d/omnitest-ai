"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Bug, CheckCircle2, Code, Component, Lightbulb, Zap } from "lucide-react";
import type { BugReport } from "@/types";

interface BugAnalyzerProps {
  bugReports: Map<number, BugReport>;
}

const SEVERITY_CONFIG = {
  critical: {
    badge: "severity-critical",
    label: "CRITICAL",
    icon: Zap,
    glow: "shadow-glow-red",
    border: "border-cyber-red/30",
    bg: "bg-cyber-red-dim/20",
  },
  high: {
    badge: "severity-high",
    label: "HIGH",
    icon: AlertTriangle,
    glow: "",
    border: "border-orange-700/30",
    bg: "bg-orange-950/20",
  },
  medium: {
    badge: "severity-medium",
    label: "MEDIUM",
    icon: AlertTriangle,
    glow: "",
    border: "border-yellow-700/30",
    bg: "bg-yellow-950/20",
  },
  low: {
    badge: "severity-low",
    label: "LOW",
    icon: CheckCircle2,
    glow: "",
    border: "border-green-700/30",
    bg: "bg-green-950/20",
  },
} as const;

function BugCard({ report, index }: { report: BugReport; index: number }) {
  const cfg =
    SEVERITY_CONFIG[report.severity as keyof typeof SEVERITY_CONFIG] ??
    SEVERITY_CONFIG.medium;
  const SeverityIcon = cfg.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className={`rounded-xl border p-5 ${cfg.border} ${cfg.bg} ${cfg.glow}`}
    >
      {/* Top bar */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <SeverityIcon className="h-4 w-4 text-inherit" />
          <span className={cfg.badge}>{cfg.label}</span>
        </div>
        <span className="font-mono text-[10px] text-cyber-text-dim">
          result #{report.result_id}
        </span>
      </div>

      {/* Root cause */}
      <div className="mb-4 rounded-lg border border-white/5 bg-black/30 p-3">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-cyber-text-dim">
          Root Cause
        </p>
        <p className="text-sm font-medium text-white">{report.root_cause}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Explanation */}
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-cyber-text-dim">
            <Bug className="h-3 w-3" /> Explanation
          </div>
          <p className="text-xs leading-relaxed text-cyber-text">
            {report.explanation}
          </p>
        </div>

        {/* Recommended fix */}
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-cyber-text-dim">
            <Lightbulb className="h-3 w-3 text-cyber-yellow" /> Recommended Fix
          </div>
          <p className="text-xs leading-relaxed text-cyber-text">
            {report.recommended_fix}
          </p>
        </div>

        {/* Affected components */}
        {report.affected_components.length > 0 && (
          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-cyber-text-dim">
              <Component className="h-3 w-3" /> Affected Components
            </div>
            <div className="flex flex-wrap gap-1.5">
              {report.affected_components.map((c) => (
                <span
                  key={c}
                  className="rounded border border-cyber-border bg-cyber-surface px-2 py-0.5 text-[11px] text-cyber-text-dim"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Code suggestion */}
        {report.code_suggestion && (
          <div className="sm:col-span-2">
            <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-cyber-text-dim">
              <Code className="h-3 w-3 text-cyber-cyan" /> Suggested Fix
            </div>
            <pre className="code-block !text-[11px]">{report.code_suggestion}</pre>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function BugAnalyzer({ bugReports }: BugAnalyzerProps) {
  const reports = Array.from(bugReports.values());

  if (reports.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-card overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-cyber-border px-6 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyber-red/30 bg-cyber-red-dim">
          <Bug className="h-4 w-4 text-cyber-red" />
        </div>
        <div className="flex-1">
          <h2 className="text-sm font-semibold text-white">
            AI Healer — Bug Analysis
          </h2>
          <p className="text-xs text-cyber-text-dim">
            Root-cause diagnosis and fix recommendations for every failure
          </p>
        </div>
        <span className="rounded-full border border-cyber-red/20 bg-cyber-red-dim px-3 py-1 text-xs font-semibold text-cyber-red">
          {reports.length} report{reports.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Reports */}
      <div className="p-6 space-y-4">
        <AnimatePresence>
          {reports.map((report, i) => (
            <BugCard key={report.id} report={report} index={i} />
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
