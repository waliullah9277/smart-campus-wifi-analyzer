"use client";

import {
  Activity,
  BarChart3,
  Download,
  Info,
  LayoutDashboard,
  Map,
  Wifi,
  Radio,
  Grid3X3,
  Building2,
  CheckCircle2,
} from "lucide-react";

import { useEffect, useState } from "react";

const navigation = [
  {
    label: "Overview",
    href: "#overview",
    icon: LayoutDashboard,
  },
  {
    label: "Coverage Map",
    href: "#coverage",
    icon: Map,
  },
  {
    label: "Signal Analysis",
    href: "#analysis",
    icon: Activity,
  },
  {
    label: "Comparison",
    href: "#comparison",
    icon: BarChart3,
  },
  {
    label: "Export Report",
    href: "#report",
    icon: Download,
  },
  {
    label: "Methodology",
    href: "#methodology",
    icon: Info,
  },
];

export default function DashboardSidebar() {
  const [activeSection, setActiveSection] = useState("#overview");

  useEffect(() => {
    const sections = navigation
      .map((item) => document.querySelector(item.href))
      .filter((section): section is Element => section !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visibleSections.length > 0) {
          setActiveSection(`#${visibleSections[0].target.id}`);
        }
      },
      {
        rootMargin: "-20% 0px -60% 0px",
        threshold: [0, 0.2, 0.5, 1],
      },
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  const renderNavigation = (mobile = false) =>
    navigation.map((item) => {
      const Icon = item.icon;
      const isActive = activeSection === item.href;

      return (
        <a
          key={item.href}
          href={item.href}
          onClick={() => setActiveSection(item.href)}
          className={
            mobile
              ? `flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium transition ${
                  isActive
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-200 text-slate-600 hover:bg-slate-100"
                }`
              : `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-blue-700"
                }`
          }
        >
          <Icon size={mobile ? 14 : 18} />
          <span>{item.label}</span>

          {!mobile && isActive && (
            <span className="ml-auto h-2 w-2 rounded-full bg-blue-600" />
          )}
        </a>
      );
    });

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        {/* Brand */}
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Wifi size={23} />
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-900">Smart Campus</h2>
            <p className="text-xs text-slate-500">Wi-Fi Signal Analyzer</p>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">{renderNavigation()}</nav>

          {/* Project Information */}
          <div className="mt-8">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Project Information
            </p>

            <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center gap-3">
                <Building2 size={17} className="text-blue-600" />
                <div>
                  <p className="text-xs text-slate-500">Campus Area</p>
                  <p className="text-sm font-semibold text-slate-800">
                    100 × 100 m
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Grid3X3 size={17} className="text-blue-600" />
                <div>
                  <p className="text-xs text-slate-500">Grid Resolution</p>
                  <p className="text-sm font-semibold text-slate-800">
                    21 × 21 Points
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Radio size={17} className="text-blue-600" />
                <div>
                  <p className="text-xs text-slate-500">Frequencies</p>
                  <p className="text-sm font-semibold text-slate-800">
                    2.4 & 5 GHz
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Simulation Details */}
          <div className="mt-6">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Simulation Details
            </p>

            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600">
                  Available Scenarios
                </span>

                <span className="rounded-md bg-white px-2 py-1 text-sm font-bold text-blue-700">
                  14
                </span>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <CheckCircle2 size={15} className="text-green-600" />
                <span className="text-xs font-medium text-slate-600">
                  MATLAB Dataset Loaded
                </span>
              </div>

              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-blue-100">
                <div className="h-full w-full rounded-full bg-blue-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-500" />

              <span className="text-xs font-semibold text-slate-700">
                Data Communication Lab
              </span>
            </div>

            <p className="text-xs leading-5 text-slate-500">
              Smart Campus Wi-Fi Coverage and Signal Strength Analyzer.
            </p>
          </div>

          <p className="mt-4 text-center text-xs text-slate-400">
            CSE 308 · Green University
          </p>
        </div>
      </aside>

      {/* Mobile Navigation */}
      <div className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2">
            <Wifi size={22} className="text-blue-600" />

            <div>
              <p className="text-sm font-bold text-slate-900">Smart Campus</p>
              <p className="text-[10px] text-slate-500">
                Wi-Fi Signal Analyzer
              </p>
            </div>
          </div>

          <span className="rounded-full bg-green-50 px-2 py-1 text-[10px] font-semibold text-green-700">
            14 Scenarios
          </span>
        </div>

        <nav className="flex gap-2 overflow-x-auto px-3 pb-3">
          {renderNavigation(true)}
        </nav>
      </div>
    </>
  );
}
