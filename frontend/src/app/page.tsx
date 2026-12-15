"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Download,
  MapPin,
  Radio,
  RefreshCw,
  Wifi,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";

import DashboardSidebar from "@/components/dashboard-sidebar";
import CoverageHeatmap from "@/components/coverage-heatmap";
import SignalDistanceChart from "@/components/signal-distance-chart";

import { getScenario, getScenarios, type ScenarioData } from "@/lib/coverage";

import { analyzeCoverage, downloadCoverageCsv } from "@/lib/simulation-utils";

import SignalQualityBreakdown from "@/components/signal-quality-breakdown";
import WallImpactAnalysis from "@/components/dashboard/wall-impact-analysis";
import SignalDifferenceHeatmap from "@/components/signal-difference-heatmap";

type Position =
  | "center"
  | "edge"
  | "corner"
  | "library"
  | "lab"
  | "admin"
  | "cafeteria";

type Frequency = "24" | "50";

interface ScenarioPair {
  low: ScenarioData;
  high: ScenarioData;
}

const positions: {
  id: Position;
  label: string;
}[] = [
  { id: "center", label: "Campus Center" },
  { id: "edge", label: "Near Edge" },
  { id: "corner", label: "Near Corner" },
  { id: "library", label: "Library Zone" },
  { id: "lab", label: "Computer Lab Zone" },
  { id: "admin", label: "Admin Zone" },
  { id: "cafeteria", label: "Cafeteria Zone" },
];

export default function HomePage() {
  const [position, setPosition] = useState<Position>("center");
  const [frequency, setFrequency] = useState<Frequency>("24");

  const [pair, setPair] = useState<ScenarioPair | null>(null);
  const [scenarioCount, setScenarioCount] = useState(0);

  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch MATLAB-generated scenarios from Express
  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      setLoading(true);
      setError("");
      setPair(null);

      try {
        const [list, low, high] = await Promise.all([
          getScenarios(controller.signal),
          getScenario(`${position}-24`, controller.signal),
          getScenario(`${position}-50`, controller.signal),
        ]);

        if (controller.signal.aborted) return;

        // Validate scenario count
        if (list.length !== 14) {
          throw new Error(`Expected 14 scenarios, but received ${list.length}`);
        }

        // Validate scenario IDs
        const scenarioIds = new Set(list.map((item) => item.id));

        const requiredIds = [`${position}-24`, `${position}-50`];

        const missingIds = requiredIds.filter((id) => !scenarioIds.has(id));

        if (missingIds.length > 0) {
          throw new Error(
            `Missing simulation scenarios: ${missingIds.join(", ")}`,
          );
        }

        setScenarioCount(list.length);
        setPair({ low, high });
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : "Failed to load simulation",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => controller.abort();
  }, [position, reloadKey]);

  // Select active frequency
  const coverage = frequency === "24" ? pair?.low : pair?.high;

  // Calculate selected scenario metrics
  const metrics = coverage ? analyzeCoverage(coverage) : null;

  // Calculate frequency comparison metrics
  const lowMetrics = pair ? analyzeCoverage(pair.low) : null;

  const highMetrics = pair ? analyzeCoverage(pair.high) : null;

  const coverageDifference = pair
    ? pair.low.coveragePercent - pair.high.coveragePercent
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <DashboardSidebar />

      <main className="lg:ml-64">
        <div className="mx-auto max-w-[1500px] space-y-6 px-4 py-6 md:px-8 md:py-8">
          {/* HEADER */}
          <header id="overview" className="scroll-mt-28">
            <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
              <div className="space-y-2">
                <Badge variant="secondary">MATLAB-Powered Simulation</Badge>

                <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                  Network Coverage Dashboard
                </h1>

                <p className="text-sm text-slate-500">
                  Smart Campus Wi-Fi Coverage and Signal Strength Analyzer
                </p>
              </div>

              <div id="report" className="flex scroll-mt-28 flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setReloadKey((value) => value + 1)}
                  disabled={loading}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium hover:bg-slate-100 disabled:opacity-50"
                >
                  <RefreshCw
                    size={16}
                    className={loading ? "animate-spin" : ""}
                  />
                  Refresh
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (coverage) {
                      downloadCoverageCsv(coverage);
                    }
                  }}
                  disabled={!coverage || loading}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <Download size={16} />
                  Export CSV
                </button>
              </div>
            </div>
          </header>

          {/* SIMULATION CONTROLS */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Simulation Controls</CardTitle>

              <p className="text-sm text-slate-500">
                Select a MATLAB-generated simulation scenario to analyze
                wireless coverage.
              </p>
            </CardHeader>

            <CardContent>
              <div className="grid gap-5 md:grid-cols-3">
                {/* Router Position */}
                <div className="space-y-2">
                  <label
                    htmlFor="router-position"
                    className="text-sm font-medium"
                  >
                    Router Placement
                  </label>

                  <select
                    id="router-position"
                    value={position}
                    onChange={(event) =>
                      setPosition(event.target.value as Position)
                    }
                    disabled={loading}
                    className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 disabled:opacity-50"
                  >
                    {positions.map((item) => (
                      <option value={item.id} key={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Frequency */}
                <div className="space-y-2">
                  <p className="text-sm font-medium">Operating Frequency</p>

                  <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-1">
                    {(["24", "50"] as Frequency[]).map((value) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={frequency === value}
                        onClick={() => setFrequency(value)}
                        disabled={loading}
                        className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition disabled:opacity-50 ${
                          frequency === value
                            ? "bg-white text-blue-700 shadow-sm"
                            : "text-slate-500 hover:text-slate-900"
                        }`}
                      >
                        {value === "24" ? "2.4 GHz" : "5 GHz"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dataset Status */}
                <div className="space-y-2">
                  <p className="text-sm font-medium">Dataset Status</p>

                  <div className="flex h-11 items-center gap-3">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        error
                          ? "bg-red-500"
                          : loading
                            ? "bg-amber-500"
                            : "bg-green-500"
                      }`}
                    />

                    <span className="text-sm font-medium">
                      {loading
                        ? "Loading data..."
                        : error
                          ? "API Error"
                          : "Dataset Ready"}
                    </span>

                    <Badge variant="outline">{scenarioCount} Scenarios</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* LOADING STATE */}
          {loading && (
            <Card>
              <CardContent className="flex min-h-56 items-center justify-center">
                <div className="space-y-3 text-center">
                  <RefreshCw
                    size={25}
                    className="mx-auto animate-spin text-blue-600"
                  />

                  <p className="text-sm text-slate-500">
                    Loading MATLAB simulation results...
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* ERROR STATE */}
          {!loading && error && (
            <div
              role="alert"
              className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700"
            >
              <AlertTriangle size={20} />

              <div>
                <p className="font-semibold">Unable to load simulation</p>

                <p className="mt-1 text-sm">
                  {error}. Please check the Express backend and scenario JSON
                  file.
                </p>

                <button
                  type="button"
                  onClick={() => setReloadKey((value) => value + 1)}
                  className="mt-3 rounded-lg bg-red-100 px-3 py-2 text-sm font-medium hover:bg-red-200"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}

          {/* MAIN DASHBOARD */}
          {!loading &&
            !error &&
            coverage &&
            pair &&
            metrics &&
            lowMetrics &&
            highMetrics && (
              <>
                {/* STATISTICS CARDS */}
                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Card>
                    <CardContent className="space-y-4 p-5">
                      <Wifi size={22} className="text-blue-600" />

                      <div>
                        <p className="text-sm text-slate-500">
                          Operating Frequency
                        </p>

                        <p className="mt-1 text-2xl font-bold">
                          {coverage.frequencyGHz} GHz
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="space-y-4 p-5">
                      <Radio size={22} className="text-violet-600" />

                      <div>
                        <p className="text-sm text-slate-500">Transmit Power</p>

                        <p className="mt-1 text-2xl font-bold">
                          {coverage.txPowerDbm} dBm
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="space-y-4 p-5">
                      <Activity size={22} className="text-green-600" />

                      <div>
                        <p className="text-sm text-slate-500">
                          Estimated Grid Coverage
                        </p>

                        <p className="mt-1 text-2xl font-bold">
                          {coverage.coveragePercent.toFixed(2)}%
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="space-y-4 p-5">
                      <AlertTriangle size={22} className="text-orange-600" />

                      <div>
                        <p className="text-sm text-slate-500">
                          Weak Grid Samples
                        </p>

                        <p className="mt-1 text-2xl font-bold">
                          {metrics.weakPoints}

                          <span className="ml-1 text-sm font-normal text-slate-400">
                            / {metrics.totalPoints}
                          </span>
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </section>

                {/* COVERAGE MAP */}
                <section id="coverage" className="scroll-mt-28">
                  <Card>
                    <CardHeader>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <CardTitle>Campus Wi-Fi Coverage Map</CardTitle>

                          <p className="mt-2 text-sm text-slate-500">
                            {coverage.name} — MATLAB simulation heatmap
                          </p>
                        </div>

                        <Badge variant="outline">
                          <MapPin size={13} className="mr-1" />
                          Router ({coverage.routerX}, {coverage.routerY})
                        </Badge>
                      </div>
                    </CardHeader>

                    <CardContent>
                      <CoverageHeatmap key={coverage.id} data={coverage} />
                    </CardContent>
                  </Card>
                </section>

                {/* SIGNAL DIFFERENCE HEATMAP */}
                <section id="signal-difference" className="scroll-mt-28">
                  <SignalDifferenceHeatmap data={coverage} />
                </section>

                {/* WALL IMPACT ANALYSIS */}
                <WallImpactAnalysis data={coverage} />

                {/* SIGNAL QUALITY BREAKDOWN */}
                <SignalQualityBreakdown data={coverage} />

                {/* SIGNAL ANALYSIS */}
                <section id="analysis" className="scroll-mt-28">
                  <div className="mb-4">
                    <h2 className="text-xl font-bold">Signal Analysis</h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Distance, signal attenuation and coverage analysis
                    </p>
                  </div>

                  <div className="grid gap-5 xl:grid-cols-2">
                    {/* Distance Chart */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Distance vs Signal Strength</CardTitle>
                      </CardHeader>

                      <CardContent>
                        <SignalDistanceChart low={pair.low} high={pair.high} />
                      </CardContent>
                    </Card>

                    {/* Coverage Insights */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Coverage Insights</CardTitle>
                      </CardHeader>

                      <CardContent className="space-y-5">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="rounded-lg bg-slate-50 p-4">
                            <p className="text-xs text-slate-500">
                              Average Signal
                            </p>

                            <p className="mt-2 text-xl font-bold">
                              {metrics.averageSignal.toFixed(2)}
                              <span className="ml-1 text-xs font-normal">
                                dBm
                              </span>
                            </p>
                          </div>

                          <div className="rounded-lg bg-slate-50 p-4">
                            <p className="text-xs text-slate-500">
                              Minimum Signal
                            </p>

                            <p className="mt-2 text-xl font-bold">
                              {metrics.minSignal.toFixed(2)}
                              <span className="ml-1 text-xs font-normal">
                                dBm
                              </span>
                            </p>
                          </div>

                          <div className="rounded-lg bg-slate-50 p-4">
                            <p className="text-xs text-slate-500">
                              Maximum Signal
                            </p>

                            <p className="mt-2 text-xl font-bold">
                              {metrics.maxSignal.toFixed(2)}
                              <span className="ml-1 text-xs font-normal">
                                dBm
                              </span>
                            </p>
                          </div>

                          <div className="rounded-lg bg-slate-50 p-4">
                            <p className="text-xs text-slate-500">
                              Weak Samples
                            </p>

                            <p className="mt-2 text-xl font-bold">
                              {metrics.weakPercent.toFixed(2)}%
                            </p>
                          </div>
                        </div>

                        {/* Coverage Progress */}
                        <div>
                          <div className="mb-2 flex justify-between text-sm">
                            <span className="text-slate-600">
                              Sampled Grid Coverage
                            </span>

                            <strong>
                              {coverage.coveragePercent.toFixed(2)}%
                            </strong>
                          </div>

                          <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full rounded-full bg-green-500"
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.max(0, coverage.coveragePercent),
                                )}%`,
                              }}
                            />
                          </div>
                        </div>

                        <p className="text-xs text-slate-500">
                          Coverage threshold: {coverage.thresholdDbm} dBm. Weak
                          samples are below this value.
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </section>

                {/* WEAKEST LOCATIONS */}
                <Card>
                  <CardHeader>
                    <CardTitle>Weakest Campus Locations</CardTitle>

                    <p className="text-sm text-slate-500">
                      Five lowest received-power samples that fall below the
                      coverage threshold
                    </p>
                  </CardHeader>

                  <CardContent>
                    {metrics.worstLocations.length === 0 ? (
                      <p className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
                        All sampled points meet the selected coverage threshold.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-slate-50 text-slate-500">
                            <tr>
                              <th className="p-3">Location</th>
                              <th className="p-3">X (m)</th>
                              <th className="p-3">Y (m)</th>
                              <th className="p-3">Signal (dBm)</th>
                              <th className="p-3">Status</th>
                            </tr>
                          </thead>

                          <tbody>
                            {metrics.worstLocations.map((item, index) => (
                              <tr
                                key={`${item.x}-${item.y}`}
                                className="border-t border-slate-100"
                              >
                                <td className="p-3">Point {index + 1}</td>

                                <td className="p-3">{item.x}</td>

                                <td className="p-3">{item.y}</td>

                                <td className="p-3 font-medium">
                                  {item.signal.toFixed(2)}
                                </td>

                                <td className="p-3">
                                  <span className="rounded-full bg-red-50 px-3 py-1 text-xs text-red-700">
                                    Weak
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* FREQUENCY COMPARISON */}
                <section id="comparison" className="scroll-mt-28">
                  <Card>
                    <CardHeader>
                      <CardTitle>Frequency Coverage Comparison</CardTitle>

                      <p className="text-sm text-slate-500">
                        Comparing 2.4 GHz and 5 GHz at the same router position
                        and transmit power
                      </p>
                    </CardHeader>

                    <CardContent className="space-y-5">
                      <div className="grid gap-4 sm:grid-cols-2">
                        {[
                          {
                            title: "2.4 GHz",
                            scenario: pair.low,
                            metrics: lowMetrics,
                            color: "bg-blue-600",
                          },
                          {
                            title: "5 GHz",
                            scenario: pair.high,
                            metrics: highMetrics,
                            color: "bg-orange-500",
                          },
                        ].map((item) => (
                          <div
                            key={item.title}
                            className="rounded-xl border border-slate-200 p-5"
                          >
                            <p className="text-sm font-medium text-slate-500">
                              {item.title}
                            </p>

                            <p className="mt-2 text-3xl font-bold">
                              {item.scenario.coveragePercent.toFixed(2)}%
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Sampled grid coverage
                            </p>

                            <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full ${item.color}`}
                                style={{
                                  width: `${Math.min(
                                    100,
                                    Math.max(0, item.scenario.coveragePercent),
                                  )}%`,
                                }}
                              />
                            </div>

                            <p className="mt-3 text-sm text-slate-500">
                              Weak points:{" "}
                              <strong className="text-slate-800">
                                {item.metrics.weakPoints}
                              </strong>
                            </p>
                          </div>
                        ))}
                      </div>

                      <p className="rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
                        Coverage difference (2.4 GHz − 5 GHz):{" "}
                        <strong>
                          {coverageDifference >= 0 ? "+" : ""}
                          {coverageDifference.toFixed(2)} percentage points
                        </strong>
                      </p>
                    </CardContent>
                  </Card>
                </section>

                {/* METHODOLOGY */}
                <section id="methodology" className="scroll-mt-28">
                  <Card>
                    <CardHeader>
                      <CardTitle>Simulation Methodology</CardTitle>
                    </CardHeader>

                    <CardContent className="grid gap-4 text-sm text-slate-600 md:grid-cols-2">
                      <p>
                        <strong className="text-slate-900">Model:</strong>{" "}
                        {coverage.model}
                      </p>

                      <p>
                        <strong className="text-slate-900">Grid:</strong>{" "}
                        {coverage.xMeters.length} × {coverage.yMeters.length}{" "}
                        sample points
                      </p>

                      <p>
                        <strong className="text-slate-900">Router:</strong> (
                        {coverage.routerX}, {coverage.routerY}) meters
                      </p>

                      <p>
                        <strong className="text-slate-900">Threshold:</strong>{" "}
                        {coverage.thresholdDbm} dBm
                      </p>

                      <p className="md:col-span-2">
                        These results are generated using MATLAB simulations and
                        stored as predefined datasets. Coverage percentage
                        represents the share of sampled grid points above the
                        selected threshold, not measured physical Wi-Fi
                        coverage.
                      </p>
                    </CardContent>
                  </Card>
                </section>
              </>
            )}
        </div>
      </main>
    </div>
  );
}
