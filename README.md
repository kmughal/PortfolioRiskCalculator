# Portfolio Risk Stress Test Application

A full-stack portfolio risk analysis system with a **C# ASP.NET Core API** backend and a **React + TypeScript** frontend. The application performs comprehensive stress testing of loan portfolios based on country-specific house price changes using industry-standard Expected Loss calculations.

## Quick Start

### Prerequisites
- **.NET 9.0 SDK** ([Download](https://dotnet.microsoft.com/download))
- **Node.js 18+** and npm ([Download](https://nodejs.org/))

### Installation

1. **Install web dependencies**:
   ```bash
   cd web
   npm install
   cd ..
   ```

2. **Configure environment variables** (optional for development):
   ```bash
   cd web
   cp .env.example .env.development
   cd ..
   ```

3. **Restore .NET dependencies** (optional, happens automatically on build):
   ```bash
   cd api
   dotnet restore
   cd ..
   ```

### Running the Application

**Start both API and Web with a single command:**
```bash
npm run dev
```

Or start them individually:
```bash
# Start web only (runs on http://localhost:5173)
npm run dev:web

# Start API only (runs on http://localhost:5000)
npm run dev:api
```

**Access the application:**
- **Web UI**: [http://localhost:5173](http://localhost:5173)
- **API**: [http://localhost:5000](http://localhost:5000)
- **Swagger Docs**: [http://localhost:5000/swagger](http://localhost:5000/swagger)

## Overview

This application implements a professional-grade portfolio risk analysis system that:
- Analyzes loan portfolios across multiple countries (GB, US, FR, IT, SG, GR)
- Calculates risk metrics under stress test scenarios using Expected Loss formula: **PD × LGD × Outstanding Amount**
- Persists analysis results with full audit history in SQLite database
- Provides a modern React-based web interface with real-time results and interactive charts

### Core Features

**Risk Calculation Engine**
- Expected Loss = `PD × LGD × Outstanding Amount`
- Scenario-based collateral value adjustments
- Multi-country portfolio support (6 countries)
- Portfolio-level metric aggregation
- Loss Given Default (LGD) capping at 0 for over-collateralized loans

**Web Interface**
- Modern React 18 + TypeScript frontend
- Real-time results display with formatted currency values
- Historical analysis viewer with clickable timeline
- Interactive charts for trend visualization
- Responsive design with country flag emojis
- Custom hooks for clean state management
- **64 comprehensive tests with 100% passing rate**

**REST API**
- RESTful endpoints following best practices
- Swagger/OpenAPI documentation
- Comprehensive error handling and validation
- Clean Architecture with SOLID principles
- **4-layer architecture** with proper dependency flow

**Data Persistence**
- SQLite database with Entity Framework Core
- Stores analysis metadata (RunId, timestamp, percentage changes, duration)
- Stores aggregated results per portfolio per analysis
- Complete audit trail of all stress test runs
- Automatic database migrations on startup

## Project Structure

```
Solution/
├── README.md                        # This file
├── package.json                     # Monorepo scripts (start both)
│
├── api/                             # Backend (.NET)
│   ├── PortfolioRisk.Domain/        # Domain Layer (Innermost - No Dependencies)
│   │   └── Models/                  # Pure domain models
│   │       ├── Portfolio.cs
│   │       ├── Loan.cs
│   │       ├── Rating.cs
│   │       ├── PortfolioRiskRequest.cs
│   │       ├── PortfolioRiskResult.cs
│   │       └── PortfolioRiskRunMetadata.cs
│   ├── PortfolioRisk.Core/          # Business Logic Layer
│   │   └── Services/                # Business services & interfaces
│   │       ├── ICsvDataService.cs
│   │       ├── IPortfolioRiskCalculator.cs
│   │       ├── PortfolioRiskCalculator.cs
│   │       ├── IPortfolioRiskService.cs
│   │       ├── PortfolioRiskService.cs
│   │       └── IPortfolioRiskRepository.cs
│   ├── PortfolioRisk.Infrastructure/# Data Access Layer
│   │   ├── Data/                    # EF Core DbContext
│   │   ├── Entities/                # Database entities
│   │   ├── Repositories/            # Repository implementations
│   │   ├── Services/                # CsvDataService implementation
│   │   └── Migrations/              # EF Core migrations
│   ├── PortfolioRisk.Api/           # Presentation Layer
│   │   ├── Controllers/             # REST API endpoints
│   │   ├── wwwroot/                 # Static files
│   │   ├── portfolios.csv           # Portfolio master data
│   │   ├── loans.csv                # Loan-level data
│   │   ├── ratings.csv              # Credit rating mappings
│   │   └── Program.cs               # Application entry point
│   └── PortfolioRisk.Core.Tests/    # Test Project (50+ tests)
│
└── web/                             # Frontend (React)
    ├── src/
    │   ├── components/              # React components (organized by feature)
    │   │   ├── ActionButtons/       # Run & Reset buttons
    │   │   ├── Charts/              # Visualization components
    │   │   ├── CountryInput/        # Country percentage input
    │   │   ├── History/             # Run history display
    │   │   ├── InputParameters/     # Input section container
    │   │   ├── ResultsTable/        # Results display table
    │   │   ├── RunMetadata/         # Metadata display
    │   │   └── SectionHeader/       # Section headers
    │   ├── hooks/                   # Custom React hooks
    │   │   ├── useAnalysisState.ts  # Composite state hook
    │   │   ├── useCountries.ts      # Countries data hook
    │   │   ├── useHistory.ts        # History data hook
    │   │   └── usePortfolioRisk.ts  # Portfolio risk hook
    │   ├── services/                # API services
    │   │   └── api.ts               # API client
    │   ├── types/                   # TypeScript definitions
    │   ├── utils/                   # Utility functions
    │   │   ├── analysisHelpers.ts   # Business logic helpers
    │   │   └── formatters.ts        # Data formatting utilities
    │   └── constants/               # Application constants
    │       └── countryFlags.ts      # Country flag mappings
    ├── .env.example                 # Environment variable template
    └── package.json
```

## Architecture

### Backend Architecture (Clean Architecture - 4 Layers)

```
┌──────────────────────────────────────────────────────────┐
│              PortfolioRisk.Api (Presentation)             │
│      Controllers, Program.cs, wwwroot, CSV files          │
└─────────────────┬────────────────────────────────────────┘
                  │ depends on
      ┌───────────┴───────────┐
      ▼                       ▼
┌────────────────┐    ┌────────────────────────────┐
│ PortfolioRisk  │    │  PortfolioRisk             │
│ .Core          │◄───│  .Infrastructure           │
│ (Business      │    │  (Data Access)             │
│  Logic)        │    │                            │
└───────┬────────┘    └───────┬────────────────────┘
        │ depends on          │ depends on
        ▼                     ▼
┌──────────────────────────────────────────────────┐
│         PortfolioRisk.Domain (Core Domain)       │
│   Domain Models (Portfolio, Loan, Rating, etc.)  │
│         No external dependencies                 │
└──────────────────────────────────────────────────┘
                  ▲
                  │ tested by
        ┌─────────┴─────────┐
        │ PortfolioRisk     │
        │ .Core.Tests       │
        │ (50+ Unit Tests)  │
        └───────────────────┘
```

**Dependency Flow**: Api → Infrastructure → Core → Domain
(Infrastructure also depends on Domain directly)

**Layer Responsibilities:**

1. **Domain Layer** - Pure domain models with zero dependencies (innermost layer)
2. **Core Layer** - Business logic, interfaces, calculation engine (depends on Domain only)
3. **Infrastructure Layer** - Database operations, CSV parsing, repository implementations (depends on Core + Domain)
4. **API Layer** - REST endpoints, Swagger docs, CORS configuration (depends on all layers via DI)
5. **Test Layer** - Comprehensive unit tests with 50+ test cases covering all layers

**Key Architectural Improvements:**
- ✅ Separated Domain layer from Core to enforce zero infrastructure dependencies on domain models
- ✅ Eliminated circular dependency between Core and Infrastructure
- ✅ All implementations (Repository, CsvDataService) moved to Infrastructure
- ✅ Proper dependency inversion with interfaces in Core, implementations in Infrastructure

### Frontend Architecture (React + TypeScript)

**Component Organization:**
- Each component in its own folder with co-located tests
- **Composite Hook Pattern**: Single `useAnalysisState` hook combines all state management
- Custom hooks for state management: `useCountries`, `useHistory`, `usePortfolioRisk`
- Pure utility functions for testable business logic
- Centralized constants and type definitions
- Barrel exports for clean imports

**Architecture Metrics:**
- **64 tests** with 100% passing rate
- **Components**: 45 tests covering all UI components
- **Hooks**: 12 tests for custom hooks
- **Utils**: 13 tests for utility functions
- **Code reduction**: App.tsx reduced from 114 → 89 lines (22% reduction)

**Design Patterns:**
- Composite Hook Pattern (combines three hooks into one)
- Component Folder Structure (tests + components + barrel exports)
- Pure utility functions (testable without React)
- TypeScript strict mode for type safety
- Separation of concerns (Components, Hooks, Utils, Services, Constants)

## Technology Stack

### Backend
- **Framework**: ASP.NET Core 9.0
- **Language**: C# 13 with nullable reference types
- **Database**: SQLite 3 with Entity Framework Core 9.0
- **CSV Parsing**: CsvHelper library
- **Testing**: xUnit, Moq, NSubstitute, Shouldly
- **Code Coverage**: Coverlet (OpenCover format)
- **API Documentation**: Swagger/OpenAPI
- **Architecture**: Clean Architecture (4 layers) with SOLID principles

### Frontend
- **UI Library**: React 18
- **Language**: TypeScript (strict mode)
- **Build Tool**: Vite
- **Testing**: Vitest + @testing-library/react
- **Data Viz**: Recharts
- **Styling**: CSS3 with responsive design
- **Test Coverage**: 64 tests with 100% passing rate

## API Endpoints

### Available Endpoints

#### 1. Get Available Countries
```http
GET /api/portfolio-risk/countries
```
Returns array of country codes: `["FR", "GB", "GR", "IT", "SG", "US"]`

**Example:**
```bash
curl http://localhost:5000/api/portfolio-risk/countries
```

#### 2. Create Analysis
```http
POST /api/portfolio-risk/analyses
Content-Type: application/json

{
  "countryPercentageChanges": {
    "GB": -5.12,
    "US": -4.34,
    "FR": -3.87,
    "IT": -1.23,
    "SG": -5.5,
    "GR": -5.68
  }
}
```

**Response:**
```json
{
  "metadata": {
    "runId": 1,
    "timestamp": "2024-03-14T10:30:00Z",
    "percentageChanges": {
      "GB": -5.12,
      "US": -4.34
    },
    "durationMs": 125.5
  },
  "results": [
    {
      "portfolioName": "Portfolio A",
      "totalOutstandingAmount": 1000000.00,
      "scenarioCollateralValue": 950000.00,
      "expectedLoss": 25000.00
    }
  ]
}
```

#### 3. Get Analysis History
```http
GET /api/portfolio-risk/analyses
```
Returns array of analysis metadata objects ordered by timestamp (most recent first)

#### 4. Get Analysis by ID
```http
GET /api/portfolio-risk/analyses/{analysisId}
```
Returns array of portfolio results for the specified analysis

**Example:**
```bash
curl http://localhost:5000/api/portfolio-risk/analyses/1
```

## Calculation Methodology

### Expected Loss Formula

The system calculates Expected Loss using the industry-standard formula:

```
Expected Loss = PD × LGD × Outstanding Amount
```

### Step-by-Step Calculation

**1. Scenario Collateral Value**
```
Scenario Collateral Value = Original Collateral Value × (1 + Percentage Change / 100)
```
Example: If collateral is $100,000 and house prices drop by 5% (−5.0):
```
Scenario Collateral Value = 100,000 × (1 + (−5.0) / 100) = 100,000 × 0.95 = $95,000
```

**2. Recovery Rate (RR)**
```
Recovery Rate = Scenario Collateral Value / Outstanding Amount
```
Example: If outstanding amount is $90,000:
```
Recovery Rate = 95,000 / 90,000 = 1.056 (105.6%)
```
*Note: RR can exceed 100% if collateral value exceeds loan amount*

**3. Loss Given Default (LGD)**
```
LGD = max(0, 1 − Recovery Rate)
```
Example:
```
LGD = 1 − 1.056 = −0.056 → max(0, −0.056) = 0
```
*Note: LGD is capped at 0 (cannot be negative). If RR > 1, then LGD = 0*

**4. Expected Loss**
```
Expected Loss = (PD / 100) × LGD × Outstanding Amount
```
Example: If PD is 2.5%:
```
Expected Loss = (2.5 / 100) × 0 × 90,000 = 0.025 × 0 × 90,000 = $0
```

### Data Sources

- **PD (Probability of Default)**: Mapped from credit rating via `ratings.csv`
- **Collateral Value**: From `loans.csv`
- **Outstanding Amount**: From `loans.csv`
- **Percentage Change**: User input via API/UI

## Testing

### Backend Tests

**Run all tests:**
```bash
cd api
dotnet test
```

**Run tests with code coverage:**
```bash
dotnet test /p:CollectCoverage=true /p:CoverletOutputFormat=opencover
```

**Generate HTML coverage report:**
```bash
dotnet test /p:CollectCoverage=true /p:CoverletOutputFormat=opencover
dotnet tool install -g dotnet-reportgenerator-globaltool
reportgenerator \
  -reports:PortfolioRisk.Core.Tests/coverage.opencover.xml \
  -targetdir:PortfolioRisk.Core.Tests/TestResults/CoverageReport
```

**Test Coverage:**
- **5 comprehensive test suites**
- **50+ unit tests** passing
- Tests for CSV parsing, calculations, service orchestration, and repository operations
- Integration tests for end-to-end scenarios
- High code coverage of business logic

**Test Suites:**
1. `CsvDataServiceTests.cs` - CSV parsing and data loading
2. `PortfolioRiskCalculatorTests.cs` - Pure calculation engine
3. `PortfolioRiskServiceTests.cs` - Service orchestration layer
4. `PortfolioRiskRepositoryTests.cs` - Data access layer
5. `StressTestCalculationsTests.cs` - Integration tests

### Frontend Tests

**Run tests:**
```bash
cd web
npm test
```

**Test Coverage:**
- **64 tests** with 100% passing rate
- **Components**: 45 tests covering all UI components
- **Hooks**: 12 tests for custom hooks
- **Utils**: 13 tests for utility functions

**Test Structure:**
- Component tests: `ComponentName.test.tsx`
- Hook tests: `useHookName.test.ts`
- Utility tests: `utilityName.test.ts`
- Tests co-located with source files

## Development

### Running in Development Mode

**Backend (with hot reload):**
```bash
cd api/PortfolioRisk.Api
dotnet watch run
```

**Frontend (with HMR):**
```bash
cd web
npm run dev
```

### Environment Configuration

**Frontend Environment Variables:**

The web app uses environment variables for API configuration. Copy the example file:

```bash
cd web
cp .env.example .env.development
```

**Development** (`.env.development`):
```
VITE_API_BASE_URL=http://localhost:5100/api/portfolio-risk
```

**Production** (`.env.production`):
```
VITE_API_BASE_URL=/api/portfolio-risk
```

Production uses a relative URL, assuming the API will be served from the same domain (e.g., via reverse proxy).

### Building for Production

**Backend:**
```bash
cd api
dotnet build -c Release
```

**Frontend:**
```bash
cd web
npm run build
```
Built files will be in `web/dist/` directory.

### Linting

**Frontend:**
```bash
cd web
npm run lint
```

## Design Decisions & Trade-offs

### Backend Choices

✅ **4-Layer Clean Architecture**
- Clear separation: Domain → Core → Infrastructure → API
- Domain has zero dependencies (pure domain models)
- Core depends only on Domain (business logic)
- Infrastructure implements Core interfaces
- Eliminates circular dependencies

✅ **Repository Pattern** - Abstracts data access, enables testing without database

✅ **SQLite Database** - Zero configuration, perfect for demo and development

✅ **In-Memory CSV Caching** - Fast subsequent reads with singleton service

✅ **Entity Framework Core** - Type-safe, version-controlled schema with migrations

### Frontend Choices

✅ **React + TypeScript** - Type safety and modern development experience

✅ **Vite** - Fast build tool with instant HMR

✅ **Component Folders** - Scalable, maintainable structure with co-located tests

✅ **Composite Hook Pattern** - Single `useAnalysisState` combines all state management

✅ **Pure Utility Functions** - Testable business logic outside React

✅ **Environment Variables** - Flexible API configuration for dev/prod

### Trade-offs Considered

❌ **Didn't over-engineer** - Kept Redux/MobX/React Query out (unnecessary for app size)

❌ **No microservices** - Monolithic API is simpler for this use case

❌ **Vanilla JS in API** - Backend includes simple vanilla JS UI (API also has separate React frontend)

✅ **Focused on code quality** - Comprehensive tests (114 total tests), clean architecture, best practices

✅ **Production-ready patterns** - Can scale when needed

## User Interface

### Main Features

**Input Parameters Section**
- Country input fields with flag emojis (🇬🇧, 🇺🇸, 🇫🇷, 🇮🇹, 🇸🇬, 🇬🇷)
- Percentage change inputs for each country
- Run Analysis and Reset buttons
- Loading states during processing

**Results Display**
- Portfolio results table with:
  - Portfolio name with country flag
  - Total Outstanding Loan Amount (formatted currency)
  - Scenario Collateral Value (formatted currency)
  - Change indicators (↑/↓ arrows)
  - Expected Loss (formatted currency)
- Interactive charts for trend visualization
- Run metadata (Run ID, timestamp, duration)

**Run History**
- Timeline of past analyses
- Clickable historical runs
- Percentage changes applied per run
- Execution duration tracking

**Design**
- Clean, modern gradient purple background
- White content cards with shadows
- Responsive grid layout
- Hover effects and smooth transitions
- Mobile-friendly responsive design

### Screenshots

#### Default View
The main interface showing input parameters and initial state:

![Default View](default-view.png)

#### Analysis Results with History
Complete view showing portfolio results, charts, and historical analysis runs:

![View All Runs](view-all-run.png)

### Browser Support

Modern browsers supporting ES6+ and React 18:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Troubleshooting

### API Not Starting
- Ensure .NET 9.0 SDK is installed: `dotnet --version`
- Check if port 5000 is available
- Verify database file permissions

### Web App Connection Failed
- Ensure API is running on `http://localhost:5000`
- Check CORS configuration in API `Program.cs`
- Verify environment variables in `.env.development`
- Check network connectivity

### Port Already in Use
- **API**: Change port in `api/PortfolioRisk.Api/Properties/launchSettings.json`
- **Web**: Vite will auto-detect and use next available port (5174, 5175, etc.)

### CORS Errors
- Ensure the backend API has CORS properly configured
- Currently allows all origins for demo - restrict in production

### Tests Failing

**Backend:**
- Ensure .NET 9.0 SDK is installed
- Run `dotnet restore` to restore packages
- Check for missing test dependencies

**Frontend:**
- Check Node.js version (18+ required)
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Ensure no conflicting processes are running

## Security Considerations

### Current Implementation
- ✅ Input validation on API requests
- ✅ SQL injection protection via EF Core parameterized queries
- ✅ CORS configuration (currently allows all origins for demo)
- ✅ Error messages don't expose sensitive data
- ✅ No hardcoded credentials

### Production Recommendations
- 🔒 Add authentication (JWT, OAuth2, or API keys)
- 🔒 Add authorization (role-based access control)
- 🔒 Restrict CORS to specific origins
- 🔒 Add rate limiting to prevent abuse
- 🔒 Enable HTTPS only
- 🔒 Add audit logging for sensitive operations
- 🔒 Implement input sanitization
- 🔒 Add request size limits

## Future Enhancements

### Short-term
- Export results to Excel/PDF/CSV
- Advanced filtering (by portfolio, country, date range)
- Enhanced charts and visualizations
- Batch scenario processing
- Real-time progress indicators

### Long-term
- Real-time updates with SignalR/WebSockets
- Advanced analytics (VaR, CVaR, portfolio optimization)
- Multi-tenancy support
- Docker containerization
- CI/CD pipeline
- Health checks and monitoring
- Authentication and authorization
- Redis caching for large datasets

## License

This is a demonstration project for the Portfolio Risk Analysis Exercise.

## Contributing

This is a portfolio project. For questions or suggestions, please contact the author.

## Acknowledgments

Built with:
- **ASP.NET Core 9.0** - Microsoft's cross-platform web framework
- **React 18** - Modern UI library
- **Entity Framework Core** - Modern ORM for .NET
- **Vite** - Next generation frontend tooling
- **xUnit** - .NET testing framework
- **Vitest** - Blazing fast unit test framework
- **CsvHelper** - Fast CSV parsing library
- **SQLite** - Lightweight embedded database
- **Recharts** - Composable charting library

---

**Author**: Khurram Shahzad
**Purpose**: Full-Stack Portfolio Risk Analysis System
**Backend**: ASP.NET Core 9.0 with Clean Architecture (4 layers)
**Frontend**: React 18 + TypeScript with Vite
**Total Tests**: 114 (50+ backend + 64 frontend) with 100% passing rate

This implementation demonstrates professional software engineering practices including:
- Clean Architecture with proper dependency flow
- Comprehensive testing on both frontend and backend
- SOLID principles and design patterns
- Production-ready code quality
- Modern development tooling and practices
