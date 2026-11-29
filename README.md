Smart Campus Wi-Fi Coverage and Signal Strength Analyzer
A MATLAB-powered, web-based wireless coverage simulation and analysis platform for a virtual university campus. It estimates received signal power at sampled campus locations, visualizes the results as interactive heatmaps and charts, and compares how router placement and operating frequency affect modeled coverage.
Project status: Functional prototype for the Data Communication Lab demonstration. Core simulation, API integration, scenario comparison, and dashboard visualization have been developed. Obstacle-aware propagation, multi-router analysis, and advanced placement recommendations are planned for later phases.

Important: This is a simulation, not a live Wi-Fi scanner or a validated physical site survey. The displayed results are based on a simplified mathematical propagation model and assumptions documented below.

Table of Contents

- Project Overview
- Problem Statement
- Objectives
- Current Features
- Technology Stack
- How the System Works
- Simulation Methodology
- Available Simulation Scenarios
- Project Structure
- Getting Started
- API Endpoints
- How to Regenerate MATLAB Data
- How to Use the Dashboard
- Testing and Verification
- Limitations
- Future Development
- Academic Information
  Project Overview
  The Smart Campus Wi-Fi Coverage and Signal Strength Analyzer is an educational data communication project that helps users explore wireless signal propagation in a simulated 100 m × 100 m campus.

Users can select a predefined virtual router location and compare 2.4 GHz and 5 GHz Wi-Fi signal coverage. The application displays MATLAB-generated signal-strength matrices using an interactive web dashboard, including heatmaps, distance-versus-signal charts, weak-point insights, and frequency comparisons.

The project combines a numerical simulation layer (MATLAB), a REST API (Express.js), and a web interface (Next.js).
Problem Statement
Wireless network coverage can vary with distance, operating frequency, transmitter location, and the surrounding environment. In a university campus, weak coverage may affect classrooms, laboratories, offices, and other areas.

Before physical deployment, a simplified propagation simulation can help students examine questions such as:

- How does received signal strength change with distance from a router?
- How do different router locations affect coverage within a bounded campus area?
- How does the modeled coverage at 2.4 GHz compare with that at 5 GHz?
- Which sampled campus points fall below a chosen received-power threshold?
- Which tested router position achieves the highest estimated coverage under the same assumptions?
  Objectives

1. Model wireless signal attenuation and received signal power using MATLAB.
2. Generate and compare multiple router-position and frequency scenarios.
3. Visualize signal distribution with interactive coverage heatmaps and line charts.
4. Identify and categorize sampled locations by received signal power.
5. Provide an accessible full-stack dashboard for reviewing and exporting simulation results.
   Current Features
   MATLAB Simulation

- Log-distance path-loss model with a free-space reference loss at 1 meter.
- 2D virtual campus grid with 441 sample points (21 × 21).
- Received signal power calculated for every sampled location.
- 7 predefined router positions × 2 frequencies = 14 scenarios.
- Estimated coverage percentages using the configured −70 dBm threshold.
- JSON export of MATLAB-generated scenario data.
  Interactive Dashboard
- Responsive Next.js dashboard using Tailwind CSS and shadcn/ui.
- Router-placement selection among seven predefined locations.
- 2.4 GHz / 5 GHz frequency selection.
- Interactive Plotly Wi-Fi signal-strength heatmap with a router marker.
- Distance-versus-received-signal chart for frequency comparison.
- Statistics for operating frequency, transmit power, and estimated coverage.
- Weak grid-point counts, percentages, and signal insights.
- Frequency coverage comparison at the same router location.
- Signal-quality grouping into Strong, Semi-Strong, Weak, and Very Weak levels (see illustrative thresholds below).
- Dashboard navigation, scenario refresh, and CSV export of sampled signal data.
  Backend
- Express.js REST API that reads MATLAB-generated JSON datasets.
- API endpoints for the initial simulation and the full scenario collection.
- Individual scenario retrieval by ID.
- Basic input/data validation and API error responses.
- CORS configuration for the local Next.js application.
  Technology Stack
  Layer Technologies Purpose
  Numerical simulation MATLAB / MATLAB Online Path loss, signal strength, coverage, scenario generation
  Frontend Next.js (App Router), React, TypeScript Interactive dashboard
  UI Tailwind CSS, shadcn/ui, Lucide React Responsive styling and interface components
  Charts Plotly.js, react-plotly.js Coverage heatmap and signal plots
  Backend Node.js, Express.js REST API and dataset delivery
  Data exchange JSON Exported MATLAB simulation results
  Reports CSV Grid-level data export from the dashboard
  Development VS Code, Git, GitHub Coding and version control

No database or dedicated Wi-Fi hardware is required for the current prototype.
How the System Works
MATLAB Online / MATLAB scripts
(generate_scenarios.m)
|
| Calculate propagation / coverage
v
coverage_scenarios.json
|
| Read selected scenario
v
Express.js API
(port 5000)
|
| HTTP + JSON
v
Next.js frontend
(port 3000)
|
+-----------+------------+
| | |
Heatmap Analysis Comparison / CSV
Important implementation detail: MATLAB does not run each time a user changes the dashboard selection. MATLAB scenarios are calculated in advance, exported to JSON, and loaded by Express.js. Next.js requests and visualizes the corresponding precomputed scenario.
Example request flow

1. A user selects Near Edge and 5 GHz.
2. Next.js requests GET /api/scenarios/edge-50.
3. Express.js reads the stored scenario from backend/data/coverage_scenarios.json.
4. The API returns router coordinates, frequency, coverage summary, and the signal matrix.
5. The frontend updates the heatmap, charts, and statistics.
   Simulation Methodology
   Campus and Model Parameters
   Parameter Value
   Campus dimensions 100 m × 100 m
   Grid step 5 m
   Sample locations 441 (21 × 21)
   Frequencies 2.4 GHz, 5 GHz
   Transmit power 20 dBm
   Reference distance, d0 1 m
   Assumed path-loss exponent, n 3
   Coverage classification threshold −70 dBm
   Propagation model Log-distance path loss

These parameters are assumptions for an educational model, not values calibrated against measurements from a real campus. The current model does not account for walls, buildings, reflections, antenna patterns, or interference.
Step 1: Distance Calculation
For a router at (xr, yr) and a sampled grid point (x, y), the 2D distance is:
d = sqrt((x - xr)^2 + (y - yr)^2)
Distances smaller than the 1 m reference distance are clamped to 1 m in the current implementation.
Step 2: Reference Free-Space Path Loss
PL(d0) = 20 _ log10(4 _ pi _ d0 _ f / c)
Where f is frequency in Hz and c is the approximate speed of light (3 × 10^8 m/s).
Step 3: Log-Distance Path Loss
PL(d) = PL(d0) + 10 _ n _ log10(d / d0)
Step 4: Received Signal Power
Pr(dBm) = Pt(dBm) - PL(dB)
This simplified link budget assumes no separate antenna gain or additional system-loss terms.
Step 5: Coverage Classification
A sampled point is considered covered when:
Received signal power >= -70 dBm
Estimated grid coverage is:
Coverage (%) = 100 \* (covered grid points / total grid points)
This percentage describes the fraction of sampled grid points above the configured threshold. It must not be presented as a measured physical coverage area or as guaranteed Wi-Fi connectivity.
Four-Level Signal Classification
The dashboard may additionally group signal values using the following project-defined educational thresholds:
Category Received signal power
Strong >= -50 dBm
Semi-Strong >= -60 dBm and < -50 dBm
Weak >= -70 dBm and < -60 dBm
Very Weak < -70 dBm

With the current binary coverage threshold, the first three categories count as covered and the Very Weak category counts as below threshold. These are not universal Wi-Fi quality standards.
Available Simulation Scenarios
Seven virtual router positions are tested at two operating frequencies. Named campus zones are illustrative coordinates, not a surveyed campus floor plan.
Router location Coordinates (x, y) 2.4 GHz scenario ID 5 GHz scenario ID
Campus Center (50, 50) center-24 center-50
Near Edge (10, 50) edge-24 edge-50
Near Corner (10, 10) corner-24 corner-50
Library Zone (35, 65) library-24 library-50
Computer Lab Zone (75, 25) lab-24 lab-50
Admin Zone (55, 85) admin-24 admin-50
Cafeteria Zone (85, 60) cafeteria-24 cafeteria-50

Verified Prototype Results
The following figures were returned by the project's Express.js /api/scenarios endpoint for the current 14 MATLAB-generated datasets:
Router location Coverage at 2.4 GHz Coverage at 5 GHz
Campus Center 62.81% 22.90%
Near Edge 42.18% 17.69%
Near Corner 27.89% 13.38%
Library Zone 56.46% 22.90%
Computer Lab Zone 44.44% 22.90%
Admin Zone 46.03% 19.73%
Cafeteria Zone 44.90% 19.73%

Under these assumptions, Campus Center at 2.4 GHz produced the largest sampled-grid coverage among the tested configurations (62.81%). This does not establish a globally optimal physical router location.

Similar-looking circular heatmaps are expected in this stage because the model is primarily distance-based and does not yet include obstacles.
Project Structure
smart-campus-wifi/
|
|-- frontend/ # Next.js web app
| |-- src/
| | |-- app/
| | | |-- page.tsx # Dashboard and simulation controls
| | | |-- layout.tsx # Root layout and fonts
| | | `-- globals.css              # Global styles
|   |   |-- components/
|   |   |   |-- coverage-heatmap.tsx     # Plotly coverage heatmap
|   |   |   |-- signal-distance-chart.tsx
|   |   |   |-- dashboard-sidebar.tsx
|   |   |   |-- signal-quality-breakdown.tsx  # If added in current UI
|   |   |   `-- ui/ # shadcn/ui components
| | `-- lib/
|   |       |-- coverage.ts             # API helpers and types
|   |       `-- simulation-utils.ts # Coverage insights / CSV export
| |-- .env.local # Local config; not committed
| `-- package.json
|
|-- backend/                            # Express.js REST API
|   |-- src/
|   |   |-- routes/
|   |   |   |-- coverage.routes.js
|   |   |   `-- scenario.routes.js
| | `-- server.js
|   |-- data/
|   |   |-- wifi_coverage.json          # Initial single scenario
|   |   `-- coverage_scenarios.json # 14 precomputed scenarios
| |-- .env # Local config; not committed
| `-- package.json
|
|-- matlab/                             # MATLAB source scripts
|   |-- wifi_coverage.m                 # Initial simulation
|   `-- generate_scenarios.m # Batch scenario generation
|
|-- docs/ # Proposal, screenshots, notes (optional)
|-- .gitignore
`-- README.md
The exact optional component files may differ slightly depending on the current development stage. Keep this tree aligned with the committed files.

Getting Started
Prerequisites

- Node.js and npm (use a version supported by the installed Next.js release).
- Git and VS Code (recommended).
- MATLAB Online or a licensed MATLAB installation only if you want to regenerate simulation data.
- The committed JSON simulation datasets for normal local dashboard usage.

1. Clone or Open the Project
   If the repository is already published, clone its actual GitHub URL:
   git clone <YOUR_REPOSITORY_URL>
   cd smart-campus-wifi-analyzer
   Or simply open the existing smart-campus-wifi folder in VS Code.
2. Start the Express Backend
   Open Terminal 1 in the project root:
   cd backend
   npm install
   Create a file named backend/.env:
   PORT=5000
   FRONTEND_ORIGIN=http://localhost:3000
   Start the API:
   npm run dev
   Expected local address: http://localhost:5000.
3. Start the Next.js Frontend
   Open Terminal 2 in the project root:
   cd frontend
   npm install
   Create a file named frontend/.env.local:
   NEXT_PUBLIC_API_URL=http://localhost:5000
   Start the frontend:
   npm run dev
   Open http://localhost:3000 in the browser.
   Keep both terminals running. A running frontend alone cannot load scenario data when the Express API is stopped.

4. Build Verification
   From the frontend directory:
   npx tsc --noEmit
   npm run build
   If a build error occurs, review the terminal output, missing packages, and frontend/.env.local settings.
   API Endpoints
   Base URL for local development: http://localhost:5000
   Method Endpoint Description
   GET / Basic API welcome message
   GET /api/health API health check
   GET /api/coverage Initial single-scenario coverage dataset
   GET /api/simulations Summary of the original single simulation
   GET /api/scenarios Summary of all available MATLAB scenarios
   GET /api/scenarios/:id Full data for a selected scenario

Examples:
GET http://localhost:5000/api/scenarios
GET http://localhost:5000/api/scenarios/center-24
GET http://localhost:5000/api/scenarios/library-50
GET http://localhost:5000/api/scenarios/cafeteria-24
The full scenario response includes fields similar to:
{
"success": true,
"data": {
"id": "center-24",
"name": "Campus Center - 2.4 GHz",
"project": "Smart Campus Wi-Fi Analyzer",
"model": "Log-distance path loss",
"frequencyGHz": 2.4,
"txPowerDbm": 20,
"routerX": 50,
"routerY": 50,
"xMeters": [0, 5, 10],
"yMeters": [0, 5, 10],
"signalDbm": [[-70, -68, -66]],
"thresholdDbm": -70,
"coveragePercent": 62.81
}
}
Note: The JSON above is a shortened structure example, not the complete response; actual datasets have 21 X coordinates, 21 Y coordinates, and a 21 × 21 signal matrix.
How to Regenerate MATLAB Data
MATLAB source scripts are stored in matlab/, even though they were originally executed in MATLAB Online.

1. Open MATLAB Online at matlab.mathworks.com.
2. Upload or open matlab/generate_scenarios.m.
3. Run the script using MATLAB.
4. Confirm that it reports 14 scenarios.
5. Download the generated coverage_scenarios.json file.
6. Replace backend/data/coverage_scenarios.json with the downloaded output.
7. Refresh or restart the Express API if needed, then reload the dashboard.
   matlab/wifi_coverage.m is the earlier single-scenario simulation script. Its output is stored separately as backend/data/wifi_coverage.json.

No local MATLAB installation is necessary to serve existing JSON results. MATLAB Online is used to generate or update the datasets; Express.js does not execute MATLAB code in the current architecture.
How to Use the Dashboard

1. Launch the Express API and Next.js frontend.
2. Open http://localhost:3000.
3. Choose one of the seven Router Placement options.
4. Switch between 2.4 GHz and 5 GHz.
5. Inspect the coverage heatmap and router marker.
6. Compare coverage percentages and the distance-versus-signal chart.
7. Review weak signal points and additional signal-quality indicators.
8. Use Refresh to reload scenario data or Export CSV to save selected scenario grid values, where those controls are available.
   The CSV includes scenario ID, frequency, grid X/Y coordinates, signal strength, threshold, and covered/weak status.
   Testing and Verification
   Check the Backend
   In PowerShell:
   Invoke-RestMethod "http://localhost:5000/api/health"
   Count Scenarios
   $response = Invoke-RestMethod "http://localhost:5000/api/scenarios"
$response.count
   Expected result:
   14
   Inspect Scenario Coverage
   $response.scenarios |
  Format-Table id, routerX, routerY, frequencyGHz, coveragePercent
Validate the Heatmap Matrix
$result = Invoke-RestMethod "http://localhost:5000/api/scenarios/center-24"
   $result.data.frequencyGHz
$result.data.coveragePercent
   $result.data.signalDbm.Count
   For the initial center / 2.4 GHz scenario, the prototype has returned:
   2.4
   62.81
   21
   The full matrix should have 21 rows with 21 values in each row.
   Frontend Checks

- Router position changes the selected scenario and heatmap.
- Frequency changes the selected scenario and comparison values.
- Heatmap coordinates span the expected 0–100 m campus bounds.
- Weak-point classification is consistent with the −70 dBm threshold.
- Displayed percentages agree with the corresponding MATLAB JSON results.
- CSV contains the expected 441 data rows, plus one header row.
  Limitations
- Precomputed simulations: Changing a dropdown loads stored JSON, not a new MATLAB run.
- Simplified propagation: No explicit building/wall loss, reflection, diffraction, interference, or multipath modeling yet.
- Idealized campus: Locations and zone names are virtual; no actual campus survey or floor plan is used.
- Single router per scenario: Each current dataset models one transmitter.
- Fixed assumptions: Current transmit power, path-loss exponent, and coverage threshold are predetermined.
- Sample-based coverage: Reported percentages represent grid-point classification, not an exact physical coverage area.
- Coverage ≠ data rate: This prototype does not estimate real-world throughput or guarantee connection quality.
- No real-time Wi-Fi monitoring: No physical router, Wi-Fi adapter scan, or RSSI collection is involved.
  Future Development
  The following features are planned, not implemented in the current simulation model:
- [ ] Virtual building and wall layout on the campus map.
- [ ] MATLAB obstacle-aware attenuation model.
- [ ] With vs. without obstacles coverage comparison.
- [ ] Two- or three-router coverage simulation.
- [ ] Multi-router coverage map and gap analysis.
- [ ] Best placement among tested candidates based on selected metrics.
- [ ] More detailed scenario reports and comparison export.
- [ ] Additional validation and sensitivity analysis for model assumptions.
      Academic Information
- Project: Smart Campus Wi-Fi Coverage and Signal Strength Analyzer
- Course: Data Communication Lab
- Course Code: CSE 308
- University: Green University of Bangladesh
- Project Type: MATLAB-based wireless coverage simulation with a Next.js/Express.js dashboard
  Project Team
  Student Student ID
  Waliullah 223015026
  Md. Omaer Kabir Tajim 232002029

Built as a Data Communication Lab project to explore wireless propagation, received signal strength, and coverage planning through numerical simulation and interactive visualization.
