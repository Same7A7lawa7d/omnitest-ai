import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: "#07090f",
          surface: "#0d1220",
          border: "#1a2540",
          cyan: "#00d4ff",
          "cyan-dim": "#005a6e",
          green: "#00ff88",
          "green-dim": "#004d2a",
          red: "#ff3b3b",
          "red-dim": "#4d0f0f",
          yellow: "#ffb800",
          "yellow-dim": "#4d3700",
          purple: "#8b5cf6",
          "purple-dim": "#2d1b6b",
          muted: "#4a5568",
          text: "#e2e8f0",
          "text-dim": "#718096",
        },
      },
      boxShadow: {
        "glow-cyan": "0 0 20px rgba(0,212,255,0.35), 0 0 40px rgba(0,212,255,0.1)",
        "glow-green": "0 0 20px rgba(0,255,136,0.35), 0 0 40px rgba(0,255,136,0.1)",
        "glow-red": "0 0 20px rgba(255,59,59,0.35)",
        "glow-purple": "0 0 20px rgba(139,92,246,0.35)",
        "card": "0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.03)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
        "spin-slow": "spin 3s linear infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        glow: {
          from: { boxShadow: "0 0 10px rgba(0,212,255,0.3)" },
          to: { boxShadow: "0 0 30px rgba(0,212,255,0.7)" },
        },
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)",
        "cyber-gradient":
          "linear-gradient(135deg, #07090f 0%, #0d1527 50%, #07090f 100%)",
      },
      backgroundSize: {
        "grid": "40px 40px",
      },
      fontFamily: {
        mono: ["JetBrains Mono", "Fira Code", "Cascadia Code", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
