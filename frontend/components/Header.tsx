"use client";

import { motion } from "framer-motion";
import { Cpu, Github, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface HeaderProps {
  isConnected?: boolean;
}

const NAV = [
  { label: "Dashboard", href: "/" },
  { label: "Suites", href: "/suites" },
  { label: "History", href: "/history" },
  { label: "Docs", href: "/docs" },
];

export default function Header({ isConnected = false }: HeaderProps) {
  const pathname = usePathname();

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 border-b border-cyber-border bg-cyber-surface/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-cyber-cyan/30 bg-cyber-cyan-dim">
            <Zap className="h-5 w-5 text-cyber-cyan" />
            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-cyber-cyan shadow-glow-cyan" />
          </div>
          <div>
            <span className="block text-lg font-bold tracking-tight text-white">
              Omni<span className="text-cyber-cyan">Test</span>{" "}
              <span className="text-xs font-semibold text-cyber-purple">AI</span>
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-widest text-cyber-text-dim">
              Autonomous QA Studio
            </span>
          </div>
        </Link>

        {/* Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-cyber-cyan/10 text-cyber-cyan border border-cyber-cyan/20"
                    : "text-cyber-text-dim hover:text-cyber-cyan hover:bg-white/5"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Status */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 rounded-full border border-cyber-border bg-cyber-bg px-3 py-1.5">
            <motion.span
              animate={
                isConnected
                  ? { opacity: [1, 0.4, 1], scale: [1, 1.3, 1] }
                  : { opacity: 0.3 }
              }
              transition={{ duration: 1.5, repeat: Infinity }}
              className={`h-2 w-2 rounded-full ${
                isConnected ? "bg-cyber-green shadow-glow-green" : "bg-cyber-muted"
              }`}
            />
            <span className="text-xs font-medium text-cyber-text-dim">
              {isConnected ? "API Connected" : "Connecting…"}
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-cyber-border bg-cyber-bg px-3 py-1.5">
            <Cpu className="h-3.5 w-3.5 text-cyber-purple" />
            <span className="text-xs font-medium text-cyber-text-dim">Claude AI</span>
          </div>

          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-cyber-border p-2 text-cyber-text-dim transition-colors hover:border-cyber-cyan/40 hover:text-cyber-cyan"
          >
            <Github className="h-4 w-4" />
          </a>
        </div>
      </div>
    </motion.header>
  );
}
