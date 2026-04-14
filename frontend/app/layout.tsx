import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OmniTest AI — Autonomous QA Platform",
  description:
    "AI-powered QA automation: generate tests, run them, heal failures — all in one studio.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-cyber-bg bg-cyber-gradient antialiased">
        {children}
      </body>
    </html>
  );
}
