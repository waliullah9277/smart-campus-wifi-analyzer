export interface CoverageData {
  project: string;
  model: string;
  frequencyGHz: number;
  txPowerDbm: number;
  routerX: number;
  routerY: number;
  xMeters: number[];
  yMeters: number[];
  signalDbm: number[][];
  thresholdDbm: number;
  coveragePercent: number;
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

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  scenarios?: T;
}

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

  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "API request failed");
  }

  const value = result[field];

  if (value === undefined) {
    throw new Error("Invalid API response");
  }

  return value;
}

// Existing single simulation endpoint
export function getCoverage(signal?: AbortSignal): Promise<CoverageData> {
  return fetchApi<CoverageData>("/api/coverage", "data", signal);
}

// Fetch list of all scenarios
export function getScenarios(signal?: AbortSignal): Promise<ScenarioSummary[]> {
  return fetchApi<ScenarioSummary[]>("/api/scenarios", "scenarios", signal);
}

// Fetch one selected MATLAB scenario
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
