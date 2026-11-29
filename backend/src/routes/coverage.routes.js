import { Router } from "express";
import { readFile } from "node:fs/promises";

const router = Router();

// MATLAB-generated JSON location
const DATA_FILE = new URL("../../data/wifi_coverage.json", import.meta.url);

// Read and validate simulation data
async function loadCoverageData() {
  const fileContent = await readFile(DATA_FILE, "utf8");
  const data = JSON.parse(fileContent);

  const valid =
    Array.isArray(data.xMeters) &&
    Array.isArray(data.yMeters) &&
    Array.isArray(data.signalDbm) &&
    data.signalDbm.length === data.yMeters.length &&
    data.signalDbm.every(
      (row) =>
        Array.isArray(row) &&
        row.length === data.xMeters.length &&
        row.every((value) => Number.isFinite(value)),
    );

  if (!valid) {
    throw new Error("Invalid MATLAB simulation data");
  }

  return data;
}

// Handle loading errors
function handleDataError(error, res) {
  console.error("Simulation error:", error.message);

  const missingFile = error.code === "ENOENT";

  return res.status(missingFile ? 404 : 500).json({
    success: false,
    message: missingFile
      ? "MATLAB simulation JSON file not found"
      : "Unable to load valid simulation data",
  });
}

// GET /api/simulations
router.get("/simulations", async (req, res) => {
  try {
    const data = await loadCoverageData();

    return res.json({
      success: true,
      count: 1,
      simulations: [
        {
          id: "campus-center",
          name: "Campus Center Coverage",
          frequencyGHz: data.frequencyGHz,
          txPowerDbm: data.txPowerDbm,
          routerX: data.routerX,
          routerY: data.routerY,
          coveragePercent: data.coveragePercent,
        },
      ],
    });
  } catch (error) {
    return handleDataError(error, res);
  }
});

// GET /api/coverage
router.get("/coverage", async (req, res) => {
  try {
    const data = await loadCoverageData();

    return res.json({
      success: true,
      data,
    });
  } catch (error) {
    return handleDataError(error, res);
  }
});

export default router;
