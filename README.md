
# 📡 Smart Campus Wi-Fi Coverage and Signal Strength Analyzer

A MATLAB-powered, full-stack web application for simulating, analyzing, and visualizing wireless network coverage in a virtual university campus.

The system uses **MATLAB for wireless signal calculations**, **Express.js for REST API services**, and **Next.js for interactive visualization and analysis**.

> **Project Status:** Functional Prototype (Development in Progress)
>
> **Course:** Data Communication Lab (CSE 308)
>
> **University:** Green University of Bangladesh

---

## 📋 Table of Contents

1. [Project Overview](#-project-overview)
2. [Problem Statement](#-problem-statement)
3. [Project Objectives](#-project-objectives)
4. [Key Features](#-key-features)
5. [Technology Stack](#-technology-stack)
6. [System Architecture](#-system-architecture)
7. [Simulation Methodology](#-simulation-methodology)
8. [Simulation Scenarios](#-simulation-scenarios)
9. [Project Structure](#-project-structure)
10. [Installation and Setup](#-installation-and-setup)
11. [API Documentation](#-api-documentation)
12. [MATLAB Integration](#-matlab-integration)
13. [Application Workflow](#-application-workflow)
14. [Testing](#-testing)
15. [Current Limitations](#-current-limitations)
16. [Future Development](#-future-development)
17. [Project Team](#-project-team)

---

## 🎯 Project Overview

**Smart Campus Wi-Fi Coverage and Signal Strength Analyzer** is a web-based wireless network simulation and analysis platform.

The project is designed to demonstrate how router placement, transmission frequency, and distance affect wireless signal strength and network coverage within a university campus.

The application uses MATLAB to simulate wireless signal propagation using the Log-Distance Path Loss Model.

The simulation results are exported in JSON format and delivered through an Express.js REST API to an interactive Next.js dashboard.

Users can explore different router locations, compare operating frequencies, visualize coverage heatmaps, and identify potential weak signal areas.

### Project Highlights

- MATLAB-based wireless signal simulation
- Interactive campus Wi-Fi coverage visualization
- Seven predefined router placement locations
- 2.4 GHz and 5 GHz frequency comparison
- Four-level signal quality classification
- Distance vs. signal strength analysis
- Weak signal zone identification
- Express.js REST API integration
- Responsive Next.js dashboard
- MATLAB-generated JSON datasets
- Coverage statistics and CSV reporting

**Note:** This project uses mathematical simulation rather than real-time Wi-Fi measurements. The results represent estimated signal strength under predefined model assumptions.

---

## ❗ Problem Statement

Wireless connectivity plays an important role in modern universities.

Students, teachers, and administrative staff depend on Wi-Fi networks for learning, research, communication, and academic activities.

However, Wi-Fi signal strength is not uniform across an entire campus.

Signal coverage can be affected by several factors, including:

- Distance between transmitter and receiver
- Operating frequency
- Router placement
- Signal attenuation
- Environmental obstacles
- Transmission power

Poor router placement may result in weak signal areas and inefficient network coverage.

Therefore, understanding wireless signal propagation before installing networking equipment can support preliminary network planning.

This project provides a simulation-based environment for studying these factors without requiring physical networking hardware.

---

## 🎯 Project Objectives

The main objectives of this project are:

1. To simulate wireless signal propagation using MATLAB.

2. To calculate path loss and received signal strength at different campus locations.

3. To analyze how router placement and operating frequency affect estimated Wi-Fi coverage.

4. To develop an interactive web dashboard for visualizing simulation results.

5. To identify weak signal areas and compare different wireless network configurations.

6. To demonstrate practical Data Communication concepts through mathematical simulation and graphical analysis.

---

## ✨ Key Features

### 1. MATLAB-Based Wireless Simulation

The system uses MATLAB to calculate wireless signal strength across a simulated campus.

**Features:**

- Log-Distance Path Loss Model
- Reference Free-Space Path Loss calculation
- Distance calculation
- Received signal power calculation
- Coverage percentage estimation
- Signal strength matrix generation
- JSON data export

The simulation operates on a virtual campus measuring **100m × 100m**.

The campus is divided into a grid of **21 × 21 = 441 sample points**.

MATLAB calculates the estimated received signal strength at every grid point.

### 2. Interactive Wi-Fi Coverage Heatmap

The application provides a graphical heatmap to visualize wireless signal distribution.

**Features:**

- Two-dimensional campus coverage map
- Signal strength visualization
- Router position marker
- Signal strength color scale
- Hover-based signal information
- Dynamic scenario visualization

The heatmap is generated using Plotly.js from MATLAB-calculated data.

### 3. Router Placement Comparison

Users can compare different router positions inside the virtual campus.

**Available Router Locations:**

| Router Location | X Coordinate | Y Coordinate |
|---|---:|---:|
| Campus Center | 50 | 50 |
| Near Edge | 10 | 50 |
| Near Corner | 10 | 10 |
| Library Zone | 35 | 65 |
| Computer Lab Zone | 75 | 25 |
| Admin Zone | 55 | 85 |
| Cafeteria Zone | 85 | 60 |

These locations are predefined virtual positions, not actual surveyed university building coordinates.

Each router location has separate MATLAB-generated signal coverage data.

### 4. Frequency Comparison

The application supports two operating frequencies:

- **2.4 GHz**
- **5 GHz**

Users can compare estimated wireless coverage at both frequencies under the same router position and transmission power.

The system displays:

- Coverage percentage
- Signal strength distribution
- Distance vs. signal strength
- Frequency comparison graphs
- Weak signal statistics

### 5. Signal Quality Classification

The system supports four signal-strength categories based on received power in dBm.

| Signal Category | Received Signal Power | Indicator |
|---|---|---|
| Strong | ≥ -50 dBm | Green |
| Semi-Strong | -60 to < -50 dBm | Light Green |
| Weak | -70 to < -60 dBm | Yellow |
| Very Weak | < -70 dBm | Red |

These are project-defined educational thresholds rather than universal Wi-Fi signal quality standards.

The classification helps users understand the distribution of different signal levels within the simulated campus.

### 6. Distance vs. Signal Strength Analysis

The dashboard includes a graphical comparison of received signal strength against distance.

**Features:**

- Distance-based signal visualization
- 2.4 GHz vs. 5 GHz comparison
- Received power in dBm
- Coverage threshold reference
- MATLAB-generated signal data analysis

This feature demonstrates the effect of distance on wireless signal propagation.

### 7. Weak Signal Zone Analysis

The system identifies sampled locations where received signal power falls below the configured coverage threshold.

**Current Threshold: -70 dBm**

A location is classified as covered when:

Received Signal Power ≥ -70 dBm

A location is classified as below the coverage threshold when:

Received Signal Power < -70 dBm

The dashboard can display:

- Covered grid points
- Weak grid points
- Weak signal percentage
- Minimum signal strength
- Maximum signal strength
- Average signal strength
- Weakest sampled locations

### 8. Interactive Dashboard

The frontend is developed using Next.js, TypeScript, Tailwind CSS, and shadcn/ui.

**Dashboard Components:**

- Responsive navigation
- Simulation controls
- Router placement selector
- Frequency selector
- Statistics cards
- Interactive coverage heatmap
- Signal analysis charts
- Coverage comparison
- Signal quality distribution
- Weak signal analysis
- Simulation information

### 9. CSV Data Export

The reporting module allows users to export selected simulation data into CSV format.

The exported dataset contains:

- Scenario ID
- Operating frequency
- X coordinate
- Y coordinate
- Received signal strength
- Coverage threshold
- Signal status

This makes it possible to inspect the numerical simulation results outside the dashboard.

---

## 🛠 Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | Next.js | Web application |
| Language | TypeScript | Type-safe development |
| UI Framework | React | Interactive components |
| Styling | Tailwind CSS | Responsive design |
| UI Components | shadcn/ui | Dashboard components |
| Icons | Lucide React | Interface icons |
| Visualization | Plotly.js | Heatmaps and charts |
| Backend | Node.js | Server runtime |
| API Framework | Express.js | REST API development |
| Simulation | MATLAB Online | Wireless calculations |
| Data Format | JSON | Simulation data storage |
| Reporting | CSV | Data export |
| Version Control | Git & GitHub | Source management |
| Code Editor | VS Code | Development environment |

No physical wireless networking devices or database server are required for the current prototype.

---

## 🏗 System Architecture

The application follows a simulation-based full-stack architecture.

```text
                   MATLAB Online
                         |
                         |
              Wireless Signal Simulation
                         |
                         |
                 JSON Data Export
                         |
                         v
           +--------------------------+
           | MATLAB Simulation Data   |
           | coverage_scenarios.json  |
           +--------------------------+
                         |
                         |
                         v
           +--------------------------+
           | Express.js Backend       |
           | REST API                 |
           | Port: 5000               |
           +--------------------------+
                         |
                         |
                   HTTP / JSON
                         |
                         v
           +--------------------------+
           | Next.js Frontend         |
           | Interactive Dashboard    |
           | Port: 3000               |
           +--------------------------+
                         |
             +-----------+-----------+
             |           |           |
             v           v           v
          Heatmap     Analysis    Comparison
             |           |           |
             +-----------+-----------+
                         |
                         v
               Visualization Result
```

### Architecture Explanation

**MATLAB**

Performs mathematical calculations and generates wireless coverage simulation datasets.

**JSON**

Stores precomputed simulation results.

**Express.js**

Loads the JSON datasets and provides REST API endpoints.

**Next.js**

Fetches API responses and presents the results through interactive dashboard components.

**Plotly.js**

Visualizes signal strength matrices using heatmaps and charts.

### Important Note

MATLAB simulations are generated in advance.

Changing a router position or frequency in the dashboard does not execute MATLAB again.

Instead, the frontend requests the corresponding precomputed simulation data from the Express API.

---

## 📐 Simulation Methodology

### 1. Campus Configuration

The virtual campus uses the following parameters:

| Parameter | Value |
|---|---|
| Campus Width | 100 meters |
| Campus Height | 100 meters |
| Grid Interval | 5 meters |
| Total Grid Points | 441 |
| Operating Frequencies | 2.4 GHz, 5 GHz |
| Transmission Power | 20 dBm |
| Reference Distance | 1 meter |
| Path Loss Exponent | 3 |
| Coverage Threshold | -70 dBm |

These parameters are assumed for educational simulation purposes.

### 2. Distance Calculation

The distance between a router and a receiver is calculated using the Euclidean distance formula.

```text
d = sqrt((x - xr)^2 + (y - yr)^2)
```

Where:

- `d` = Distance between router and receiver
- `x, y` = Receiver coordinates
- `xr, yr` = Router coordinates

### 3. Reference Free-Space Path Loss

The reference free-space path loss is calculated using:

```text
PL(d0) = 20 × log10(4 × pi × d0 × f / c)
```

Where:

- `PL(d0)` = Reference path loss
- `d0` = Reference distance
- `f` = Frequency in Hz
- `c` = Speed of light

### 4. Log-Distance Path Loss Model

The project uses the Log-Distance Path Loss Model.

```text
PL(d) = PL(d0) + 10 × n × log10(d / d0)
```

Where:

- `PL(d)` = Path loss at distance d
- `PL(d0)` = Reference path loss
- `n` = Path loss exponent
- `d` = Distance
- `d0` = Reference distance

### 5. Received Signal Strength

Received signal power is estimated using:

```text
Pr = Pt - PL
```

Where:

- `Pr` = Received signal power (dBm)
- `Pt` = Transmitted power (dBm)
- `PL` = Path loss (dB)

The current simplified calculation does not include separate antenna gain or obstacle-loss terms.

### 6. Coverage Percentage

Coverage percentage is calculated by counting sampled grid points that meet the signal threshold.

```text
Coverage (%) =
    (Covered Grid Points / Total Grid Points) × 100
```

For example:

```text
Total Grid Points   = 441
Covered Grid Points = 277

Coverage = (277 / 441) × 100
         = 62.81%
```

The percentage represents sampled grid coverage under the chosen model, not a physical site-survey measurement.

---

## 📊 Simulation Scenarios

Currently, the system contains:

- **7 Router Placement Locations**
- **2 Operating Frequencies**
- **14 MATLAB Simulation Scenarios**

### Verified Simulation Results

| Router Position | 2.4 GHz Coverage | 5 GHz Coverage |
|---|---:|---:|
| Campus Center | 62.81% | 22.90% |
| Near Edge | 42.18% | 17.69% |
| Near Corner | 27.89% | 13.38% |
| Library Zone | 56.46% | 22.90% |
| Computer Lab | 44.44% | 22.90% |
| Admin Zone | 46.03% | 19.73% |
| Cafeteria Zone | 44.90% | 19.73% |

These results were obtained from the MATLAB-generated datasets served by the Express API.

### Observations

1. Campus Center at 2.4 GHz provides the highest estimated sampled-grid coverage among the tested configurations.

2. Router placement significantly affects the amount of coverage inside the virtual campus boundary.

3. Under the selected propagation model, 2.4 GHz generally provides higher estimated received signal power than 5 GHz at the same distance.

4. Some locations produce identical coverage percentages because the grid-based simulation may classify the same number of points as covered.

5. The current model produces mostly circular coverage patterns because building obstacles and wall attenuation have not yet been included.

### Best Observed Configuration

```text
Router Position : Campus Center
Coordinates     : (50, 50)
Frequency       : 2.4 GHz
Transmit Power  : 20 dBm
Coverage        : 62.81%
```

This is the best result among the currently tested scenarios, not a globally optimized real-world router placement.

---

## 📁 Project Structure

```text
smart-campus-wifi/
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx
│   │   │   ├── layout.tsx
│   │   │   └── globals.css
│   │   │
│   │   ├── components/
│   │   │   ├── coverage-heatmap.tsx
│   │   │   ├── signal-distance-chart.tsx
│   │   │   ├── dashboard-sidebar.tsx
│   │   │   ├── signal-quality-breakdown.tsx
│   │   │   └── ui/
│   │   │
│   │   └── lib/
│   │       ├── coverage.ts
│   │       └── simulation-utils.ts
│   │
│   ├── public/
│   ├── package.json
│   └── package-lock.json
│
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── coverage.routes.js
│   │   │   └── scenario.routes.js
│   │   │
│   │   └── server.js
│   │
│   ├── data/
│   │   ├── wifi_coverage.json
│   │   └── coverage_scenarios.json
│   │
│   ├── .env
│   ├── package.json
│   └── package-lock.json
│
├── matlab/
│   ├── wifi_coverage.m
│   └── generate_scenarios.m
│
├── docs/
│
├── .gitignore
└── README.md
```

The `signal-quality-breakdown.tsx` component is included when the four-level signal classification feature has been added to the frontend.

Local environment files such as `.env` and `.env.local` should not be committed to GitHub.

---

## 🚀 Installation and Setup

### Prerequisites

Make sure the following tools are available:

- Node.js
- npm
- Visual Studio Code
- Git
- Modern web browser

MATLAB Online is required only when generating or updating simulation datasets.

### Step 1: Clone the Repository

```bash
git clone https://github.com/waliullah9277/smart-campus-wifi-analyzer.git

cd smart-campus-wifi-analyzer
```

Replace the repository URL if the final GitHub repository name is different.

### Step 2: Backend Setup

Open a terminal and navigate to the backend directory.

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
PORT=5000
FRONTEND_ORIGIN=http://localhost:3000
```

Start the Express development server:

```bash
npm run dev
```

Expected server address:

```text
http://localhost:5000
```

### Step 3: Frontend Setup

Open another terminal and navigate to the frontend directory.

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Start the Next.js development server:

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

**Important:** Both frontend and backend servers must be running for the dashboard to load simulation data.

### Step 4: Production Build Check

From the frontend directory:

```bash
npx tsc --noEmit
npm run build
```

These commands check TypeScript compatibility and the Next.js production build.

---

## 🌐 API Documentation

The backend uses Express.js REST API.

**Base URL:**

```text
http://localhost:5000
```

### Available Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome message |
| GET | `/api/health` | Server health check |
| GET | `/api/coverage` | Initial coverage simulation |
| GET | `/api/simulations` | Initial simulation summary |
| GET | `/api/scenarios` | List available scenarios |
| GET | `/api/scenarios/:id` | Retrieve a specific scenario |

### Example API Requests

Get all simulation scenarios:

```http
GET http://localhost:5000/api/scenarios
```

Get the Campus Center 2.4 GHz scenario:

```http
GET http://localhost:5000/api/scenarios/center-24
```

Get the Library 5 GHz scenario:

```http
GET http://localhost:5000/api/scenarios/library-50
```

Get the Cafeteria 2.4 GHz scenario:

```http
GET http://localhost:5000/api/scenarios/cafeteria-24
```

### Example JSON Response Structure

```json
{
  "success": true,
  "data": {
    "id": "center-24",
    "name": "Campus Center - 2.4 GHz",
    "frequencyGHz": 2.4,
    "txPowerDbm": 20,
    "routerX": 50,
    "routerY": 50,
    "thresholdDbm": -70,
    "coveragePercent": 62.81
  }
}
```

This is a shortened response example.

The actual response also includes:

- X-axis coordinates
- Y-axis coordinates
- Signal strength matrix
- Simulation model information

---

## 🔬 MATLAB Integration

The project uses MATLAB Online for the core wireless signal calculations.

### MATLAB Source Files

| File | Description |
|---|---|
| `wifi_coverage.m` | Initial single-router coverage simulation |
| `generate_scenarios.m` | Generates multiple router placement and frequency scenarios |

### How MATLAB Is Used

1. Configure the virtual campus dimensions.
2. Define router coordinates.
3. Select operating frequencies.
4. Calculate router-to-receiver distances.
5. Calculate path loss.
6. Calculate received signal power.
7. Determine coverage based on the threshold.
8. Generate signal strength matrices.
9. Export the results in JSON format.

### Generate Simulation Data

Open MATLAB Online:

https://matlab.mathworks.com/

Upload the MATLAB script:

```text
matlab/generate_scenarios.m
```

Run the script.

The script generates:

```text
coverage_scenarios.json
```

Download the generated JSON file and place it in:

```text
backend/data/coverage_scenarios.json
```

The Express backend will load the updated dataset.

### Why MATLAB Source Code Is Included

MATLAB code is stored in the repository to make the simulation process understandable and reproducible.

The source code documents how the numerical results were generated.

The Next.js application does not directly execute MATLAB code.

---

## 🔄 Application Workflow

### Scenario Selection Workflow

```text
User Opens Dashboard
          |
          v
Select Router Location
          |
          v
Select Frequency
          |
          v
Next.js Sends API Request
          |
          v
Express.js Loads JSON Data
          |
          v
API Returns Selected Scenario
          |
          v
Next.js Updates Dashboard
          |
          v
Display Heatmap and Analysis
```

### Example

Suppose a user selects:

```text
Router: Near Edge
Frequency: 5 GHz
```

The frontend requests:

```http
GET /api/scenarios/edge-50
```

Express.js retrieves the corresponding data from the MATLAB-generated JSON dataset.

The dashboard then displays:

- Router coordinates
- Frequency
- Received signal strength
- Estimated coverage percentage
- Coverage heatmap
- Weak signal information
- Distance vs. signal strength graph

---

## 🧪 Testing

### Test 1: Backend Health Check

Open PowerShell:

```powershell
Invoke-RestMethod "http://localhost:5000/api/health"
```

The API should return a successful response.

### Test 2: Scenario Count

```powershell
$response = Invoke-RestMethod "http://localhost:5000/api/scenarios"

$response.count
```

Expected result:

```text
14
```

### Test 3: Scenario Verification

```powershell
$response.scenarios |
    Format-Table id, routerX, routerY, frequencyGHz, coveragePercent
```

This displays all available scenarios.

### Test 4: Coverage Matrix Verification

```powershell
$result = Invoke-RestMethod "http://localhost:5000/api/scenarios/center-24"

$result.data.frequencyGHz
$result.data.coveragePercent
$result.data.signalDbm.Count
```

Expected result:

```text
2.4
62.81
21
```

### Test 5: Frontend Verification

Check the following:

- Dashboard loads successfully
- Router placement selector works
- Frequency selector works
- Heatmap changes according to the selected scenario
- Coverage percentage updates correctly
- Signal comparison charts display
- Weak signal information is calculated correctly

For the reporting interface, also verify that CSV export generates the expected grid values.

---

## ⚠️ Current Limitations

The current prototype has several limitations.

### 1. Precomputed Simulation Data

MATLAB simulations are generated beforehand.

Changing dashboard controls loads existing JSON data rather than executing MATLAB in real time.

### 2. Simplified Wireless Propagation Model

The current implementation uses a distance-based propagation model.

It does not yet simulate detailed environmental factors such as:

- Building walls
- Different wall materials
- Signal reflection
- Multipath fading
- Interference
- Antenna directionality

### 3. No Physical Wi-Fi Measurements

The system does not collect real Wi-Fi signal measurements from routers or connected devices.

### 4. Single-Router Simulation

Each current scenario represents one virtual router.

Multiple-router signal coverage is planned for future development.

### 5. Fixed Simulation Parameters

Transmission power, coverage threshold, and propagation assumptions are predefined in the current MATLAB scripts.

### 6. Educational Coverage Estimates

Coverage percentages are based on sampled grid points.

They should not be interpreted as guaranteed real-world network availability or performance.

---

## 🚧 Future Development

The following features are planned for upcoming development phases.

### Phase 7: Virtual Campus Environment

- [ ] Interactive campus layout
- [ ] Building and wall representation
- [ ] Virtual obstacles
- [ ] Obstacle-aware signal propagation
- [ ] Wall attenuation calculation using MATLAB

### Phase 8: Advanced Wireless Simulation

- [ ] Multiple-router coverage simulation
- [ ] Combined signal coverage analysis
- [ ] With vs. without obstacles comparison
- [ ] Advanced signal distribution visualization

### Phase 9: Router Placement Analysis

- [ ] Router placement comparison across predefined candidates
- [ ] Best placement recommendation among tested locations
- [ ] Coverage improvement analysis
- [ ] Weak-zone reduction comparison

### Phase 10: Reporting and Finalization

- [ ] Advanced simulation reports
- [ ] Detailed frequency comparison
- [ ] Improved graphical analysis
- [ ] Project documentation
- [ ] Final testing and validation
- [ ] Final academic presentation

---

## 👥 Project Team

**Green University of Bangladesh**

**Department:** Computer Science and Engineering

**Course:** Data Communication Lab

**Course Code:** CSE 308

| Name | Student ID |
|---|---|
| Waliullah | 223015026 |
| Md. Omaer Kabir Tajim | 232002029 |

---

## 📚 Academic Purpose

This project is developed as part of the Data Communication Lab course.

The main academic focus is to demonstrate fundamental wireless communication concepts, including:

- Wireless Signal Propagation
- Signal Attenuation
- Log-Distance Path Loss Model
- Received Signal Strength
- Operating Frequency Comparison
- Wireless Coverage Analysis
- Router Placement Planning

The application combines theoretical wireless communication concepts with practical numerical simulation, REST API development, and interactive web visualization.

---

## 📝 Conclusion

The **Smart Campus Wi-Fi Coverage and Signal Strength Analyzer** demonstrates how mathematical wireless propagation models can be integrated with modern web technologies to create an interactive network coverage analysis platform.

By combining MATLAB simulation, Express.js REST API services, and a Next.js dashboard, the project allows users to explore how router placement, operating frequency, and distance affect estimated signal strength and wireless coverage.

The current prototype provides the foundation for more advanced network planning features, including obstacle-aware propagation, multiple-router coverage, and router placement analysis.

---

**Developed for Data Communication Lab — Green University of Bangladesh.**
