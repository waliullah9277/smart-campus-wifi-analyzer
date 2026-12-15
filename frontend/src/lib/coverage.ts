export type WallData = [
  number, // x1
  number, // y1
  number, // x2
  number, // y2
  number, // attenuationDb
];

export interface CoverageData {
  project: string;
  model: string;

  frequencyGHz: number;
  txPowerDbm: number;

  routerX: number;
  routerY: number;

  xMeters: number[];
  yMeters: number[];

  // Signal data with walls
  signalDbm: number[][];
  thresholdDbm: number;
  coveragePercent: number;

  // Signal data without walls
  signalWithoutWallsDbm?: number[][];
  coverageWithoutWallsPercent?: number;

  // Coverage comparison
  coverageWithWallsPercent?: number;
  coverageReductionPercentagePoints?: number;
  relativeCoverageReductionPercent?: number;

  // Signal difference
  signalDifferenceDb?: number[][];

  // Wall configuration
  walls?: WallData[];
  wallAttenuationDb?: number[][];
  wallsCrossed?: number[][];

  // Wall impact statistics
  affectedGridPoints?: number;
  totalGridPoints?: number;
  affectedGridPercentage?: number;

  maximumWallAttenuationDb?: number;
  averageWallAttenuationDb?: number;

  totalWallCrossings?: number;
  maximumWallsCrossed?: number;
}

export interface ScenarioData extends CoverageData {
  id: string;
  name: string;
}

export interface ScenarioSummary {
  id: string;
  name: string;
  frequencyGHz: number;
  txPowerDbm: number;
  routerX: number;
  routerY: number;
  coveragePercent: number;
}

// API configuration
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// API response types
interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  scenarios?: T;
}

// Reusable API fetch function
async function fetchApi<T>(
  path: string,
  field: "data" | "scenarios",
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: "GET",
    cache: "no-store",
    signal,
  });

  let result: ApiResponse<T>;

  try {
    result = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new Error("Invalid JSON response from server");
  }

  if (!response.ok) {
    throw new Error(
      result.message || `API request failed (${response.status})`,
    );
  }

  if (!result.success) {
    throw new Error(result.message || "API request failed");
  }

  const value = result[field];

  if (value === undefined || value === null) {
    throw new Error(`Invalid API response: missing ${field}`);
  }

  return value;
}

// Get single coverage data
export function getCoverage(signal?: AbortSignal): Promise<CoverageData> {
  return fetchApi<CoverageData>("/api/coverage", "data", signal);
}

// Get all scenario summaries
export function getScenarios(signal?: AbortSignal): Promise<ScenarioSummary[]> {
  return fetchApi<ScenarioSummary[]>("/api/scenarios", "scenarios", signal);
}

// Get individual scenario data
export function getScenario(
  id: string,
  signal?: AbortSignal,
): Promise<ScenarioData> {
  return fetchApi<ScenarioData>(
    `/api/scenarios/${encodeURIComponent(id)}`,
    "data",
    signal,
  );
}
