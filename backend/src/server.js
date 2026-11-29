import "dotenv/config";
import express from "express";
import cors from "cors";
import coverageRoutes from "./routes/coverage.routes.js";
import scenarioRoutes from "./routes/scenario.routes.js";

const app = express();

const PORT = process.env.PORT || 5000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:3000";

// Middleware
app.use(cors({ origin: FRONTEND_ORIGIN }));
app.use(express.json());

app.use("/api", coverageRoutes);
app.use("/api", scenarioRoutes);

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    message: "Smart Campus Wi-Fi Analyzer API",
    status: "running",
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Backend is running successfully",
  });
});

// Simulation routes
app.use("/api", coverageRoutes);

// Unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
