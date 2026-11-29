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

// Average signal values in 5-meter distance bins
function createDistanceProfile(data: ScenarioData) {
  const bins = new Map<number, { sum: number; count: number }>();

  data.signalDbm.forEach((row, yIndex) => {
    row.forEach((signal, xIndex) => {
      const x = data.xMeters[xIndex];
      const y = data.yMeters[yIndex];

      const distance = Math.hypot(x - data.routerX, y - data.routerY);

      const bucket = Math.round(distance / 5) * 5;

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

export default function SignalDistanceChart({ low, high }: Props) {
  const lowProfile = createDistanceProfile(low);
  const highProfile = createDistanceProfile(high);

  return (
    <div className="w-full">
      <Plot
        data={[
          {
            type: "scatter",
            mode: "lines+markers",
            x: lowProfile.x,
            y: lowProfile.y,
            name: "2.4 GHz",
            line: {
              color: "#2563eb",
              width: 3,
            },
            marker: { size: 5 },

            hovertemplate:
              "Distance: %{x} m<br>" +
              "Signal: %{y:.2f} dBm" +
              "<extra>2.4 GHz</extra>",
          },
          {
            type: "scatter",
            mode: "lines+markers",
            x: highProfile.x,
            y: highProfile.y,
            name: "5 GHz",
            line: {
              color: "#f97316",
              width: 3,
            },
            marker: { size: 5 },

            hovertemplate:
              "Distance: %{x} m<br>" +
              "Signal: %{y:.2f} dBm" +
              "<extra>5 GHz</extra>",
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
          },

          yaxis: {
            title: { text: "Received Power (dBm)" },
            zeroline: false,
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
          },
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
        Red dashed line: {low.thresholdDbm} dBm coverage threshold. Values are
        averaged from MATLAB grid samples in 5-meter distance bins.
      </p>
    </div>
  );
}
