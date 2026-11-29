import { Router } from "express";
import { readFile } from "node:fs/promises";

const router = Router();

const DATA_FILE = new URL(
  "../../data/coverage_scenarios.json",
  import.meta.url,
);

// Read MATLAB-generated scenarios
async function loadScenarios() {
  const content = await readFile(DATA_FILE, "utf8");
  const scenarios = JSON.parse(content);

  if (!Array.isArray(scenarios) || scenarios.length === 0) {
    throw new Error("Invalid simulation scenarios");
  }

  for (const scenario of scenarios) {
    const valid =
      typeof scenario.id === "string" &&
      Array.isArray(scenario.xMeters) &&
      Array.isArray(scenario.yMeters) &&
      Array.isArray(scenario.signalDbm) &&
      scenario.signalDbm.length === scenario.yMeters.length &&
      scenario.signalDbm.every(
        (row) =>
          Array.isArray(row) &&
          row.length === scenario.xMeters.length &&
          row.every(Number.isFinite),
      );

    if (!valid) {
      throw new Error("Invalid scenario data structure");
    }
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

    return res.json({
      success: true,
      count: summary.length,
      scenarios: summary,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to load simulation scenarios",
    });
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

    return res.json({
      success: true,
      data: selected,
    });
  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to load scenario data",
    });
  }
});

export default router;
