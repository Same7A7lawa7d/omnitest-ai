"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FlaskConical, Play, ChevronDown, ChevronUp, Globe, Calendar, Hash } from "lucide-react";
import Header from "@/components/Header";
import * as api from "@/lib/api";

interface Suite {
  suite_id: number;
  suite_name: string;
  feature_description: string;
  base_url: string;
  created_at: string;
  test_cases: any[];
  total_count: number;
  breakdown: { positive: number; negative: number; edge: number };
}

export default function SuitesPage() {
  const [suites, setSuites] = useState<Suite[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [running, setRunning] = useState<number | null>(null);
  const [runResults, setRunResults] = useState<Record<number, any>>({});

  useEffect(() => {
    api.getAllSuites().then((data: any) => {
      setSuites(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleRun = async (suiteId: number) => {
    setRunning(suiteId);
    try {
      const result = await api.runTests(suiteId);
      setRunResults((prev) => ({ ...prev, [suiteId]: result }));
    } finally {
      setRunning(null);
    }
  };

  const badgeColor = (type: string) =>
    type === "positive" ? "bg-cyber-green-dim text-cyber-green border-cyber-green/20"
    : type === "negative" ? "bg-cyber-red-dim text-cyber-red border-cyber-red/20"
    : "bg-cyber-yellow-dim text-cyber-yellow border-cyber-yellow/20";

  const statusColor = (s: string) =>
    s === "PASS" ? "text-cyber-green" : s === "FAIL" ? "text-cyber-red" : "text-cyber-yellow";

  return (
    <div className="min-h-screen bg-cyber-bg bg-grid-pattern bg-grid">
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-8 space-y-6">

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-white">
            Test <span className="bg-gradient-to-r from-cyber-cyan to-cyber-purple bg-clip-text text-transparent">Suites</span>
          </h1>
          <p className="text-sm text-cyber-text-dim mt-1">All generated test suites — view, expand, and re-run</p>
        </motion.div>

        {loading ? (
          <div className="glass-card flex items-center justify-center py-20 text-cyber-text-dim">
            <FlaskConical className="h-5 w-5 animate-spin mr-2" /> Loading suites…
          </div>
        ) : suites.length === 0 ? (
          <div className="glass-card flex flex-col items-center justify-center py-20 gap-3">
            <FlaskConical className="h-10 w-10 text-cyber-border" />
            <p className="text-cyber-text-dim">No suites yet. Go to Dashboard and generate your first test suite.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {suites.map((suite, i) => (
              <motion.div
                key={suite.suite_id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card overflow-hidden"
              >
                {/* Suite Header */}
                <div
                  className="flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
                  onClick={() => setExpanded(expanded === suite.suite_id ? null : suite.suite_id)}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyber-cyan/20 bg-cyber-cyan-dim">
                      <FlaskConical className="h-5 w-5 text-cyber-cyan" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-white">{suite.suite_name}</h2>
                      <p className="text-xs text-cyber-text-dim mt-0.5 max-w-md truncate">{suite.feature_description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Breakdown badges */}
                    <div className="hidden md:flex items-center gap-2">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${badgeColor("positive")}`}>
                        {suite.breakdown?.positive ?? 0} positive
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${badgeColor("negative")}`}>
                        {suite.breakdown?.negative ?? 0} negative
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${badgeColor("edge")}`}>
                        {suite.breakdown?.edge ?? 0} edge
                      </span>
                    </div>

                    {/* Run button */}
                    <button
                      onClick={(e) => { e.stopPropagation(); handleRun(suite.suite_id); }}
                      disabled={running === suite.suite_id}
                      className="flex items-center gap-1.5 rounded-lg border border-cyber-cyan/30 bg-cyber-cyan/10 px-3 py-1.5 text-xs font-semibold text-cyber-cyan hover:bg-cyber-cyan/20 transition-colors disabled:opacity-50"
                    >
                      <Play className="h-3 w-3" />
                      {running === suite.suite_id ? "Running…" : "Run"}
                    </button>

                    {expanded === suite.suite_id ? (
                      <ChevronUp className="h-4 w-4 text-cyber-text-dim" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-cyber-text-dim" />
                    )}
                  </div>
                </div>

                {/* Suite meta */}
                <div className="flex items-center gap-6 px-6 py-2 border-t border-cyber-border/30 bg-black/10">
                  <span className="flex items-center gap-1.5 text-[11px] text-cyber-text-dim">
                    <Globe className="h-3 w-3" /> {suite.base_url}
                  </span>
                  <span className="flex items-center gap-1.5 text-[11px] text-cyber-text-dim">
                    <Hash className="h-3 w-3" /> {suite.total_count} tests
                  </span>
                </div>

                {/* Run results */}
                {runResults[suite.suite_id] && (
                  <div className="px-6 py-3 border-t border-cyber-border/30 bg-cyber-green-dim/10">
                    <div className="flex items-center gap-4 text-xs font-semibold">
                      <span className="text-cyber-green">✓ {runResults[suite.suite_id].passed} passed</span>
                      <span className="text-cyber-red">✗ {runResults[suite.suite_id].failed} failed</span>
                      <span className="text-cyber-yellow">⚠ {runResults[suite.suite_id].errors} errors</span>
                      <span className="text-cyber-cyan">Quality: {runResults[suite.suite_id].quality_score}%</span>
                    </div>
                  </div>
                )}

                {/* Expanded test cases */}
                {expanded === suite.suite_id && (
                  <div className="border-t border-cyber-border/30">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-cyber-border/30 bg-black/20">
                          {["Method", "Endpoint", "Test Name", "Type", "Expected Status"].map((h) => (
                            <th key={h} className="px-4 py-2.5 text-left font-semibold uppercase tracking-wider text-cyber-text-dim text-[10px]">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {suite.test_cases?.map((tc: any, j: number) => (
                          <tr key={j} className="border-b border-cyber-border/20 hover:bg-white/[0.01] transition-colors">
                            <td className="px-4 py-2.5">
                              <span className={`font-mono font-bold text-[10px] px-1.5 py-0.5 rounded ${
                                tc.method === "GET" ? "text-cyber-cyan bg-cyber-cyan-dim"
                                : tc.method === "POST" ? "text-cyber-green bg-cyber-green-dim"
                                : tc.method === "DELETE" ? "text-cyber-red bg-cyber-red-dim"
                                : "text-cyber-yellow bg-cyber-yellow-dim"
                              }`}>{tc.method}</span>
                            </td>
                            <td className="px-4 py-2.5 font-mono text-cyber-text-dim">{tc.endpoint}</td>
                            <td className="px-4 py-2.5 text-cyber-text">{tc.name}</td>
                            <td className="px-4 py-2.5">
                              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${badgeColor(tc.test_type)}`}>
                                {tc.test_type}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 font-mono text-cyber-text-dim">{tc.expected_status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
