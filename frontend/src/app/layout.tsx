import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// Main font for the application
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

// Monospace font for code and technical data
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

// Website SEO Metadata
export const metadata: Metadata = {
  title: "Smart Campus Wi-Fi Coverage Analyzer",
  description:
    "An interactive MATLAB-powered wireless network simulation platform for analyzing Wi-Fi coverage, signal strength, router placement, and network performance.",

  keywords: [
    "Smart Campus",
    "Wi-Fi Coverage",
    "Signal Strength Analyzer",
    "MATLAB Simulation",
    "Wireless Network",
    "Data Communication",
    "Next.js",
  ],

  applicationName: "Smart Campus Wi-Fi Analyzer",
  authors: [{ name: "Smart Campus Wi-Fi Project Team" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body
        className={`${geistSans.className} min-h-screen bg-slate-50 antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
