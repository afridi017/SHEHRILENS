import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SHEHRILENS — Peshawar Civic Intelligence Platform",
  description:
    "Turning City Problems Into Intelligent Action. Explainable priority scoring, local NLP duplicate detection, neighborhood intelligence, and municipal case management for Peshawar.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} dark`}>
      <body className="font-sans antialiased bg-[#060A13] text-slate-100 selection:bg-teal-500/30 selection:text-teal-200">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
