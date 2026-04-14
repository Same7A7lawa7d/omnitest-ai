"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity, CheckCircle2, XCircle, AlertCircle, Clock, ChevronDown, ChevronUp } from "lucide-react";
import Header from "@/components/Header";
import * as api from "@/lib/api";

interface HistoryRun {
  run_id: number;
  suite_id: number;
  suite_name: string;
  feature_description: string;
  base_url: string;
  started_at: string;
  completed_at: string | null;
  total: number;
  passed: number;
  failed: number;
  errors: number;
  quality_score: number;
}

export default function HistoryPage() {
  const [runs, setRuns] = useState<HistoryRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [runDetails, setRunDetails] = useState<Record<number, any>>({});

  useEffect(() => {
    api.getHistory(50).then((data: any) => {
      setRuns(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const toggleExpand = async (runId: number) => {
    if (expanded === runId) {
      setExpanded(null);
      return;
    }
    setExpanded(runId);
    if (!runDetails[runId]) {
      const detail = await api.getRunDetail(runId);
      setRunDetails((prev) => ({ ...prev, [runId]: detail }));
    }
  };

  const scoreColor = (score: number) =>
    score >= 80 ? "text-cyber-green" : score >= 60 ? "text-cyber-yellow" : "text-cyber-red";

  return (
    <div className="min-h-screen bg-cyber-bg bg-grid-pattern bg-grid">
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-8 space-y-6">

        {/* Title */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-white">
            Test Run <span className="bg-gradient-to-r from-cyber-cyan to-cyber-purple bg-clip-text text-transparent">History</span>
          </h1>
          <p className="text-sm text-cyber-text-dim mt-1">All past test executions across every suite</p>
        </motion.div>

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card overflow-hidden"
        >
          {loading ? (
            <div className="flex items-center justify-center py-20 text-cyber-text-dim">
              <Activity className="h-5 w-5 animate-spin mr-2" /> Loading history…
            </div>
          ) : runs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <Clock className="h-10 w-10 text-cyber-border" />
              <p className="text-cyber-text-dim">No runs yet. Go to Dashboard and run a test suite.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-cyber-border bg-black/20">
                    {["Suite", "Quality", "Passed", "Failed", "Errors", "Total", "Date", ""].map((h) => (
                      <th key={h} className="px-4 py-3 text-left font-semibold uppercase tracking-widest text-cyber-text-dim">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {runs.map((run, i) => (
                    <>
                      <motion.tr
                        key={run.run_id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.03 }}
                        onClick={() => toggleExpand(run.run_id)}
                        className="border-b border-cyber-border/30 hover:bg-white/[0.02] transition-colors cursor-pointer"
                      >
                        <td className="px-4 py-3 font-medium text-cyber-text max-w-[180px] truncate">{run.suite_name}</td>
                        <td className="px-4 py-3">
                          <span className={`font-bold text-sm ${scoreColor(run.quality_score)}`}>
                            {run.quality_score.toFixed(0)}%
                          </span>
                        </td>
                        <td className="px-4 py-3 text-cyber-green font-semibold">{run.passed}</td>
                        <td className="px-4 py-3 text-cyber-red font-semibold">{run.failed}</td>
                        <td className="px-4 py-3 text-cyber-yellow font-semibold">{run.errors}</td>
                        <td className="px-4 py-3 text-cyber-text-dim">{run.total}</td>
                        <td className="px-4 py-3 font-mono text-cyber-text-dim whitespace-nowrap">
                          {new Date(run.started_at).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-cyber-text-dim">
                          {expanded === run.run_id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </td>
                      </motion.tr>

                      {expanded === run.run_id && runDetails[run.run_id] && (
                        <tr key={`detail-${run.run_id}`}>
                          <td colSpan={8} className="bg-black/20 px-6 py-4">
                            <div className="space-y-2">
                              <p className="text-xs text-cyber-text-dim mb-3">
                                <span className="text-cyber-cyan font-semibold">Base URL:</span> {run.base_url} &nbsp;·&nbsp;
                                <span className="text-cyber-cyan font-semibold">Feature:</span> {run.feature_description}
                              </p>
                              {runDetails[run.run_id].results?.map((r: any) => (
                                <div key={r.result_id} className="flex items-center gap-3 py-1.5 border-b border-cyber-border/20">
                                  {r.status === "PASS" ? (
                                    <CheckCircle2 className="h-4 w-4 text-cyber-green flex-shrink-0" />
                                  ) : r.status === "FAIL" ? (
                                    <XCircle className="h-4 w-4 text-cyber-red flex-shrink-0" />
                                  ) : (
                                    <AlertCircle className="h-4 w-4 text-cyber-yellow flex-shrink-0" />
                                  )}
                                  <span className="font-mono text-[10px] text-cyber-cyan w-14 flex-shrink-0">{r.method}</span>
                                  <span className="font-mono text-[10px] text-cyber-text-dim w-32 flex-shrink-0">{r.endpoint}</span>
                                  <span className="text-xs text-cyber-text flex-1">{r.test_name}</span>
                                  <span className="text-[10px] text-cyber-text-dim">{r.duration_ms ? `${r.duration_ms}ms` : "—"}</span>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
