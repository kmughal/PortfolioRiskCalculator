using Xunit;
using Shouldly;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using PortfolioRisk.Domain.Models;
using PortfolioRisk.Core.Services;
using PortfolioRisk.Infrastructure.Data;
using PortfolioRisk.Infrastructure.Repositories;

namespace PortfolioRisk.Core.Tests;

public class PortfolioRiskRepositoryTests : IDisposable
{
    private readonly ServiceProvider _serviceProvider;
    private readonly PortfolioRiskRepository _repository;
    private readonly PortfolioRiskDbContext _dbContext;

    public PortfolioRiskRepositoryTests()
    {
        var services = new ServiceCollection();

        services.AddDbContext<PortfolioRiskDbContext>(options =>
            options.UseInMemoryDatabase($"TestDb_{Guid.NewGuid()}"),
            ServiceLifetime.Singleton);

        _serviceProvider = services.BuildServiceProvider();
        _dbContext = _serviceProvider.GetRequiredService<PortfolioRiskDbContext>();
        _repository = new PortfolioRiskRepository(_dbContext);
    }

    [Fact]
    public async Task SaveAnalysisAsync_ShouldSaveRunAndResults()
    {
        var results = new List<PortfolioRiskResult>
        {
            new()
            {
                PortfolioName = "PORT01",
                Country = "GB",
                TotalOutstandingLoanAmount = 100000,
                ScenarioCollateralValue = 95000,
                ExpectedLoss = 500
            }
        };

        var countryChanges = new Dictionary<string, decimal> { { "GB", -5.0m } };
        var startTime = DateTime.UtcNow;
        var duration = TimeSpan.FromSeconds(2);

        var metadata = await _repository.SaveAnalysisAsync(results, countryChanges, startTime, duration);

        metadata.ShouldNotBeNull();
        metadata.RunId.ShouldBeGreaterThan(0);
        metadata.Timestamp.ShouldBe(startTime);
        metadata.PercentageChanges.ShouldContainKey("GB");
        metadata.PercentageChanges["GB"].ShouldBe(-5.0m);
        metadata.Duration.ShouldBe(duration);
    }

    [Fact]
    public async Task SaveAnalysisAsync_ShouldPersistToDatabase()
    {
        var results = new List<PortfolioRiskResult>
        {
            new()
            {
                PortfolioName = "PORT01",
                Country = "GB",
                TotalOutstandingLoanAmount = 100000,
                ScenarioCollateralValue = 95000,
                ExpectedLoss = 500
            }
        };

        var countryChanges = new Dictionary<string, decimal> { { "GB", -5.0m } };
        var startTime = DateTime.UtcNow;
        var duration = TimeSpan.FromSeconds(2);

        var metadata = await _repository.SaveAnalysisAsync(results, countryChanges, startTime, duration);

        var savedRun = await _dbContext.PortfolioRiskRuns.FindAsync(metadata.RunId);
        savedRun.ShouldNotBeNull();
        savedRun!.Timestamp.ShouldBe(startTime);

        var savedResults = await _dbContext.PortfolioRiskResults
            .Where(r => r.RunId == metadata.RunId)
            .ToListAsync();

        savedResults.Count.ShouldBe(1);
        savedResults[0].PortfolioName.ShouldBe("PORT01");
    }

    [Fact]
    public async Task GetAnalysisHistoryAsync_ShouldReturnSavedRuns()
    {
        var results = new List<PortfolioRiskResult>
        {
            new()
            {
                PortfolioName = "PORT01",
                Country = "GB",
                TotalOutstandingLoanAmount = 100000,
                ScenarioCollateralValue = 95000,
                ExpectedLoss = 500
            }
        };

        var countryChanges = new Dictionary<string, decimal> { { "GB", -5.0m } };

        await _repository.SaveAnalysisAsync(results, countryChanges, DateTime.UtcNow, TimeSpan.FromSeconds(1));
        await _repository.SaveAnalysisAsync(results, countryChanges, DateTime.UtcNow, TimeSpan.FromSeconds(2));

        var history = await _repository.GetAnalysisHistoryAsync();

        history.Count.ShouldBe(2);
        history.ShouldAllBe(h => h.RunId > 0);
    }

    [Fact]
    public async Task GetAnalysisHistoryAsync_ShouldOrderByTimestampDescending()
    {
        var results = new List<PortfolioRiskResult>
        {
            new()
            {
                PortfolioName = "PORT01",
                Country = "GB",
                TotalOutstandingLoanAmount = 100000,
                ScenarioCollateralValue = 95000,
                ExpectedLoss = 500
            }
        };

        var countryChanges = new Dictionary<string, decimal> { { "GB", -5.0m } };

        var firstTime = DateTime.UtcNow.AddHours(-2);
        var secondTime = DateTime.UtcNow.AddHours(-1);

        await _repository.SaveAnalysisAsync(results, countryChanges, firstTime, TimeSpan.FromSeconds(1));
        await _repository.SaveAnalysisAsync(results, countryChanges, secondTime, TimeSpan.FromSeconds(2));

        var history = await _repository.GetAnalysisHistoryAsync();

        history.Count.ShouldBe(2);
        history[0].Timestamp.ShouldBeGreaterThan(history[1].Timestamp);
    }

    [Fact]
    public async Task GetAnalysisByIdAsync_ShouldReturnResults()
    {
        var results = new List<PortfolioRiskResult>
        {
            new()
            {
                PortfolioName = "PORT01",
                Country = "GB",
                TotalOutstandingLoanAmount = 100000,
                ScenarioCollateralValue = 95000,
                ExpectedLoss = 500
            },
            new()
            {
                PortfolioName = "PORT02",
                Country = "US",
                TotalOutstandingLoanAmount = 200000,
                ScenarioCollateralValue = 210000,
                ExpectedLoss = 1000
            }
        };

        var countryChanges = new Dictionary<string, decimal> { { "GB", -5.0m }, { "US", 5.0m } };
        var metadata = await _repository.SaveAnalysisAsync(results, countryChanges, DateTime.UtcNow, TimeSpan.FromSeconds(1));

        var retrievedResults = await _repository.GetAnalysisByIdAsync(metadata.RunId);

        retrievedResults.ShouldNotBeNull();
        retrievedResults!.Count.ShouldBe(2);
        retrievedResults.ShouldContain(r => r.PortfolioName == "PORT01");
        retrievedResults.ShouldContain(r => r.PortfolioName == "PORT02");
    }

    [Fact]
    public async Task GetAnalysisByIdAsync_WithNonExistentId_ShouldReturnNull()
    {
        var results = await _repository.GetAnalysisByIdAsync(99999);

        results.ShouldBeNull();
    }

    [Fact]
    public async Task SaveAnalysisAsync_WithMultipleResults_ShouldSaveAll()
    {
        var results = new List<PortfolioRiskResult>
        {
            new()
            {
                PortfolioName = "PORT01",
                Country = "GB",
                TotalOutstandingLoanAmount = 100000,
                ScenarioCollateralValue = 95000,
                ExpectedLoss = 500
            },
            new()
            {
                PortfolioName = "PORT02",
                Country = "US",
                TotalOutstandingLoanAmount = 200000,
                ScenarioCollateralValue = 210000,
                ExpectedLoss = 1000
            },
            new()
            {
                PortfolioName = "PORT03",
                Country = "FR",
                TotalOutstandingLoanAmount = 150000,
                ScenarioCollateralValue = 145000,
                ExpectedLoss = 750
            }
        };

        var countryChanges = new Dictionary<string, decimal>
        {
            { "GB", -5.0m },
            { "US", 5.0m },
            { "FR", -3.0m }
        };

        var metadata = await _repository.SaveAnalysisAsync(results, countryChanges, DateTime.UtcNow, TimeSpan.FromSeconds(3));

        var retrievedResults = await _repository.GetAnalysisByIdAsync(metadata.RunId);

        retrievedResults!.Count.ShouldBe(3);
    }

    public void Dispose()
    {
        _dbContext?.Dispose();
        _serviceProvider?.Dispose();
    }
}
