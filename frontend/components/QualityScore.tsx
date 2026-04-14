"use client";

import { motion } from "framer-motion";
import {
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
  ResponsiveContainer,
} from "recharts";
import type { DashboardStats } from "@/types";

interface QualityScoreProps {
  stats: DashboardStats | null;
  currentScore?: number | null;
}

function scoreColor(score: number): string {
  if (score >= 80) return "#00ff88";
  if (score >= 60) return "#ffb800";
  if (score >= 40) return "#ff8c00";
  return "#ff3b3b";
}

function scoreLabel(score: number): string {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Good";
  if (score >= 60) return "Fair";
  if (score >= 40) return "Poor";
  return "Critical";
}

export default function QualityScore({ stats, currentScore }: QualityScoreProps) {
  const score = currentScore ?? stats?.overall_quality_score ?? 0;
  const color = scoreColor(score);

  const data = [{ value: score, fill: color }];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="glass-card-glow p-6 h-full flex flex-col"
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-cyber-text-dim">
          Quality Score
        </h3>
        <motion.span
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-xs text-cyber-cyan"
        >
          ● LIVE
        </motion.span>
      </div>

      {/* Gauge */}
      <div className="relative flex-1 flex flex-col items-center justify-center">
        <div className="relative w-full" style={{ aspectRatio: "1" }}>
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%"
              cy="58%"
              innerRadius="65%"
              outerRadius="85%"
              data={data}
              startAngle={180}
              endAngle={0}
              barSize={14}
            >
              <PolarAngleAxis
                type="number"
                domain={[0, 100]}
                angleAxisId={0}
                tick={false}
              />
              {/* Background arc */}
              <RadialBar
                dataKey="value"
                cornerRadius={7}
                background={{ fill: "#1a2540" }}
                data={[{ value: 100, fill: "#1a2540" }]}
              />
              <RadialBar
                dataKey="value"
                cornerRadius={7}
                data={data}
                style={{ filter: `drop-shadow(0 0 8px ${color}80)` }}
              />
            </RadialBarChart>
          </ResponsiveContainer>

          {/* Centre text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pb-6">
            <motion.span
              key={score}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-4xl font-bold tracking-tight"
              style={{ color }}
            >
              {score.toFixed(0)}
            </motion.span>
            <span className="text-xs font-medium text-cyber-text-dim">/ 100</span>
          </div>
        </div>

        <div className="mt-2 text-center">
          <span
            className="text-sm font-semibold"
            style={{ color }}
          >
            {scoreLabel(score)}
          </span>
        </div>

        {/* Legend */}
        {stats && (
          <div className="mt-4 grid grid-cols-3 w-full gap-2 text-center">
            {[
              { label: "Runs", value: stats.total_runs },
              { label: "Suites", value: stats.total_suites },
              { label: "Pass%", value: `${stats.overall_pass_rate.toFixed(0)}%` },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-lg border border-cyber-border bg-cyber-bg/60 p-2">
                <div className="text-sm font-bold text-cyber-text">{value}</div>
                <div className="text-[10px] font-medium uppercase tracking-wider text-cyber-text-dim">
                  {label}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
