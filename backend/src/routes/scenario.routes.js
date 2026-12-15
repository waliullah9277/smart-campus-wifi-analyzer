import { Router } from "express";

import {
  readJsonFile,
  validateSimulation,
  sendSimulationError,
} from "../utils/simulation-validator.js";

const router = Router();

// MATLAB-generated scenarios JSON
const DATA_FILE = new URL(
  "../../data/coverage_scenarios.json",
  import.meta.url,
);

// Load and validate all scenarios
async function loadScenarios() {
  const scenarios = await readJsonFile(DATA_FILE);

  if (!Array.isArray(scenarios) || scenarios.length === 0) {
    throw new Error("Invalid simulation scenarios");
  }

  const scenarioIds = new Set();

  for (const scenario of scenarios) {
    if (
      typeof scenario.id !== "string" ||
      scenario.id.trim() === "" ||
      scenarioIds.has(scenario.id) ||
      typeof scenario.name !== "string" ||
      !validateSimulation(scenario)
    ) {
      throw new Error("Invalid scenario data structure");
    }

    scenarioIds.add(scenario.id);
  }

  return scenarios;
}

// GET /api/scenarios
router.get("/scenarios", async (req, res) => {
  try {
    const scenarios = await loadScenarios();

    const summary = scenarios.map((item) => ({
      id: item.id,
      name: item.name,
      frequencyGHz: item.frequencyGHz,
      txPowerDbm: item.txPowerDbm,
      routerX: item.routerX,
      routerY: item.routerY,
      coveragePercent: item.coveragePercent,
    }));

    return res.status(200).json({
      success: true,
      count: summary.length,
      scenarios: summary,
    });
  } catch (error) {
    return sendSimulationError(error, res);
  }
});

// GET /api/scenarios/:id
router.get("/scenarios/:id", async (req, res) => {
  try {
    const scenarios = await loadScenarios();

    const selected = scenarios.find((item) => item.id === req.params.id);

    if (!selected) {
      return res.status(404).json({
        success: false,
        message: "Scenario not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: selected,
    });
  } catch (error) {
    return sendSimulationError(error, res);
  }
});

export default router;
