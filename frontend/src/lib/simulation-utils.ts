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

export function analyzeCoverage(data: ScenarioData): CoverageMetrics {
  const points: WeakLocation[] = [];

  data.signalDbm.forEach((row, yIndex) => {
    row.forEach((signal, xIndex) => {
      points.push({
        x: data.xMeters[xIndex],
        y: data.yMeters[yIndex],
        signal,
      });
    });
  });

  const totalPoints = points.length;

  if (totalPoints === 0) {
    throw new Error("Simulation matrix is empty");
  }

  const weakLocations = points.filter(
    (point) => point.signal < data.thresholdDbm,
  );

  const weakPoints = weakLocations.length;
  const coveredPoints = totalPoints - weakPoints;

  const signals = points.map((point) => point.signal);

  const sum = signals.reduce((total, current) => total + current, 0);

  return {
    totalPoints,
    coveredPoints,
    weakPoints,
    weakPercent: (weakPoints / totalPoints) * 100,
    averageSignal: sum / totalPoints,
    minSignal: Math.min(...signals),
    maxSignal: Math.max(...signals),

    worstLocations: [...weakLocations]
      .sort((a, b) => a.signal - b.signal)
      .slice(0, 5),
  };
}

// Export current MATLAB simulation as CSV
export function downloadCoverageCsv(data: ScenarioData): void {
  const rows: string[] = [
    "scenario_id,frequency_ghz,x_m,y_m,signal_dbm,threshold_dbm,status",
  ];

  // Scenario IDs are fixed values from our application.
  const scenarioId = data.id;

  data.signalDbm.forEach((row, yIndex) => {
    row.forEach((signal, xIndex) => {
      const status = signal >= data.thresholdDbm ? "Covered" : "Weak";

      rows.push(
        [
          scenarioId,
          data.frequencyGHz,
          data.xMeters[xIndex],
          data.yMeters[yIndex],
          signal,
          data.thresholdDbm,
          status,
        ].join(","),
      );
    });
  });

  const content = rows.join("\r\n");

  const blob = new Blob(["\uFEFF", content], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `wifi-coverage-${scenarioId}.csv`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
