"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  ChevronDown,
  ChevronUp,
  Globe,
  Loader2,
  Sparkles,
  Tag,
} from "lucide-react";
import type { GenerateTestsResponse, TestCase } from "@/types";

interface TestGeneratorProps {
  onGenerate: (
    featureDesc: string,
    baseUrl: string,
    suiteName: string,
  ) => Promise<void>;
  isGenerating: boolean;
  result: GenerateTestsResponse | null;
}

const METHOD_COLORS: Record<string, string> = {
  GET: "method-get",
  POST: "method-post",
  PUT: "method-put",
  DELETE: "method-delete",
  PATCH: "method-patch",
};

const TYPE_COLORS: Record<string, string> = {
  positive: "type-positive",
  negative: "type-negative",
  edge: "type-edge",
};

function TestCaseRow({ tc, index }: { tc: TestCase; index: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03 }}
      className="border-b border-cyber-border/50 last:border-0"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.02] transition-colors"
      >
        <span className={METHOD_COLORS[tc.method] ?? "method-get"}>
          {tc.method}
        </span>
        <span className="flex-1 truncate font-mono text-xs text-cyber-text-dim">
          {tc.endpoint}
        </span>
        <span className="hidden truncate max-w-[200px] text-xs text-cyber-text-dim sm:block">
          {tc.name}
        </span>
        <span className={TYPE_COLORS[tc.test_type] ?? "type-positive"}>
          {tc.test_type}
        </span>
        <span className="text-xs text-cyber-text-dim">
          {tc.expected_status}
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
            <div className="grid grid-cols-1 gap-3 bg-black/20 px-4 py-3 sm:grid-cols-2">
              <div>
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-cyber-text-dim">
                  Description
                </p>
                <p className="text-xs text-cyber-text">{tc.description}</p>
              </div>
              {tc.input && (
                <div>
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-cyber-text-dim">
                    Request Body
                  </p>
                  <pre className="code-block !p-2 text-[11px]">
                    {JSON.stringify(tc.input, null, 2)}
                  </pre>
                </div>
              )}
              {tc.expected_response && (
                <div>
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-cyber-text-dim">
                    Expected Response
                  </p>
                  <pre className="code-block !p-2 text-[11px]">
                    {JSON.stringify(tc.expected_response, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function TestGenerator({
  onGenerate,
  isGenerating,
  result,
}: TestGeneratorProps) {
  const [feature, setFeature] = useState("");
  const [baseUrl, setBaseUrl] = useState("http://localhost:8000");
  const [suiteName, setSuiteName] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feature.trim() || !baseUrl.trim()) return;
    await onGenerate(feature, baseUrl, suiteName || "Generated Suite");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="glass-card overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-cyber-border px-6 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyber-purple/30 bg-cyber-purple-dim">
          <Brain className="h-4 w-4 text-cyber-purple" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-white">AI Test Architect</h2>
          <p className="text-xs text-cyber-text-dim">
            Describe a feature → get a complete test suite
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-cyber-text-dim">
            Feature Description *
          </label>
          <textarea
            value={feature}
            onChange={(e) => setFeature(e.target.value)}
            placeholder="e.g. User authentication API — login, logout, token refresh, password reset, rate limiting..."
            rows={4}
            className="cyber-textarea"
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-cyber-text-dim">
              <Globe className="mb-0.5 mr-1 inline h-3 w-3" /> Base URL *
            </label>
            <input
              type="text"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="http://localhost:8000"
              className="cyber-input"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-cyber-text-dim">
              <Tag className="mb-0.5 mr-1 inline h-3 w-3" /> Suite Name
            </label>
            <input
              type="text"
              value={suiteName}
              onChange={(e) => setSuiteName(e.target.value)}
              placeholder="Generated Suite"
              className="cyber-input"
            />
          </div>
        </div>

        <button type="submit" disabled={isGenerating} className="btn-cyber w-full justify-center">
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              AI is generating your test suite…
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate Test Suite
            </>
          )}
        </button>
      </form>

      {/* Results */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            {/* Breakdown banner */}
            <div className="flex items-center gap-4 border-t border-cyber-border bg-black/20 px-6 py-3">
              <span className="text-xs font-semibold text-cyber-text-dim">
                Generated {result.total_count} tests:
              </span>
              <div className="flex gap-3">
                <span className="type-positive">{result.breakdown.positive} positive</span>
                <span className="type-negative">{result.breakdown.negative} negative</span>
                <span className="type-edge">{result.breakdown.edge} edge</span>
              </div>
            </div>

            {/* Table header */}
            <div className="hidden items-center gap-3 border-b border-cyber-border/50 bg-black/10 px-4 py-2 sm:flex">
              {["Method", "Endpoint", "Name", "Type", "Exp. Status", ""].map(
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

            {/* Test case rows */}
            <div className="max-h-80 overflow-y-auto">
              {result.test_cases.map((tc, i) => (
                <TestCaseRow key={i} tc={tc} index={i} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
