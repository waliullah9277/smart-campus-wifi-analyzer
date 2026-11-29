"use client";

import type { CoverageData } from "@/lib/coverage";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface Props {
  data: CoverageData;
}

export default function SignalQualityBreakdown({ data }: Props) {
  const signals = data.signalDbm.flat();
  const total = signals.length;

  const categories = [
    {
      name: "Strong",
      range: "≥ -50 dBm",
      color: "#16a34a",
      count: signals.filter((s) => s >= -50).length,
    },
    {
      name: "Semi-Strong",
      range: "-60 to < -50 dBm",
      color: "#84cc16",
      count: signals.filter((s) => s >= -60 && s < -50).length,
    },
    {
      name: "Weak",
      range: "-70 to < -60 dBm",
      color: "#f59e0b",
      count: signals.filter((s) => s >= -70 && s < -60).length,
    },
    {
      name: "Very Weak",
      range: "< -70 dBm",
      color: "#dc2626",
      count: signals.filter((s) => s < -70).length,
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
            const percentage = total ? (category.count / total) * 100 : 0;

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
                    className="h-full rounded-full"
                    style={{
                      width: `${percentage}%`,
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

        <p className="mt-4 text-xs text-slate-500">
          Total analyzed samples: {total}
        </p>
      </CardContent>
    </Card>
  );
}
