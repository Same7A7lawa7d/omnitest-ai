"use client";

import { motion } from "framer-motion";
import { Activity, AlertTriangle, CheckCircle2, FlaskConical, Target } from "lucide-react";
import type { DashboardStats } from "@/types";

interface StatsCardsProps {
  stats: DashboardStats | null;
  isLoading: boolean;
}

const CARDS = [
  {
    key: "total_suites",
    label: "Test Suites",
    icon: FlaskConical,
    color: "cyan",
    format: (n: number) => n.toString(),
  },
  {
    key: "total_tests_executed",
    label: "Tests Executed",
    icon: Activity,
    color: "purple",
    format: (n: number) => n.toLocaleString(),
  },
  {
    key: "overall_pass_rate",
    label: "Pass Rate",
    icon: CheckCircle2,
    color: "green",
    format: (n: number) => `${n.toFixed(1)}%`,
  },
  {
    key: "overall_quality_score",
    label: "Quality Score",
    icon: Target,
    color: "yellow",
    format: (n: number) => `${n.toFixed(1)}`,
  },
] as const;

const colorMap = {
  cyan: {
    icon: "text-cyber-cyan",
    bg: "bg-cyber-cyan-dim",
    border: "border-cyber-cyan/20",
    glow: "shadow-glow-cyan",
  },
  green: {
    icon: "text-cyber-green",
    bg: "bg-cyber-green-dim",
    border: "border-cyber-green/20",
    glow: "shadow-glow-green",
  },
  purple: {
    icon: "text-cyber-purple",
    bg: "bg-cyber-purple-dim",
    border: "border-cyber-purple/20",
    glow: "shadow-glow-purple",
  },
  yellow: {
    icon: "text-cyber-yellow",
    bg: "bg-cyber-yellow-dim",
    border: "border-cyber-yellow/20",
    glow: "",
  },
};

function StatCard({
  card,
  value,
  index,
  isLoading,
}: {
  card: (typeof CARDS)[number];
  value: number;
  index: number;
  isLoading: boolean;
}) {
  const c = colorMap[card.color];
  const Icon = card.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className={`glass-card p-5 ${c.border}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="mb-1 text-xs font-medium uppercase tracking-widest text-cyber-text-dim">
            {card.label}
          </p>
          <p className={`text-3xl font-bold tracking-tight ${c.icon}`}>
            {isLoading ? (
              <span className="inline-block h-8 w-20 animate-pulse rounded bg-cyber-border" />
            ) : (
              card.format(value)
            )}
          </p>
        </div>
        <div className={`rounded-lg border p-2.5 ${c.bg} ${c.border}`}>
          <Icon className={`h-5 w-5 ${c.icon}`} />
        </div>
      </div>
    </motion.div>
  );
}

export default function StatsCards({ stats, isLoading }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {CARDS.map((card, i) => (
        <StatCard
          key={card.key}
          card={card}
          value={stats?.[card.key] ?? 0}
          index={i}
          isLoading={isLoading}
        />
      ))}
    </div>
  );
}
