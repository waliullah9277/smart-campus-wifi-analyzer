"use client";

import {
  Activity,
  BarChart3,
  Download,
  Info,
  LayoutDashboard,
  Map,
  Wifi,
} from "lucide-react";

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
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Wifi size={23} />
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-900">Smart Campus</h2>
            <p className="text-xs text-slate-500">Wi-Fi Signal Analyzer</p>
          </div>
        </div>

        <div className="flex-1 px-3 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <a
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-500"
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-xs font-semibold text-slate-700">
                Simulation Dataset
              </span>
            </div>

            <p className="text-xs leading-5 text-slate-500">
              MATLAB-generated wireless coverage scenarios.
            </p>
          </div>

          <p className="mt-4 text-center text-xs text-slate-400">
            Data Communication Lab
          </p>
        </div>
      </aside>

      {/* Mobile Navigation */}
      <div className="sticky top-0 z-40 border-b border-slate-200 bg-white lg:hidden">
        <div className="flex items-center gap-2 px-4 py-3">
          <Wifi size={22} className="text-blue-600" />

          <span className="text-sm font-bold text-slate-900">
            Smart Campus Wi-Fi Analyzer
          </span>
        </div>

        <nav className="flex gap-2 overflow-x-auto px-3 pb-3">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <a
                key={item.href}
                href={item.href}
                className="flex shrink-0 items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                <Icon size={14} />
                {item.label}
              </a>
            );
          })}
        </nav>
      </div>
    </>
  );
}
