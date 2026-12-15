import { readFile } from "node:fs/promises";

export async function readJsonFile(fileUrl) {
  const content = await readFile(fileUrl, "utf8");
  return JSON.parse(content);
}

export function isValidMatrix(matrix, rows, columns) {
  return (
    Array.isArray(matrix) &&
    matrix.length === rows &&
    matrix.every(
      (row) =>
        Array.isArray(row) &&
        row.length === columns &&
        row.every((value) => Number.isFinite(value)),
    )
  );
}

export function validateSimulation(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return false;
  }

  // Validate coordinates
  if (
    !Array.isArray(data.xMeters) ||
    !Array.isArray(data.yMeters) ||
    data.xMeters.length === 0 ||
    data.yMeters.length === 0 ||
    !data.xMeters.every(Number.isFinite) ||
    !data.yMeters.every(Number.isFinite)
  ) {
    return false;
  }

  const rows = data.yMeters.length;
  const columns = data.xMeters.length;

  // Required signal matrix
  if (!isValidMatrix(data.signalDbm, rows, columns)) {
    return false;
  }

  // Optional matrices
  const optionalMatrices = [
    "signalWithoutWallsDbm",
    "signalDifferenceDb",
    "wallAttenuationDb",
    "wallsCrossed",
  ];

  for (const key of optionalMatrices) {
    if (data[key] !== undefined && !isValidMatrix(data[key], rows, columns)) {
      return false;
    }
  }

  // Validate numeric metadata when provided
  const numericFields = [
    "frequencyGHz",
    "txPowerDbm",
    "routerX",
    "routerY",
    "thresholdDbm",
    "coveragePercent",
    "coverageWithoutWallsPercent",
    "coverageWithWallsPercent",
    "coverageReductionPercentagePoints",
    "relativeCoverageReductionPercent",
    "affectedGridPoints",
    "totalGridPoints",
    "affectedGridPercentage",
    "maximumWallAttenuationDb",
    "averageWallAttenuationDb",
    "totalWallCrossings",
    "maximumWallsCrossed",
  ];

  for (const key of numericFields) {
    if (data[key] !== undefined && !Number.isFinite(data[key])) {
      return false;
    }
  }

  // Validate wall configuration
  if (data.walls !== undefined) {
    if (
      !Array.isArray(data.walls) ||
      !data.walls.every(
        (wall) =>
          Array.isArray(wall) &&
          wall.length === 5 &&
          wall.every(Number.isFinite),
      )
    ) {
      return false;
    }
  }

  return true;
}

export function sendSimulationError(error, res) {
  console.error("Simulation data error:", error.message);

  if (error.code === "ENOENT") {
    return res.status(404).json({
      success: false,
      message: "Simulation JSON file not found",
    });
  }

  if (error instanceof SyntaxError) {
    return res.status(500).json({
      success: false,
      message: "Simulation JSON file contains invalid JSON",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Unable to load valid simulation data",
  });
}
