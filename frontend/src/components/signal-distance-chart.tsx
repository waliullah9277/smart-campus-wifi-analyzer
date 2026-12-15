"use client";

import dynamic from "next/dynamic";
import type { ScenarioData } from "@/lib/coverage";

const Plot = dynamic(() => import("react-plotly.js"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[370px] items-center justify-center">
      Loading signal graph...
    </div>
  ),
});

interface Props {
  low: ScenarioData;
  high: ScenarioData;
}

const DISTANCE_BIN_SIZE = 5;
const POSITION_TOLERANCE = 0.000001;

interface DistanceBin {
  sum: number;
  count: number;
}

/**
 * Validate scenario data before generating a distance profile.
 */
function validateScenario(data: ScenarioData): boolean {
  if (
    !data ||
    !Array.isArray(data.xMeters) ||
    !Array.isArray(data.yMeters) ||
    !Array.isArray(data.signalDbm) ||
    data.xMeters.length === 0 ||
    data.yMeters.length === 0 ||
    !Number.isFinite(data.routerX) ||
    !Number.isFinite(data.routerY) ||
    !Number.isFinite(data.thresholdDbm) ||
    !Number.isFinite(data.frequencyGHz) ||
    data.frequencyGHz <= 0
  ) {
    return false;
  }

  if (
    !data.xMeters.every(Number.isFinite) ||
    !data.yMeters.every(Number.isFinite)
  ) {
    return false;
  }

  if (data.signalDbm.length !== data.yMeters.length) {
    return false;
  }

  return data.signalDbm.every(
    (row) =>
      Array.isArray(row) &&
      row.length === data.xMeters.length &&
      row.every(Number.isFinite),
  );
}

/**
 * Calculate average signal strength in distance bins.
 */
function createDistanceProfile(data: ScenarioData) {
  const bins = new Map<number, DistanceBin>();

  data.signalDbm.forEach((row, yIndex) => {
    row.forEach((signal, xIndex) => {
      const x = data.xMeters[xIndex];
      const y = data.yMeters[yIndex];

      // Euclidean distance from router to grid point.
      const distance = Math.hypot(x - data.routerX, y - data.routerY);

      // Group distances into 5-meter bins.
      const bucket =
        Math.round(distance / DISTANCE_BIN_SIZE) * DISTANCE_BIN_SIZE;

      const previous = bins.get(bucket) ?? {
        sum: 0,
        count: 0,
      };

      bins.set(bucket, {
        sum: previous.sum + signal,
        count: previous.count + 1,
      });
    });
  });

  const points = Array.from(bins.entries()).sort((a, b) => a[0] - b[0]);

  return {
    x: points.map(([distance]) => distance),
    y: points.map(([, value]) => value.sum / value.count),
  };
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
      <h3 className="font-semibold text-amber-900">Signal Distance Analysis</h3>
      <p className="mt-2 text-sm text-amber-800">{message}</p>
    </div>
  );
}

export default function SignalDistanceChart({ low, high }: Props) {
  // Validate both scenarios.
  if (!validateScenario(low) || !validateScenario(high)) {
    return (
      <ErrorMessage message="One or both simulation datasets are invalid. Please check the MATLAB-generated scenario JSON." />
    );
  }

  // Both profiles must use the same router location.
  const sameRouter =
    Math.abs(low.routerX - high.routerX) <= POSITION_TOLERANCE &&
    Math.abs(low.routerY - high.routerY) <= POSITION_TOLERANCE;

  if (!sameRouter) {
    return (
      <ErrorMessage message="The router positions of the two scenarios do not match. Select scenarios with the same router placement for a valid distance comparison." />
    );
  }

  // Both scenarios must use the same coverage threshold.
  const sameThreshold =
    Math.abs(low.thresholdDbm - high.thresholdDbm) <= POSITION_TOLERANCE;

  if (!sameThreshold) {
    return (
      <ErrorMessage message="The coverage thresholds are different. Both scenarios must use the same threshold for a fair comparison." />
    );
  }

  // Avoid comparing the same frequency twice.
  if (Math.abs(low.frequencyGHz - high.frequencyGHz) <= POSITION_TOLERANCE) {
    return (
      <ErrorMessage message="Both scenarios have the same frequency. Select two different frequency scenarios to compare signal distribution." />
    );
  }

  const lowProfile = createDistanceProfile(low);
  const highProfile = createDistanceProfile(high);

  if (lowProfile.x.length === 0 || highProfile.x.length === 0) {
    return (
      <ErrorMessage message="No valid distance samples were found in the simulation data." />
    );
  }

  return (
    <div className="w-full">
      <Plot
        data={[
          {
            type: "scatter",
            mode: "lines+markers",
            x: lowProfile.x,
            y: lowProfile.y,
            name: `${low.frequencyGHz} GHz`,
            line: {
              color: "#2563eb",
              width: 3,
            },
            marker: {
              size: 5,
            },
            hovertemplate:
              "Distance: %{x} m<br>" +
              "Signal: %{y:.2f} dBm" +
              `<extra>${low.frequencyGHz} GHz</extra>`,
          },
          {
            type: "scatter",
            mode: "lines+markers",
            x: highProfile.x,
            y: highProfile.y,
            name: `${high.frequencyGHz} GHz`,
            line: {
              color: "#f97316",
              width: 3,
            },
            marker: {
              size: 5,
            },
            hovertemplate:
              "Distance: %{x} m<br>" +
              "Signal: %{y:.2f} dBm" +
              `<extra>${high.frequencyGHz} GHz</extra>`,
          },
        ]}
        layout={{
          autosize: true,
          height: 370,

          margin: {
            l: 60,
            r: 20,
            t: 20,
            b: 75,
          },

          xaxis: {
            title: { text: "Distance from Router (m)" },
            zeroline: false,
            showgrid: true,
            gridcolor: "#e2e8f0",
          },

          yaxis: {
            title: { text: "Received Power (dBm)" },
            zeroline: false,
            showgrid: true,
            gridcolor: "#e2e8f0",
          },

          shapes: [
            {
              type: "line",
              xref: "paper",
              x0: 0,
              x1: 1,
              y0: low.thresholdDbm,
              y1: low.thresholdDbm,
              line: {
                color: "#dc2626",
                dash: "dash",
                width: 2,
              },
            },
          ],

          annotations: [
            {
              xref: "paper",
              x: 1,
              yref: "y",
              y: low.thresholdDbm,
              text: `Coverage threshold (${low.thresholdDbm} dBm)`,
              showarrow: false,
              xanchor: "right",
              yanchor: "bottom",
              font: {
                size: 10,
                color: "#dc2626",
              },
            },
          ],

          legend: {
            orientation: "h",
            y: -0.28,
            x: 0,
          },

          paper_bgcolor: "rgba(0,0,0,0)",
          plot_bgcolor: "rgba(0,0,0,0)",

          font: {
            family: "Arial, sans-serif",
            size: 12,
            color: "#475569",
          },

          hovermode: "closest",
          uirevision: `${low.id}-${high.id}`,
        }}
        config={{
          responsive: true,
          displaylogo: false,
          displayModeBar: false,
        }}
        style={{
          width: "100%",
          height: "370px",
        }}
        useResizeHandler
      />

      <p className="text-center text-xs text-slate-500">
        Red dashed line: {low.thresholdDbm} dBm coverage threshold. Signal
        values are averaged from MATLAB grid samples in {DISTANCE_BIN_SIZE}
        -meter distance bins.
      </p>

      <p className="mt-1 text-center text-xs text-slate-500">
        Router position: ({low.routerX}, {low.routerY}) meters.
      </p>
    </div>
  );
}
