"use client";

import dynamic from "next/dynamic";
import type { CoverageData } from "@/lib/coverage";

const Plot = dynamic(() => import("react-plotly.js"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[500px] items-center justify-center">
      Loading coverage map...
    </div>
  ),
});

interface Props {
  data: CoverageData;
}

export default function CoverageHeatmap({ data }: Props) {
  const xMin = Math.min(...data.xMeters);
  const xMax = Math.max(...data.xMeters);
  const yMin = Math.min(...data.yMeters);
  const yMax = Math.max(...data.yMeters);

  return (
    <div className="w-full rounded-xl bg-white">
      <div className="mx-auto w-full max-w-[760px]">
        <Plot
          data={[
            {
              type: "heatmap",
              x: data.xMeters,
              y: data.yMeters,
              z: data.signalDbm,

              // Same scale for every simulation
              zmin: -90,
              zmax: -20,
              zsmooth: false,

              colorscale: [
                [0, "#dc2626"],
                [0.285714, "#dc2626"],

                [0.285714, "#f59e0b"],
                [0.428571, "#f59e0b"],

                [0.428571, "#84cc16"],
                [0.571429, "#84cc16"],

                [0.571429, "#16a34a"],
                [1, "#16a34a"],
              ],

              colorbar: {
                title: { text: "dBm" },
                thickness: 16,
                len: 0.85,
              },

              hovertemplate:
                "<b>Signal Strength</b><br>" +
                "X: %{x} m<br>" +
                "Y: %{y} m<br>" +
                "Power: %{z:.2f} dBm" +
                "<extra></extra>",
            },
            {
              type: "scatter",
              mode: "markers",
              x: [data.routerX],
              y: [data.routerY],

              marker: {
                size: 16,
                color: "#0f172a",
                line: {
                  color: "#ffffff",
                  width: 3,
                },
              },

              name: "Router",
              hovertemplate:
                "<b>Wi-Fi Router</b><br>" +
                "X: %{x} m<br>" +
                "Y: %{y} m" +
                "<extra></extra>",
            },
          ]}
          layout={{
            autosize: true,
            height: 500,
            margin: {
              l: 65,
              r: 35,
              t: 25,
              b: 60,
            },

            xaxis: {
              title: { text: "Campus Width (m)" },
              range: [xMin, xMax],
              autorange: false,
              fixedrange: true,
              showgrid: true,
              gridcolor: "#e2e8f0",
            },

            yaxis: {
              title: { text: "Campus Height (m)" },
              range: [yMin, yMax],
              autorange: false,
              fixedrange: true,
              showgrid: true,
              gridcolor: "#e2e8f0",
            },

            dragmode: false,
            paper_bgcolor: "rgba(0,0,0,0)",
            plot_bgcolor: "rgba(0,0,0,0)",

            font: {
              family: "Arial, sans-serif",
              size: 12,
              color: "#475569",
            },

            showlegend: false,
            hovermode: "closest",
            uirevision: data.frequencyGHz,
          }}
          config={{
            responsive: true,
            displaylogo: false,
            displayModeBar: false,
            scrollZoom: false,
            doubleClick: false,
          }}
          style={{
            width: "100%",
            height: "500px",
          }}
          useResizeHandler
        />
      </div>

      <div className="flex flex-wrap justify-center gap-5 pb-4 text-xs text-slate-600">
        <span>🔴 Weak signal</span>
        <span>🟡 Moderate signal</span>
        <span>🟢 Strong signal</span>
        <span>⚫ Router position</span>
      </div>

      <p className="pb-3 text-center text-xs text-slate-500">
        MATLAB-generated estimated signal strength (dBm)
      </p>
    </div>
  );
}
