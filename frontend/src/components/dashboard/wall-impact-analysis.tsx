import type { CoverageData, WallData } from "@/lib/coverage";

interface Props {
  data: CoverageData;
}

interface Stat {
  label: string;
  value: string;
  description: string;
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

function isValidPercentage(value: number | undefined): value is number {
  return (
    value !== undefined && Number.isFinite(value) && value >= 0 && value <= 100
  );
}

function formatNumber(value: number, digits = 2): string {
  return value.toFixed(digits);
}

function clampPercentage(value: number): number {
  return Math.min(100, Math.max(0, value));
}

export default function WallImpactAnalysis({ data }: Props) {
  // Validate main signal matrix.
  const signal = data.signalDbm;

  if (
    !Array.isArray(signal) ||
    signal.length === 0 ||
    !Array.isArray(data.xMeters) ||
    !Array.isArray(data.yMeters) ||
    data.xMeters.length === 0 ||
    data.yMeters.length === 0 ||
    !data.xMeters.every(Number.isFinite) ||
    !data.yMeters.every(Number.isFinite) ||
    !isValidMatrix(signal, data.yMeters.length, data.xMeters.length)
  ) {
    return (
      <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="font-semibold text-amber-900">Wall Impact Analysis</h2>
        <p className="mt-2 text-sm text-amber-800">
          Invalid simulation data. Please check the signal matrix and coordinate
          arrays in your MATLAB-generated JSON.
        </p>
      </section>
    );
  }

  const totalGridPoints = signal.reduce((total, row) => total + row.length, 0);

  const walls = data.walls ?? [];
  const attenuation = data.wallAttenuationDb;
  const crossed = data.wallsCrossed;

  // Validate wall definitions.
  const validWalls = walls.every(
    (wall: WallData) =>
      Array.isArray(wall) &&
      wall.length === 5 &&
      wall.every(Number.isFinite) &&
      wall[4] >= 0,
  );

  if (!validWalls) {
    return (
      <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="font-semibold text-amber-900">Wall Impact Analysis</h2>
        <p className="mt-2 text-sm text-amber-800">
          Invalid wall definitions. Please check the walls field in your
          simulation JSON.
        </p>
      </section>
    );
  }

  // Validate optional attenuation matrix.
  const hasAttenuation =
    attenuation !== undefined &&
    isValidMatrix(attenuation, data.yMeters.length, data.xMeters.length) &&
    attenuation.every((row) => row.every((value) => value >= 0));

  // Validate optional wall-crossing matrix.
  const hasCrossings =
    crossed !== undefined &&
    isValidMatrix(crossed, data.yMeters.length, data.xMeters.length) &&
    crossed.every((row) =>
      row.every((value) => value >= 0 && Number.isInteger(value)),
    );

  // Calculate attenuation statistics.
  let affectedCount = 0;
  let maxAttenuation = 0;
  let attenuationSum = 0;

  if (hasAttenuation) {
    for (const row of attenuation) {
      for (const loss of row) {
        if (loss > 0) {
          affectedCount++;
          attenuationSum += loss;
          maxAttenuation = Math.max(maxAttenuation, loss);
        }
      }
    }
  }

  const averageAttenuation =
    affectedCount > 0 ? attenuationSum / affectedCount : 0;

  const affectedPercentage = hasAttenuation
    ? (affectedCount / totalGridPoints) * 100
    : 0;

  // Calculate wall-crossing statistics.
  let totalWallCrossings = 0;
  let maxWallsCrossed = 0;

  if (hasCrossings) {
    for (const row of crossed) {
      for (const count of row) {
        totalWallCrossings += count;
        maxWallsCrossed = Math.max(maxWallsCrossed, count);
      }
    }
  }

  // Coverage comparison.
  const coverageWithoutWalls = isValidPercentage(
    data.coverageWithoutWallsPercent,
  )
    ? data.coverageWithoutWallsPercent
    : undefined;

  const coverageWithWalls = isValidPercentage(data.coverageWithWallsPercent)
    ? data.coverageWithWallsPercent
    : isValidPercentage(data.coveragePercent)
      ? data.coveragePercent
      : undefined;

  const hasCoverageComparison =
    coverageWithoutWalls !== undefined && coverageWithWalls !== undefined;

  const coverageReduction = hasCoverageComparison
    ? Number.isFinite(data.coverageReductionPercentagePoints)
      ? data.coverageReductionPercentagePoints!
      : coverageWithoutWalls - coverageWithWalls
    : undefined;

  const relativeReduction = hasCoverageComparison
    ? Number.isFinite(data.relativeCoverageReductionPercent)
      ? data.relativeCoverageReductionPercent!
      : coverageWithoutWalls > 0
        ? (coverageReduction! / coverageWithoutWalls) * 100
        : undefined
    : undefined;

  const stats: Stat[] = [
    {
      label: "Total Walls",
      value: walls.length.toString(),
      description: "Walls in campus model",
    },
    {
      label: "Affected Grid Points",
      value: hasAttenuation ? `${affectedCount} / ${totalGridPoints}` : "N/A",
      description: hasAttenuation
        ? `${formatNumber(affectedPercentage, 1)}% of grid points`
        : "Attenuation data unavailable",
    },
    {
      label: "Maximum Attenuation",
      value: hasAttenuation ? `${formatNumber(maxAttenuation)} dB` : "N/A",
      description: "Highest wall-related signal loss",
    },
    {
      label: "Average Attenuation",
      value: hasAttenuation ? `${formatNumber(averageAttenuation)} dB` : "N/A",
      description: "Average across affected points",
    },
    {
      label: "Total Wall Crossings",
      value: hasCrossings ? totalWallCrossings.toString() : "N/A",
      description: "Across all grid points",
    },
    {
      label: "Maximum Walls Crossed",
      value: hasCrossings ? maxWallsCrossed.toString() : "N/A",
      description: "At a single grid point",
    },
  ];

  // Choose a color based on the actual coverage change.
  const reductionColor =
    coverageReduction === undefined
      ? "text-slate-900"
      : coverageReduction > 0
        ? "text-red-600"
        : coverageReduction < 0
          ? "text-emerald-600"
          : "text-slate-900";

  const relativeColor =
    relativeReduction === undefined
      ? "text-slate-900"
      : relativeReduction > 0
        ? "text-red-600"
        : relativeReduction < 0
          ? "text-emerald-600"
          : "text-slate-900";

  return (
    <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          Wall Impact Analysis
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Analysis of signal attenuation caused by campus walls.
        </p>
      </div>

      {/* Coverage Comparison */}
      {hasCoverageComparison && (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-slate-800">
              Coverage Comparison
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Comparison of Wi-Fi coverage before and after applying wall
              attenuation.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Without Walls</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatNumber(coverageWithoutWalls)}%
              </p>
              <p className="mt-1 text-xs text-slate-500">Original coverage</p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm text-slate-500">With Walls</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {formatNumber(coverageWithWalls)}%
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Wall-affected coverage
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Coverage Reduction</p>
              <p className={`mt-2 text-2xl font-bold ${reductionColor}`}>
                {coverageReduction !== undefined
                  ? `${formatNumber(coverageReduction)} pp`
                  : "N/A"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Percentage point difference
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Relative Reduction</p>
              <p className={`mt-2 text-2xl font-bold ${relativeColor}`}>
                {relativeReduction !== undefined
                  ? `${formatNumber(relativeReduction)}%`
                  : "N/A"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Relative to original coverage
              </p>
            </div>
          </div>

          {/* Coverage Bar Comparison */}
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-4">
            <h4 className="mb-4 text-sm font-semibold text-slate-700">
              Visual Coverage Comparison
            </h4>

            <div className="space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    Without Walls
                  </span>
                  <span className="font-semibold text-slate-900">
                    {formatNumber(coverageWithoutWalls)}%
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-blue-500 transition-all"
                    style={{
                      width: `${clampPercentage(coverageWithoutWalls)}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">With Walls</span>
                  <span className="font-semibold text-slate-900">
                    {formatNumber(coverageWithWalls)}%
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{
                      width: `${clampPercentage(coverageWithWalls)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Wall Statistics */}
      <div>
        <h3 className="mb-3 font-semibold text-slate-800">
          Wall Attenuation Statistics
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-slate-100 bg-slate-50 p-4"
            >
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{stat.description}</p>
            </div>
          ))}
        </div>

        {!hasAttenuation && (
          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            Wall attenuation data is unavailable or invalid. Please check the
            wallAttenuationDb field in the simulation JSON.
          </p>
        )}

        {!hasCrossings && (
          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            Wall crossing data is unavailable or invalid. Please check the
            wallsCrossed field in the simulation JSON.
          </p>
        )}
      </div>

      {/* Wall Details */}
      <div>
        <h3 className="mb-3 font-semibold text-slate-800">
          Campus Wall Details
        </h3>

        {walls.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-3">Wall</th>
                  <th className="p-3">Start Point</th>
                  <th className="p-3">End Point</th>
                  <th className="p-3">Attenuation</th>
                </tr>
              </thead>

              <tbody>
                {walls.map((wall, index) => {
                  const [x1, y1, x2, y2, loss] = wall;

                  return (
                    <tr
                      key={`${x1}-${y1}-${x2}-${y2}-${index}`}
                      className="border-t border-slate-100"
                    >
                      <td className="p-3 font-medium">Wall {index + 1}</td>
                      <td className="p-3">
                        ({x1}, {y1})
                      </td>
                      <td className="p-3">
                        ({x2}, {y2})
                      </td>
                      <td className="p-3 font-semibold">{loss} dB</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            No wall data available for this scenario.
          </p>
        )}
      </div>

      {/* Methodology Note */}
      <p className="text-xs text-slate-500">
        Affected grid points are locations where modeled wall attenuation is
        greater than 0 dB. Average attenuation is calculated only across
        affected points. Coverage reduction is expressed in percentage points
        (pp), while relative reduction is expressed as a percentage.
      </p>
    </section>
  );
}
