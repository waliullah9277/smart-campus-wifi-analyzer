"use client";

import dynamic from "next/dynamic";
import type { CoverageData, WallData } from "@/lib/coverage";

const Plot = dynamic(() => import("react-plotly.js"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[500px] items-center justify-center">
      Loading signal difference map...
    </div>
  ),
});

interface Props {
  data: CoverageData;
}

function isValidWalls(walls: WallData[]): boolean {
  return (
    Array.isArray(walls) &&
    walls.every(
      (wall) =>
        Array.isArray(wall) &&
        wall.length === 5 &&
        wall.every(Number.isFinite) &&
        wall[4] >= 0,
    )
  );
}

function ValidationMessage({ message }: { message: string }) {
  return (
    <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
      <h2 className="font-semibold text-amber-900">Signal Difference Map</h2>
      <p className="mt-2 text-sm text-amber-800">{message}</p>
    </section>
  );
}

export default function SignalDifferenceHeatmap({ data }: Props) {
  const difference = data.signalDifferenceDb;
  const walls = data.walls ?? [];

  // Validate coordinates.
  const validCoordinates =
    Array.isArray(data.xMeters) &&
    Array.isArray(data.yMeters) &&
    data.xMeters.length > 0 &&
    data.yMeters.length > 0 &&
    data.xMeters.every(Number.isFinite) &&
    data.yMeters.every(Number.isFinite);

  if (!validCoordinates) {
    return (
      <ValidationMessage message="Invalid campus coordinates. Please check the MATLAB-generated JSON." />
    );
  }

  // Validate frequency.
  if (!Number.isFinite(data.frequencyGHz) || data.frequencyGHz <= 0) {
    return (
      <ValidationMessage message="Invalid frequency value in simulation data." />
    );
  }

  // Validate signal difference matrix.
  if (!Array.isArray(difference) || difference.length === 0) {
    return (
      <ValidationMessage message="Signal difference data is unavailable. Please check signalDifferenceDb in your MATLAB-generated JSON." />
    );
  }

  const validMatrix =
    difference.length === data.yMeters.length &&
    difference.every(
      (row) =>
        Array.isArray(row) &&
        row.length === data.xMeters.length &&
        row.every((value) => Number.isFinite(value) && value >= 0),
    );

  if (!validMatrix) {
    return (
      <ValidationMessage message="Signal difference matrix contains invalid dimensions or negative/non-finite values. Please regenerate the simulation JSON." />
    );
  }

  // Validate router coordinates.
  if (!Number.isFinite(data.routerX) || !Number.isFinite(data.routerY)) {
    return (
      <ValidationMessage message="Invalid router coordinates in simulation data." />
    );
  }

  const xMin = Math.min(...data.xMeters);
  const xMax = Math.max(...data.xMeters);
  const yMin = Math.min(...data.yMeters);
  const yMax = Math.max(...data.yMeters);

  if (
    data.routerX < xMin ||
    data.routerX > xMax ||
    data.routerY < yMin ||
    data.routerY > yMax
  ) {
    return (
      <ValidationMessage message="Router position is outside the campus simulation area." />
    );
  }

  // Validate wall geometry.
  if (!isValidWalls(walls)) {
    return (
      <ValidationMessage message="Invalid wall data. Please check the walls field in your MATLAB-generated JSON." />
    );
  }

  // Find maximum signal difference.
  let maxDifference = 0;

  for (const row of difference) {
    for (const value of row) {
      maxDifference = Math.max(maxDifference, value);
    }
  }

  maxDifference = Math.max(1, maxDifference);

  // Create wall overlays.
  const wallShapes = walls.map((wall) => {
    const [x1, y1, x2, y2] = wall;

    return {
      type: "line" as const,
      xref: "x" as const,
      yref: "y" as const,
      x0: x1,
      y0: y1,
      x1: x2,
      y1: y2,
      line: {
        color: "#111827",
        width: 7,
      },
      layer: "above" as const,
    };
  });

  // Create wall hover traces.
  const wallHoverTraces = walls.map((wall, index) => {
    const [x1, y1, x2, y2, attenuation] = wall;

    return {
      type: "scatter" as const,
      mode: "lines" as const,
      x: [x1, x2],
      y: [y1, y2],
      name: `Wall ${index + 1}`,
      line: {
        color: "rgba(0,0,0,0.01)",
        width: 18,
      },
      hovertemplate:
        `<b>Wall ${index + 1}</b><br>` +
        `Attenuation: ${attenuation} dB<br>` +
        `Start: (${x1}, ${y1})<br>` +
        `End: (${x2}, ${y2})` +
        "<extra></extra>",
    };
  });

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          Signal Difference Map
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Spatial distribution of signal loss caused by campus wall attenuation.
        </p>
      </div>

      <div className="mx-auto w-full max-w-[900px]">
        <Plot
          data={[
            {
              type: "heatmap",
              x: data.xMeters,
              y: data.yMeters,
              z: difference,
              zmin: 0,
              zmax: maxDifference,
              zsmooth: false,
              colorscale: [
                [0, "#16a34a"],
                [0.25, "#84cc16"],
                [0.5, "#facc15"],
                [0.75, "#f97316"],
                [1, "#dc2626"],
              ],
              colorbar: {
                title: { text: "Signal Loss (dB)" },
                thickness: 16,
                len: 0.85,
              },
              hovertemplate:
                "<b>Signal Loss</b><br>" +
                "X: %{x} m<br>" +
                "Y: %{y} m<br>" +
                "Loss: %{z:.2f} dB" +
                "<extra></extra>",
            },

            ...wallHoverTraces,

            {
              type: "scatter" as const,
              mode: "markers" as const,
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
              r: 45,
              t: 20,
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
              scaleanchor: "x",
              scaleratio: 1,
            },
            shapes: wallShapes,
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
            uirevision: `difference-${data.frequencyGHz}-${data.routerX}-${data.routerY}`,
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

      <div className="flex flex-wrap justify-center gap-5 text-xs text-slate-600">
        <span>🟢 Low signal loss</span>
        <span>🟡 Moderate signal loss</span>
        <span>🔴 High signal loss</span>
        <span>⚫ Router position</span>
        <span>⬛ Campus walls</span>
      </div>

      <p className="text-center text-xs text-slate-500">
        Signal loss = Signal Without Walls − Signal With Walls. Hover over the
        map to inspect individual grid points.
      </p>
    </section>
  );
}
