import { Router } from "express";

import {
  readJsonFile,
  validateSimulation,
  sendSimulationError,
} from "../utils/simulation-validator.js";

const router = Router();

// MATLAB-generated JSON location
const DATA_FILE = new URL("../../data/wifi_coverage.json", import.meta.url);

// Load and validate coverage data
async function loadCoverageData() {
  const data = await readJsonFile(DATA_FILE);

  if (!validateSimulation(data)) {
    throw new Error("Invalid MATLAB coverage data");
  }

  return data;
}

// GET /api/simulations
router.get("/simulations", async (req, res) => {
  try {
    const data = await loadCoverageData();

    return res.status(200).json({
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
    return sendSimulationError(error, res);
  }
});

// GET /api/coverage
router.get("/coverage", async (req, res) => {
  try {
    const data = await loadCoverageData();

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    return sendSimulationError(error, res);
  }
});

export default router;
