"use client";

import dynamic from "next/dynamic";
import type { CoverageData, WallData } from "@/lib/coverage";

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

function isValidMatrix(
  matrix: number[][] | undefined,
  rows: number,
  columns: number,
): matrix is number[][] {
  return (
    Array.isArray(matrix) &&
    matrix.length === rows &&
    matrix.every(
      (row) =>
        Array.isArray(row) &&
        row.length === columns &&
        row.every(Number.isFinite),
    )
  );
}

function isValidWalls(walls: WallData[]): boolean {
  return walls.every(
    (wall) =>
      Array.isArray(wall) &&
      wall.length === 5 &&
      wall.every(Number.isFinite) &&
      wall[4] >= 0,
  );
}

export default function CoverageHeatmap({ data }: Props) {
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
      <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="font-semibold text-amber-900">Coverage Heatmap</h2>
        <p className="mt-2 text-sm text-amber-800">
          Invalid campus coordinates. Please check the MATLAB-generated JSON.
        </p>
      </section>
    );
  }

  const rows = data.yMeters.length;
  const columns = data.xMeters.length;

  // Validate the main signal matrix.
  if (!isValidMatrix(data.signalDbm, rows, columns)) {
    return (
      <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="font-semibold text-amber-900">Coverage Heatmap</h2>
        <p className="mt-2 text-sm text-amber-800">
          The main signal matrix is invalid or does not match the campus
          coordinates.
        </p>
      </section>
    );
  }

  // Validate router position.
  if (!Number.isFinite(data.routerX) || !Number.isFinite(data.routerY)) {
    return (
      <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="font-semibold text-amber-900">Coverage Heatmap</h2>
        <p className="mt-2 text-sm text-amber-800">
          Invalid router coordinates in simulation data.
        </p>
      </section>
    );
  }

  const walls = data.walls ?? [];

  if (!isValidWalls(walls)) {
    return (
      <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="font-semibold text-amber-900">Coverage Heatmap</h2>
        <p className="mt-2 text-sm text-amber-800">
          Invalid wall geometry. Please check the walls field in your
          MATLAB-generated JSON.
        </p>
      </section>
    );
  }

  const signalWithoutWalls = data.signalWithoutWallsDbm;

  // Comparison is enabled only when the second matrix is valid.
  const hasComparison =
    signalWithoutWalls !== undefined &&
    isValidMatrix(signalWithoutWalls, rows, columns);

  const xMin = Math.min(...data.xMeters);
  const xMax = Math.max(...data.xMeters);
  const yMin = Math.min(...data.yMeters);
  const yMax = Math.max(...data.yMeters);

  // Campus wall shapes.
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
        width: 9,
      },
      layer: "above" as const,
    };
  });

  // Wall hover information.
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

  // Reusable heatmap renderer.
  const renderHeatmap = (
    signalData: number[][],
    showWalls: boolean,
    title: string,
  ) => {
    const heatmapTrace = {
      type: "heatmap" as const,
      x: data.xMeters,
      y: data.yMeters,
      z: signalData,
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
        thickness: 14,
        len: 0.85,
      },
      hovertemplate:
        "<b>Signal Strength</b><br>" +
        "X: %{x} m<br>" +
        "Y: %{y} m<br>" +
        "Power: %{z:.2f} dBm" +
        "<extra></extra>",
    };

    const routerTrace = {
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
    };

    return (
      <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-4 py-3">
          <h3 className="font-semibold text-slate-800">{title}</h3>

          <p className="mt-1 text-xs text-slate-500">
            {data.frequencyGHz} GHz · Router ({data.routerX}, {data.routerY})
          </p>
        </div>

        <div className="w-full">
          <Plot
            data={[
              heatmapTrace,
              ...(showWalls ? wallHoverTraces : []),
              routerTrace,
            ]}
            layout={{
              autosize: true,
              height: 460,
              margin: {
                l: 60,
                r: 25,
                t: 20,
                b: 55,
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
              shapes: showWalls ? wallShapes : [],
              dragmode: false,
              paper_bgcolor: "rgba(0,0,0,0)",
              plot_bgcolor: "rgba(0,0,0,0)",
              font: {
                family: "Arial, sans-serif",
                size: 11,
                color: "#475569",
              },
              showlegend: false,
              hovermode: "closest",
              uirevision: `${data.frequencyGHz}-${data.routerX}-${data.routerY}-${showWalls}`,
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
              height: "460px",
            }}
            useResizeHandler
          />
        </div>

        <div className="flex flex-wrap justify-center gap-3 px-2 pb-4 text-xs text-slate-600">
          <span>🔴 Weak</span>
          <span>🟡 Moderate</span>
          <span>🟢 Strong</span>
          <span>⚫ Router</span>
          {showWalls && <span>⬛ Walls</span>}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full space-y-5">
      <div>
        <h3 className="text-base font-semibold text-slate-800">
          Signal Strength Comparison
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Compare estimated Wi-Fi signal distribution before and after applying
          campus wall attenuation.
        </p>
      </div>

      {hasComparison && signalWithoutWalls ? (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {renderHeatmap(signalWithoutWalls, false, "Without Walls")}

          {renderHeatmap(data.signalDbm, true, "With Walls")}
        </div>
      ) : (
        <div>
          {renderHeatmap(data.signalDbm, true, "With Walls")}

          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            Without Walls signal data is unavailable or invalid. Please
            regenerate your MATLAB scenario JSON with a valid
            signalWithoutWallsDbm matrix to enable the comparison.
          </p>
        </div>
      )}

      <p className="text-center text-xs text-slate-500">
        MATLAB-generated estimated signal strength (dBm). Both maps use the same
        color scale for direct comparison.
      </p>

      {walls.length > 0 && hasComparison && (
        <p className="text-center text-xs text-slate-500">
          {walls.length} campus walls are displayed on the With Walls map. Hover
          over a wall to see its attenuation value.
        </p>
      )}
    </div>
  );
}
