"use client";

import type { CoverageData } from "@/lib/coverage";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface Props {
  data: CoverageData;
}

interface Category {
  name: string;
  range: string;
  color: string;
  count: number;
}

export default function SignalQualityBreakdown({ data }: Props) {
  const signals = data.signalDbm;

  // Validate threshold.
  if (!Number.isFinite(data.thresholdDbm)) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Signal Quality Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-amber-700">
            Invalid signal threshold in simulation data.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Validate signal matrix.
  const validMatrix =
    Array.isArray(signals) &&
    signals.length > 0 &&
    Array.isArray(data.xMeters) &&
    Array.isArray(data.yMeters) &&
    data.xMeters.length > 0 &&
    data.yMeters.length > 0 &&
    signals.length === data.yMeters.length &&
    signals.every(
      (row) =>
        Array.isArray(row) &&
        row.length === data.xMeters.length &&
        row.every(Number.isFinite),
    );

  if (!validMatrix) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Signal Quality Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-amber-700">
            Invalid or unavailable signal matrix. Please check the
            MATLAB-generated simulation JSON.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Calculate category counts in a single pass.
  let strongCount = 0;
  let semiStrongCount = 0;
  let weakCount = 0;
  let veryWeakCount = 0;

  let total = 0;

  for (const row of signals) {
    for (const signal of row) {
      total++;

      if (signal >= -50) {
        strongCount++;
      } else if (signal >= -60) {
        semiStrongCount++;
      } else if (signal >= -70) {
        weakCount++;
      } else {
        veryWeakCount++;
      }
    }
  }

  const categories: Category[] = [
    {
      name: "Strong",
      range: "≥ -50 dBm",
      color: "#16a34a",
      count: strongCount,
    },
    {
      name: "Semi-Strong",
      range: "-60 to < -50 dBm",
      color: "#84cc16",
      count: semiStrongCount,
    },
    {
      name: "Weak",
      range: "-70 to < -60 dBm",
      color: "#f59e0b",
      count: weakCount,
    },
    {
      name: "Very Weak",
      range: "< -70 dBm",
      color: "#dc2626",
      count: veryWeakCount,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Signal Quality Distribution</CardTitle>

        <p className="text-sm text-slate-500">
          Signal classification based on received power from MATLAB simulation.
        </p>
      </CardHeader>

      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const percentage = total > 0 ? (category.count / total) * 100 : 0;

            return (
              <div key={category.name} className="rounded-xl border p-4">
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor: category.color,
                    }}
                  />

                  <h3 className="font-semibold">{category.name}</h3>
                </div>

                <p className="mt-2 text-xs text-slate-500">{category.range}</p>

                <p className="mt-4 text-2xl font-bold">
                  {category.count}

                  <span className="ml-1 text-sm font-normal text-slate-500">
                    points
                  </span>
                </p>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, Math.max(0, percentage))}%`,
                      backgroundColor: category.color,
                    }}
                  />
                </div>

                <p className="mt-2 text-sm text-slate-500">
                  {percentage.toFixed(2)}%
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-4">
          <p className="text-xs text-slate-500">
            Total analyzed samples: {total}
          </p>

          <p className="text-xs text-slate-500">
            Coverage threshold: {data.thresholdDbm} dBm
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
