# Portfolio Risk Stress Test Application

Full-stack portfolio risk analysis system with **C# ASP.NET Core API** and **React + TypeScript** frontend.

## Quick Start

### Prerequisites
- .NET 9.0 SDK ([Download](https://dotnet.microsoft.com/download))
- Node.js 18+ ([Download](https://nodejs.org/))

### Installation & Running

```bash
# Install dependencies
cd web && npm install && cd ..

# Start both API and Web
npm run dev
```

**Access:**
- Web UI: http://localhost:5173
- API: http://localhost:5000
- Swagger: http://localhost:5000/swagger

## Overview

Analyzes loan portfolios across 6 countries (GB, US, FR, IT, SG, GR) using the Expected Loss formula:

```
Expected Loss = PD × LGD × Outstanding Amount
```

**Features:**
- Real-time portfolio risk calculations
- Interactive charts and visualizations
- Historical analysis tracking
- SQLite database with full audit trail
- 114 comprehensive tests (100% passing)

## Technology Stack

**Backend:**
- ASP.NET Core 9.0 + C# 13
- Entity Framework Core + SQLite
- Clean Architecture (4 layers)
- xUnit (50+ tests)

**Frontend:**
- React 18 + TypeScript
- Vite
- Vitest (64 tests)
- Recharts

## Project Structure

```
Solution/
├── package.json         # Monorepo scripts
├── api/                 # Backend (.NET)
│   ├── PortfolioRisk.Domain/
│   ├── PortfolioRisk.Core/
│   ├── PortfolioRisk.Infrastructure/
│   ├── PortfolioRisk.Api/
│   └── PortfolioRisk.Core.Tests/
└── web/                 # Frontend (React)
    └── src/
        ├── components/
        ├── hooks/
        ├── services/
        └── utils/
```

## API Endpoints

```http
GET  /api/portfolio-risk/countries        # Get countries
POST /api/portfolio-risk/analyses         # Run analysis
GET  /api/portfolio-risk/analyses         # Get history
GET  /api/portfolio-risk/analyses/{id}    # Get by ID
```

**Example Request:**
```json
{
  "countryPercentageChanges": {
    "GB": -5.12,
    "US": -4.34,
    "FR": -3.87
  }
}
```

## Screenshots

### Default View
![Default View](default-view.png)

### Analysis Results
![View All Runs](view-all-run.png)

## Development

**Backend:**
```bash
cd api/PortfolioRisk.Api
dotnet watch run
```

**Frontend:**
```bash
cd web
npm run dev
```

**Testing:**
```bash
# Backend
cd api && dotnet test

# Frontend
cd web && npm test
```

## Architecture

**Backend (Clean Architecture):**
```
Api → Infrastructure → Core → Domain
```

**Frontend:**
- Component-based architecture
- Custom hooks for state management
- TypeScript strict mode

## License

This is a demonstration project for Portfolio Risk Analysis.
