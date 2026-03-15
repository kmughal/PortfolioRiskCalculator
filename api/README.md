# Portfolio Risk Analysis System

ASP.NET Core application for portfolio stress testing based on country-specific house price changes. Built with Clean Architecture principles.

## Overview

- Analyzes loan portfolios across multiple countries (GB, US, FR, IT, SG, GR)
- Calculates Expected Loss using: `PD × LGD × Outstanding Amount`
- SQLite database with full audit history
- Modern web interface with real-time results

## Architecture

```
┌────────────────────────────────────────┐
│    PortfolioRisk.Api (Presentation)    │
└───────────┬────────────────────────────┘
            │ depends on
    ┌───────┴───────┐
    ▼               ▼
┌─────────┐   ┌──────────────┐
│  Core   │◄──│Infrastructure│
│(Business│   │(Data Access) │
└────┬────┘   └──────┬───────┘
     │ depends on    │
     ▼               ▼
┌──────────────────────────┐
│   Domain (Models)        │
│ No external dependencies │
└──────────────────────────┘
```

**Dependency Flow**: Api → Infrastructure → Core → Domain

### Layers

**Domain** - Pure domain models (Portfolio, Loan, Rating, DTOs)
**Core** - Business logic and interfaces (Calculator, Service, Repository interfaces)
**Infrastructure** - Data access implementations (EF Core, CSV parsing)
**Api** - REST API and web interface

## Technology Stack

- ASP.NET Core 9.0 with C# 13
- SQLite with Entity Framework Core 9.0
- xUnit, Moq, Shouldly (Testing)
- Vanilla JavaScript (Frontend)
- Clean Architecture + SOLID principles

## Getting Started

### Prerequisites
- .NET 9.0 SDK

### Run the Application

```bash
cd PortfolioRisk.Api
dotnet run
```

Access at: [http://localhost:5000](http://localhost:5000)

API Documentation: [http://localhost:5000/swagger](http://localhost:5000/swagger)

### Run Tests

```bash
dotnet test
```

With coverage:
```bash
dotnet test /p:CollectCoverage=true
```

## API Endpoints

### Get Countries
```http
GET /api/portfolio-risk/countries
```

### Create Analysis
```http
POST /api/portfolio-risk/analyses
Content-Type: application/json

{
  "countryPercentageChanges": {
    "GB": -5.12,
    "US": -4.34,
    "FR": -3.87
  }
}
```

### Get Analysis History
```http
GET /api/portfolio-risk/analyses
```

### Get Analysis by ID
```http
GET /api/portfolio-risk/analyses/{id}
```

## Calculation Methodology

### Expected Loss Formula
```
Expected Loss = PD × LGD × Outstanding Amount
```

**Step-by-Step:**

1. **Scenario Collateral Value** = `Collateral Value × (1 + % Change / 100)`
2. **Recovery Rate (RR)** = `Scenario Collateral Value / Outstanding Amount`
3. **Loss Given Default (LGD)** = `max(1 - RR, 0)`
4. **Expected Loss** = `(PD / 100) × LGD × Outstanding Amount`

**Data Sources:**
- PD from `ratings.csv`
- Collateral & Outstanding from `loans.csv`
- % Change from user input

## Project Structure

```
PortfolioRiskApp/
├── PortfolioRisk.Domain/          # Domain models (no dependencies)
│   └── Models/
├── PortfolioRisk.Core/            # Business logic
│   └── Services/
├── PortfolioRisk.Infrastructure/  # Data access
│   ├── Data/
│   ├── Entities/
│   ├── Repositories/
│   └── Services/
├── PortfolioRisk.Api/             # REST API & UI
│   ├── Controllers/
│   ├── wwwroot/
│   └── *.csv files
└── PortfolioRisk.Core.Tests/      # Unit tests (43 tests)
```

## Key Features

- Clean Architecture with proper dependency flow
- Repository pattern for data access
- In-memory CSV caching for performance
- Comprehensive unit test coverage (95%+)
- SQLite for zero-configuration persistence
- Responsive web UI with real-time results

---

**Architecture**: Clean Architecture with SOLID principles
**Framework**: ASP.NET Core 9.0 with C# 13
