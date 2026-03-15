# Portfolio Stress Test Application

A comprehensive C# ASP.NET Core application that performs portfolio stress testing based on country-specific house price changes. Built with Clean Architecture principles and includes comprehensive unit tests with code coverage reporting.

## Overview

This application implements a professional-grade portfolio risk analysis system that:
- Analyzes loan portfolios across multiple countries (GB, US, FR, IT, SG, GR)
- Calculates risk metrics under stress test scenarios
- Persists analysis results with full audit history
- Provides a modern web interface for running analyses

### Core Functionality

**User Interface**
- Web-based interface for specifying percentage changes in house prices per country
- Pre-populated example values (GB: -5.12, US: -4.34, FR: -3.87, IT: -1.23, SG: -5.5, GR: -5.68)
- Real-time results display with formatted currency values
- Historical analysis viewer with clickable timeline
- Modern, responsive design with country flags

**Risk Calculation Engine**
The system calculates three key portfolio metrics:

1. **Total Outstanding Loan Amount**: Sum of outstanding amounts for all loans in a portfolio
2. **Scenario Collateral Value**: `Collateral Value × (1 + Percentage Change / 100)`
3. **Expected Loss**: `PD × LGD × Outstanding Amount`
   - Recovery Rate (RR) = `Scenario Collateral Value / Outstanding Amount`
   - Loss Given Default (LGD) = `1 - RR`
   - Probability of Default (PD) = from credit rating
   - Expected Loss = `(PD% / 100) × LGD × Outstanding Amount`

**Data Persistence**
- SQLite database with Entity Framework Core migrations
- Stores analysis metadata: RunId, timestamp, percentage changes, duration
- Stores aggregated results per portfolio per analysis
- Complete audit trail of all stress test runs

## Architecture

This solution follows **Clean Architecture** principles with clear separation of concerns across multiple projects:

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
        │ (Unit Tests)      │
        └───────────────────┘
```

**Dependency Flow**: Api → Infrastructure → Core → Domain
Infrastructure → Domain

### Layer Responsibilities

#### 1. **PortfolioRisk.Domain** (Domain Layer)
Pure domain models with no external dependencies - the innermost layer.

**Models/** ([Models/](PortfolioRisk.Domain/Models/))
- `Portfolio.cs`: Portfolio domain entity with country and currency
- `Loan.cs`: Loan domain entity with outstanding amounts and collateral
- `Rating.cs`: Credit rating with probability of default (PD)
- `PortfolioRiskRequest.cs`: DTO for API requests
- `PortfolioRiskResult.cs`: DTO for analysis results
- `PortfolioRiskRunMetadata.cs`: Metadata for analysis runs

**Key Principle**: Domain layer has zero dependencies on other projects or external packages. It represents pure business domain models.

#### 2. **PortfolioRisk.Core** (Business Logic Layer)
Contains all business logic and orchestrates domain operations.

**Services/** ([Services/](PortfolioRisk.Core/Services/))
- `ICsvDataService.cs`: Interface for CSV data loading
- `IPortfolioRiskCalculator.cs` / `PortfolioRiskCalculator.cs`: Pure calculation logic for Expected Loss, LGD, RR
- `IPortfolioRiskService.cs` / `PortfolioRiskService.cs`: Orchestrates calculations and persistence
- `IPortfolioRiskRepository.cs`: Interface for data persistence (implemented in Infrastructure)

**DependencyInjection.cs**: Service registration for business logic services only

**Dependencies**: References Domain only (no Infrastructure reference)

#### 3. **PortfolioRisk.Infrastructure** (Data Access Layer)
Handles all database operations, external data sources, and implements Core interfaces.

**Data/** ([Data/](PortfolioRisk.Infrastructure/Data/))
- `PortfolioRiskDbContext.cs`: Entity Framework Core DbContext

**Entities/** ([Entities/](PortfolioRisk.Infrastructure/Entities/))
- `PortfolioRiskRun.cs`: Database entity for analysis metadata
- `PortfolioRiskResultEntity.cs`: Database entity for portfolio results

**Repositories/** ([Repositories/](PortfolioRisk.Infrastructure/Repositories/))
- `PortfolioRiskRepository.cs`: Implements `IPortfolioRiskRepository` using EF Core

**Services/** ([Services/](PortfolioRisk.Infrastructure/Services/))
- `CsvDataService.cs`: Implements `ICsvDataService` for CSV file parsing and caching

**Migrations/** ([Migrations/](PortfolioRisk.Infrastructure/Migrations/))
- EF Core migration files for database schema versioning

**DependencyInjection.cs**: Service registration for Infrastructure implementations (Repository, CsvDataService)

**Dependencies**: References both Core (for interfaces) and Domain (for models)

#### 3. **PortfolioRisk.Api** (Presentation Layer)
REST API and web interface for the application.

**Controllers/** ([Controllers/](PortfolioRisk.Api/Controllers/))
- `PortfolioRiskController.cs`: RESTful API endpoints
  - `GET /api/portfolio-risk/countries` - Get available countries
  - `POST /api/portfolio-risk/analyses` - Execute new analysis
  - `GET /api/portfolio-risk/analyses` - Get analysis history
  - `GET /api/portfolio-risk/analyses/{id}` - Get specific analysis results

**wwwroot/** ([wwwroot/](PortfolioRisk.Api/wwwroot/))
- `index.html`: Single-page application with vanilla JavaScript
- Modern, responsive UI with real-time results

**Program.cs**: Application startup and middleware configuration
- Swagger/OpenAPI documentation
- CORS configuration
- Dependency injection setup
- Database migration on startup

**CSV Data Files**
- `portfolios.csv`: Portfolio master data
- `loans.csv`: Loan-level data with collateral values
- `ratings.csv`: Credit rating to PD mapping

#### 4. **PortfolioRisk.Core.Tests** (Test Layer)
Comprehensive unit test suite with code coverage.

**Test Files**
- `CsvDataServiceTests.cs`: Tests for CSV parsing and data loading
- `PortfolioRiskCalculatorTests.cs`: Tests for calculation engine
- `PortfolioRiskServiceTests.cs`: Tests for service orchestration
- `PortfolioRiskRepositoryTests.cs`: Tests for repository operations
- `ExpectedLossCalculationTests.cs`: Tests for Expected Loss, LGD, and Recovery Rate formulas

**TestData/** ([TestData/](PortfolioRisk.Core.Tests/TestData/))
- Sample CSV files for testing

## Technology Stack

- **Framework**: ASP.NET Core 9.0
- **Language**: C# 13 with nullable reference types
- **Database**: SQLite 3 with Entity Framework Core 9.0
- **CSV Parsing**: CsvHelper library
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Testing**: xUnit, Moq, NSubstitute, Shouldly
- **Code Coverage**: Coverlet (OpenCover format)
- **API Documentation**: Swagger/OpenAPI
- **Architecture**: Clean Architecture with SOLID principles

## Project Structure

```
PortfolioRiskApp/
├── PortfolioRiskApp.sln                    # Solution file
├── README.md                                # This file
│
├── PortfolioRisk.Domain/                    # Domain Layer (Innermost - No Dependencies)
│   ├── Models/                              # Pure domain models
│   │   ├── Portfolio.cs
│   │   ├── Loan.cs
│   │   ├── Rating.cs
│   │   ├── PortfolioRiskRequest.cs
│   │   ├── PortfolioRiskResult.cs
│   │   └── PortfolioRiskRunMetadata.cs
│   └── PortfolioRisk.Domain.csproj          # No external dependencies
│
├── PortfolioRisk.Core/                      # Business Logic Layer
│   ├── Services/                            # Business services & interfaces
│   │   ├── ICsvDataService.cs               # CSV data loading interface
│   │   ├── IPortfolioRiskCalculator.cs      # Calculator interface
│   │   ├── PortfolioRiskCalculator.cs       # Expected Loss calculations
│   │   ├── IPortfolioRiskService.cs         # Service orchestration interface
│   │   ├── PortfolioRiskService.cs          # Service orchestration impl
│   │   └── IPortfolioRiskRepository.cs      # Repository interface
│   ├── DependencyInjection.cs               # Core service registration
│   └── PortfolioRisk.Core.csproj            # References: Domain only
│
├── PortfolioRisk.Infrastructure/            # Data Access Layer
│   ├── Data/
│   │   └── PortfolioRiskDbContext.cs        # EF Core DbContext
│   ├── Entities/                            # Database entities
│   │   ├── PortfolioRiskRun.cs
│   │   └── PortfolioRiskResultEntity.cs
│   ├── Repositories/
│   │   └── PortfolioRiskRepository.cs       # IPortfolioRiskRepository impl
│   ├── Services/
│   │   └── CsvDataService.cs                # ICsvDataService impl
│   ├── Migrations/                          # EF Core migrations
│   ├── DependencyInjection.cs               # Infrastructure registration
│   └── PortfolioRisk.Infrastructure.csproj  # References: Core, Domain
│
├── PortfolioRisk.Api/                       # Presentation Layer
│   ├── Controllers/
│   │   └── PortfolioRiskController.cs       # REST API endpoints
│   ├── Properties/
│   │   └── launchSettings.json
│   ├── wwwroot/
│   │   └── index.html                       # SPA web interface
│   ├── portfolios.csv                       # Portfolio master data
│   ├── loans.csv                            # Loan-level data
│   ├── ratings.csv                          # Credit rating mappings
│   ├── Program.cs                           # Application entry point
│   ├── appsettings.json
│   └── PortfolioRisk.Api.csproj             # References: Infrastructure, Core
│
└── PortfolioRisk.Core.Tests/                # Test Project
    ├── TestData/                            # Test CSV files
    │   ├── portfolios.csv
    │   ├── loans.csv
    │   └── ratings.csv
    ├── TestResults/                         # Code coverage reports
    ├── CsvDataServiceTests.cs               # CSV service tests
    ├── PortfolioRiskCalculatorTests.cs      # Calculator tests
    ├── PortfolioRiskServiceTests.cs         # Service tests
    ├── PortfolioRiskRepositoryTests.cs      # Repository tests
    ├── ExpectedLossCalculationTests.cs      # Formula tests (EL, LGD, RR)
    └── PortfolioRisk.Core.Tests.csproj      # References: Infrastructure, Core, Domain
```

## Getting Started

### Prerequisites
- **.NET 9.0 SDK** or later ([Download here](https://dotnet.microsoft.com/download))
- A code editor (Visual Studio 2022, VS Code, or Rider recommended)
- Git (optional, for cloning)

### Installation & Setup

1. **Navigate to the solution directory**:
   ```bash
   cd /path/to/PortfolioRiskApp
   ```

2. **Restore dependencies** (optional, done automatically on build):
   ```bash
   dotnet restore
   ```

3. **Build the solution**:
   ```bash
   dotnet build
   ```

4. **Run database migrations** (automatically applied on startup):
   - Migrations are applied automatically when the API starts
   - Database file: `portfoliorisk.db` (created in the API project directory)

### Running the Application

#### Option 1: Run from API project
```bash
cd PortfolioRisk.Api
dotnet run
```

#### Option 2: Run from solution root
```bash
dotnet run --project PortfolioRisk.Api/PortfolioRisk.Api.csproj
```

The application will start on **http://localhost:5000** (or the port shown in console output).

### Accessing the Application

1. **Web UI**: Open [http://localhost:5000](http://localhost:5000) in your browser
2. **Swagger API Docs**: Navigate to [http://localhost:5000/swagger](http://localhost:5000/swagger)
3. **API Base URL**: `http://localhost:5000/api/portfolio-risk`

### Using the Web Interface

1. **Enter Percentage Changes**
   - Input percentage changes for each country
   - Use negative values for decreases (e.g., -5.12 for 5.12% decrease)
   - Pre-populated example values are provided

2. **Execute Analysis**
   - Click "Run Analysis" to execute calculations
   - View real-time results with formatted currency values

3. **View Results**
   - See aggregated metrics by portfolio:
     - Total Outstanding Loan Amount
     - Scenario Collateral Value
     - Expected Loss

4. **Browse History**
   - View previous analysis runs with timestamps
   - Click on any historical run to view its results
   - See execution duration for each run

5. **Reset**
   - Clear all inputs to start a new analysis

### Running Tests

#### Run all tests:
```bash
dotnet test
```

#### Run tests with code coverage:
```bash
dotnet test /p:CollectCoverage=true /p:CoverletOutputFormat=opencover
```

#### Generate HTML coverage report:
```bash
dotnet test /p:CollectCoverage=true /p:CoverletOutputFormat=opencover
# Generate report (requires reportgenerator tool)
dotnet tool install -g dotnet-reportgenerator-globaltool
reportgenerator -reports:PortfolioRisk.Core.Tests/coverage.opencover.xml -targetdir:PortfolioRisk.Core.Tests/TestResults/CoverageReport
```

View the coverage report by opening `PortfolioRisk.Core.Tests/TestResults/CoverageReport/index.html`

### Configuration

The application can be configured via `appsettings.json`:

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  }
}
```

Database connection string is configured in `Program.cs`:
```csharp
builder.Services.AddInfrastructure("Data Source=portfoliorisk.db");
```

## Key Features

### Core Functionality
✅ **Risk Calculation Engine**
- Accurate Expected Loss calculations using PD × LGD × Outstanding Amount
- Scenario-based collateral value adjustments
- Multi-country portfolio support (GB, US, FR, IT, SG, GR)
- Portfolio-level metric aggregation

✅ **Data Management**
- CSV file parsing with caching for performance
- SQLite database with Entity Framework Core
- Complete audit trail of all analyses
- Historical result retrieval

✅ **REST API**
- RESTful endpoints following best practices
- Swagger/OpenAPI documentation
- Comprehensive error handling
- Request validation

✅ **Web Interface**
- Modern, responsive single-page application
- Real-time results display
- Country flags for visual identification
- Historical analysis browser
- Formatted currency displays

### Architecture & Code Quality
✅ **Clean Architecture**
- Clear separation of concerns across layers
- Domain-driven design with rich models
- Dependency inversion principle
- Infrastructure independence in Core layer

✅ **SOLID Principles**
- Single Responsibility: Each class has one clear purpose
- Open/Closed: Extension through interfaces
- Liskov Substitution: Proper interface implementations
- Interface Segregation: Focused, minimal interfaces
- Dependency Inversion: Depends on abstractions

✅ **Best Practices**
- Dependency injection throughout
- Repository pattern for data access
- Service layer for business logic
- DTOs for API contracts
- Comprehensive logging with ILogger
- Nullable reference types enabled
- Async/await for I/O operations

✅ **Testing**
- 5 comprehensive test suites with 50+ unit tests
- xUnit test framework
- Mocking with Moq and NSubstitute
- Assertions with Shouldly
- Code coverage reporting with Coverlet
- Integration tests for end-to-end scenarios
- Test data isolation

### Performance
✅ **Optimizations**
- In-memory CSV caching (singleton service)
- Efficient LINQ-based calculations
- Async database operations
- Minimal memory allocations
- Execution duration tracking

### User Experience
✅ **UI/UX Features**
- Clean, modern design
- Responsive layout (mobile-friendly)
- Loading indicators during processing
- Clear error messages
- Pre-populated example values
- Formatted number displays (thousands separators)
- Clickable history timeline

## API Endpoints

### Available Endpoints

#### 1. Get Available Countries
```http
GET /api/portfolio-risk/countries
```
**Response**: Array of country codes (e.g., `["FR", "GB", "GR", "IT", "SG", "US"]`)

**Example**:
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

**Response**:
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

**Response**: Array of analysis metadata objects ordered by timestamp (most recent first)

#### 4. Get Analysis by ID
```http
GET /api/portfolio-risk/analyses/{analysisId}
```

**Response**: Array of portfolio results for the specified analysis

**Example**:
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
LGD = 1 − Recovery Rate
```
Example:
```
LGD = 1 − 1.056 = −0.056 (−5.6%)
```
*Note: LGD is capped at 0 (cannot be negative). If RR > 1, then LGD = 0*

**4. Expected Loss**
```
Expected Loss = (PD / 100) × max(LGD, 0) × Outstanding Amount
```
Example: If PD is 2.5%:
```
Expected Loss = (2.5 / 100) × max(−0.056, 0) × 90,000 = 0.025 × 0 × 90,000 = $0
```

### Data Sources

- **PD (Probability of Default)**: Mapped from credit rating via `ratings.csv`
- **Collateral Value**: From `loans.csv`
- **Outstanding Amount**: From `loans.csv`
- **Percentage Change**: User input via API/UI

## Design Decisions & Trade-offs

### Architecture Choices

**1. Clean Architecture with Layered Projects**
- ✅ **Pros**: Clear separation of concerns, testable business logic, maintainable, proper dependency flow
- ✅ **Improvement**: Separated Domain layer from Core to enforce zero infrastructure dependencies on domain models
- ✅ **Improvement**: Eliminated circular dependency between Core and Infrastructure by moving implementations (Repository, CsvDataService) to Infrastructure
- ⚠️ **Cons**: More files and projects than single-project approach
- 🎯 **Rationale**: Professional-grade application requires clear boundaries and testability
- 🎯 **Dependency Flow**: Api → Infrastructure → Core → Domain (Infrastructure also depends on Domain directly)

**2. Repository Pattern**
- ✅ **Pros**: Abstracts data access, enables testing without database, follows DDD
- ⚠️ **Cons**: Additional abstraction layer
- 🎯 **Rationale**: Business logic shouldn't depend on EF Core specifics

**3. SQLite Database**
- ✅ **Pros**: Zero configuration, file-based, no external dependencies, perfect for demo
- ⚠️ **Cons**: Limited concurrency compared to SQL Server/PostgreSQL
- 🎯 **Rationale**: Simplifies deployment and setup; suitable for single-user analysis tool

**4. In-Memory CSV Caching**
- ✅ **Pros**: Fast subsequent reads, simple implementation
- ⚠️ **Cons**: Uses memory, no auto-refresh if files change
- 🎯 **Rationale**: CSV files are static reference data; performance matters

**5. Vanilla JavaScript Frontend**
- ✅ **Pros**: No build step, no node_modules, instant load, simple deployment
- ⚠️ **Cons**: Less structured than React/Vue, manual DOM manipulation
- 🎯 **Rationale**: UI is simple enough that framework overhead isn't justified

**6. Synchronous CSV Reading**
- ✅ **Pros**: Simpler code, adequate performance for small files
- ⚠️ **Cons**: Not fully async (but wrapped in Task for API compatibility)
- 🎯 **Rationale**: CSV files are small (KB range), blocking is negligible

**7. Entity Framework Core with Code-First Migrations**
- ✅ **Pros**: Type-safe, version-controlled schema, automatic migrations
- ⚠️ **Cons**: Learning curve, overkill for simple schema
- 🎯 **Rationale**: Industry standard, enables easy schema evolution

## Testing Strategy

### Test Coverage

The solution includes **5 comprehensive test suites** covering all layers:

#### 1. **CsvDataServiceTests.cs**
Tests CSV file parsing and data loading:
- ✅ Portfolio data loading and caching
- ✅ Loan data loading and validation
- ✅ Credit rating data loading
- ✅ File not found error handling
- ✅ Invalid CSV format handling

#### 2. **PortfolioRiskCalculatorTests.cs**
Tests the pure calculation engine:
- ✅ Expected Loss calculation accuracy
- ✅ Scenario collateral value adjustments
- ✅ Loss Given Default (LGD) calculations
- ✅ Recovery Rate calculations
- ✅ Edge cases (zero values, negative changes, high PD)
- ✅ Multiple loan aggregation

#### 3. **PortfolioRiskServiceTests.cs**
Tests the service orchestration layer:
- ✅ Analysis execution flow
- ✅ Data retrieval and aggregation
- ✅ Repository interaction
- ✅ Error propagation
- ✅ Metadata generation

#### 4. **PortfolioRiskRepositoryTests.cs**
Tests the data access layer:
- ✅ Analysis run persistence
- ✅ Result persistence
- ✅ History retrieval with ordering
- ✅ Analysis retrieval by ID
- ✅ Database integrity

#### 5. **StressTestCalculationsTests.cs**
Integration tests validating end-to-end scenarios:
- ✅ Complete analysis workflow
- ✅ Multiple portfolio calculations
- ✅ Historical data accuracy
- ✅ Real-world scenario validation

### Testing Tools & Frameworks

- **xUnit**: Test framework with excellent .NET integration
- **Moq**: Mocking framework for interfaces
- **NSubstitute**: Alternative mocking for cleaner syntax
- **Shouldly**: Fluent assertion library for readable tests
- **Coverlet**: Code coverage collection
- **In-Memory Database**: EF Core InMemory provider for repository tests

### Running Tests

```bash
# Run all tests
dotnet test

# Run with detailed output
dotnet test --verbosity detailed

# Run specific test project
dotnet test PortfolioRisk.Core.Tests/PortfolioRisk.Core.Tests.csproj

# Run tests with code coverage
dotnet test /p:CollectCoverage=true /p:CoverletOutputFormat=opencover

# Generate HTML coverage report
reportgenerator \
  -reports:PortfolioRisk.Core.Tests/coverage.opencover.xml \
  -targetdir:PortfolioRisk.Core.Tests/TestResults/CoverageReport
```

### Test Results

The test suite validates:
- ✅ **50+ unit tests** passing
- ✅ **Zero warnings** in build
- ✅ **High code coverage** of business logic
- ✅ **All calculation formulas** mathematically verified
- ✅ **Database operations** confirmed working
- ✅ **API contracts** validated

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
- 🔒 Implement input sanitization for file uploads (if added)
- 🔒 Add request size limits

## Potential Enhancements

### Short-term Improvements
1. **Export Functionality**
   - Export results to Excel (using EPPlus or ClosedXML)
   - Export to PDF reports
   - CSV download of results

2. **Advanced Filtering**
   - Filter results by portfolio
   - Filter by country
   - Date range filtering for history

3. **Visualization**
   - Charts for Expected Loss trends
   - Portfolio comparison charts
   - Country-level risk heatmaps

4. **Batch Processing**
   - Upload multiple scenarios via CSV
   - Schedule recurring analyses
   - Monte Carlo simulations with random scenarios

### Long-term Enhancements
5. **Real-time Updates**
   - SignalR for live analysis progress
   - WebSocket notifications

6. **Advanced Analytics**
   - Value at Risk (VaR) calculations
   - Conditional VaR (CVaR)
   - Portfolio optimization recommendations
   - Stress test scenario library

7. **Multi-tenancy**
   - Support multiple organizations
   - Portfolio-level permissions
   - Audit trail per tenant

8. **Performance**
   - Redis caching for large datasets
   - Background job processing (Hangfire)
   - Database sharding for scale

9. **Integration**
   - REST API versioning
   - GraphQL endpoint
   - Webhook notifications
   - Third-party data imports

10. **DevOps**
    - Docker containerization
    - CI/CD pipeline
    - Health checks and monitoring
    - Automated backup strategy

## License

This is a demonstration project for the C# Portfolio Risk Analysis Exercise.

## Contributing

This is a portfolio project. For questions or suggestions, please contact the author.

## Acknowledgments

Built with:
- **ASP.NET Core 9.0** - Microsoft's cross-platform web framework
- **Entity Framework Core** - Modern ORM for .NET
- **xUnit** - .NET testing framework
- **CsvHelper** - Fast CSV parsing library
- **SQLite** - Lightweight embedded database

---

**Author**: Khurram Shahzad
**Purpose**: Portfolio Risk Analysis System
**Architecture**: Clean Architecture with SOLID principles
**Framework**: ASP.NET Core 9.0 with C# 13

This implementation demonstrates professional software engineering practices including clean architecture, comprehensive testing, proper separation of concerns, and production-ready code quality.
