import type { ScenarioData } from "@/lib/coverage";

export interface WeakLocation {
  x: number;
  y: number;
  signal: number;
}

export interface CoverageMetrics {
  totalPoints: number;
  coveredPoints: number;
  weakPoints: number;
  weakPercent: number;
  averageSignal: number;
  minSignal: number;
  maxSignal: number;
  worstLocations: WeakLocation[];
}

/**
 * Validate simulation data before performing calculations.
 */
function validateSimulationData(data: ScenarioData): void {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid simulation data");
  }

  if (
    !Array.isArray(data.xMeters) ||
    !Array.isArray(data.yMeters) ||
    !Array.isArray(data.signalDbm)
  ) {
    throw new Error("Simulation coordinates or signal matrix are invalid");
  }

  if (
    data.xMeters.length === 0 ||
    data.yMeters.length === 0 ||
    data.signalDbm.length === 0
  ) {
    throw new Error("Simulation matrix is empty");
  }

  if (
    !data.xMeters.every(Number.isFinite) ||
    !data.yMeters.every(Number.isFinite)
  ) {
    throw new Error("Simulation coordinates contain invalid values");
  }

  if (!Number.isFinite(data.thresholdDbm)) {
    throw new Error("Invalid signal threshold");
  }

  if (!Number.isFinite(data.frequencyGHz) || data.frequencyGHz <= 0) {
    throw new Error("Invalid frequency value");
  }

  if (data.signalDbm.length !== data.yMeters.length) {
    throw new Error("Signal matrix row count does not match Y coordinates");
  }

  data.signalDbm.forEach((row, yIndex) => {
    if (!Array.isArray(row) || row.length !== data.xMeters.length) {
      throw new Error(`Invalid signal matrix dimensions at row ${yIndex}`);
    }

    if (!row.every(Number.isFinite)) {
      throw new Error(`Signal matrix contains invalid values at row ${yIndex}`);
    }
  });
}

/**
 * Analyze signal coverage for a selected scenario.
 */
export function analyzeCoverage(data: ScenarioData): CoverageMetrics {
  validateSimulationData(data);

  let totalPoints = 0;
  let coveredPoints = 0;
  let weakPoints = 0;

  let signalSum = 0;
  let minSignal = Infinity;
  let maxSignal = -Infinity;

  const weakLocations: WeakLocation[] = [];

  data.signalDbm.forEach((row, yIndex) => {
    row.forEach((signal, xIndex) => {
      const point: WeakLocation = {
        x: data.xMeters[xIndex],
        y: data.yMeters[yIndex],
        signal,
      };

      totalPoints++;
      signalSum += signal;

      minSignal = Math.min(minSignal, signal);
      maxSignal = Math.max(maxSignal, signal);

      if (signal >= data.thresholdDbm) {
        coveredPoints++;
      } else {
        weakPoints++;
        weakLocations.push(point);
      }
    });
  });

  if (totalPoints === 0) {
    throw new Error("No valid simulation points found");
  }

  const weakPercent = (weakPoints / totalPoints) * 100;
  const averageSignal = signalSum / totalPoints;

  const worstLocations = weakLocations
    .sort((a, b) => a.signal - b.signal)
    .slice(0, 5);

  return {
    totalPoints,
    coveredPoints,
    weakPoints,
    weakPercent,
    averageSignal,
    minSignal,
    maxSignal,
    worstLocations,
  };
}

/**
 * Escape values before adding them to a CSV row.
 */
function escapeCsvValue(value: string | number): string {
  const stringValue = String(value);

  if (/[",\r\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
}

/**
 * Export the current MATLAB simulation as a CSV file.
 */
export function downloadCoverageCsv(data: ScenarioData): void {
  validateSimulationData(data);

  const rows: string[] = [
    [
      "scenario_id",
      "frequency_ghz",
      "x_m",
      "y_m",
      "signal_dbm",
      "threshold_dbm",
      "status",
    ].join(","),
  ];

  data.signalDbm.forEach((row, yIndex) => {
    row.forEach((signal, xIndex) => {
      const status = signal >= data.thresholdDbm ? "Covered" : "Weak";

      const csvRow = [
        data.id,
        data.frequencyGHz,
        data.xMeters[xIndex],
        data.yMeters[yIndex],
        signal,
        data.thresholdDbm,
        status,
      ]
        .map(escapeCsvValue)
        .join(",");

      rows.push(csvRow);
    });
  });

  const content = rows.join("\r\n");

  const blob = new Blob(["\uFEFF", content], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `wifi-coverage-${data.id}.csv`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}
