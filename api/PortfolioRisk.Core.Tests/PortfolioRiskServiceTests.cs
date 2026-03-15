using Xunit;
using Shouldly;
using NSubstitute;
using Microsoft.Extensions.Logging;
using PortfolioRisk.Domain.Models;
using PortfolioRisk.Core.Services;

namespace PortfolioRisk.Core.Tests;

public class PortfolioRiskServiceTests
{
    private readonly IPortfolioRiskCalculator _calculator;
    private readonly IPortfolioRiskRepository _repository;
    private readonly ILogger<PortfolioRiskService> _logger;
    private readonly PortfolioRiskService _service;

    public PortfolioRiskServiceTests()
    {
        _calculator = Substitute.For<IPortfolioRiskCalculator>();
        _repository = Substitute.For<IPortfolioRiskRepository>();
        _logger = Substitute.For<ILogger<PortfolioRiskService>>();
        _service = new PortfolioRiskService(_calculator, _repository, _logger);
    }

    [Fact]
    public async Task ExecuteAnalysisAsync_ShouldCallCalculatorAndRepository()
    {
        var countryChanges = new Dictionary<string, decimal> { { "GB", -5.0m } };
        var calculatedResults = new List<PortfolioRiskResult>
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

        var metadata = new PortfolioRiskRunMetadata
        {
            RunId = 1,
            Timestamp = DateTime.UtcNow,
            PercentageChanges = countryChanges,
            Duration = TimeSpan.FromSeconds(2)
        };

        _calculator.CalculateAsync(countryChanges).Returns(calculatedResults);
        _repository.SaveAnalysisAsync(
            Arg.Any<List<PortfolioRiskResult>>(),
            Arg.Any<Dictionary<string, decimal>>(),
            Arg.Any<DateTime>(),
            Arg.Any<TimeSpan>()).Returns(metadata);

        var result = await _service.ExecuteAnalysisAsync(countryChanges);

        result.Results.ShouldBe(calculatedResults);
        result.Metadata.ShouldBe(metadata);

        await _calculator.Received(1).CalculateAsync(countryChanges);
        await _repository.Received(1).SaveAnalysisAsync(
            Arg.Is<List<PortfolioRiskResult>>(r => r.Count == 1),
            Arg.Is<Dictionary<string, decimal>>(d => d.ContainsKey("GB")),
            Arg.Any<DateTime>(),
            Arg.Any<TimeSpan>());
    }

    [Fact]
    public async Task ExecuteAnalysisAsync_ShouldPassCorrectTimingToRepository()
    {
        var countryChanges = new Dictionary<string, decimal> { { "GB", -5.0m } };
        var calculatedResults = new List<PortfolioRiskResult>();
        var metadata = new PortfolioRiskRunMetadata
        {
            RunId = 1,
            Timestamp = DateTime.UtcNow,
            PercentageChanges = countryChanges,
            Duration = TimeSpan.FromSeconds(1)
        };

        _calculator.CalculateAsync(countryChanges).Returns(calculatedResults);
        _repository.SaveAnalysisAsync(
            Arg.Any<List<PortfolioRiskResult>>(),
            Arg.Any<Dictionary<string, decimal>>(),
            Arg.Any<DateTime>(),
            Arg.Any<TimeSpan>()).Returns(metadata);

        await _service.ExecuteAnalysisAsync(countryChanges);

        await _repository.Received(1).SaveAnalysisAsync(
            Arg.Any<List<PortfolioRiskResult>>(),
            Arg.Any<Dictionary<string, decimal>>(),
            Arg.Is<DateTime>(d => d <= DateTime.UtcNow),
            Arg.Is<TimeSpan>(ts => ts >= TimeSpan.Zero));
    }

    [Fact]
    public async Task GetAnalysisHistoryAsync_ShouldDelegateToRepository()
    {
        var expectedHistory = new List<PortfolioRiskRunMetadata>
        {
            new()
            {
                RunId = 1,
                Timestamp = DateTime.UtcNow.AddHours(-1),
                PercentageChanges = new Dictionary<string, decimal> { { "GB", -5.0m } },
                Duration = TimeSpan.FromSeconds(1)
            },
            new()
            {
                RunId = 2,
                Timestamp = DateTime.UtcNow,
                PercentageChanges = new Dictionary<string, decimal> { { "US", 3.0m } },
                Duration = TimeSpan.FromSeconds(2)
            }
        };

        _repository.GetAnalysisHistoryAsync().Returns(expectedHistory);

        var history = await _service.GetAnalysisHistoryAsync();

        history.ShouldBe(expectedHistory);
        await _repository.Received(1).GetAnalysisHistoryAsync();
    }

    [Fact]
    public async Task GetAnalysisByIdAsync_ShouldDelegateToRepository()
    {
        var analysisId = 42;
        var expectedResults = new List<PortfolioRiskResult>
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

        _repository.GetAnalysisByIdAsync(analysisId).Returns(expectedResults);

        var results = await _service.GetAnalysisByIdAsync(analysisId);

        results.ShouldBe(expectedResults);
        await _repository.Received(1).GetAnalysisByIdAsync(analysisId);
    }

    [Fact]
    public async Task GetAnalysisByIdAsync_WhenNotFound_ShouldReturnNull()
    {
        var analysisId = 999;
        _repository.GetAnalysisByIdAsync(analysisId).Returns((List<PortfolioRiskResult>?)null);

        var results = await _service.GetAnalysisByIdAsync(analysisId);

        results.ShouldBeNull();
    }

    [Fact]
    public async Task ExecuteAnalysisAsync_WithEmptyCountryChanges_ShouldStillExecute()
    {
        var countryChanges = new Dictionary<string, decimal>();
        var calculatedResults = new List<PortfolioRiskResult>();
        var metadata = new PortfolioRiskRunMetadata
        {
            RunId = 1,
            Timestamp = DateTime.UtcNow,
            PercentageChanges = countryChanges,
            Duration = TimeSpan.FromSeconds(1)
        };

        _calculator.CalculateAsync(countryChanges).Returns(calculatedResults);
        _repository.SaveAnalysisAsync(
            Arg.Any<List<PortfolioRiskResult>>(),
            Arg.Any<Dictionary<string, decimal>>(),
            Arg.Any<DateTime>(),
            Arg.Any<TimeSpan>()).Returns(metadata);

        var result = await _service.ExecuteAnalysisAsync(countryChanges);

        result.Results.ShouldNotBeNull();
        result.Metadata.ShouldNotBeNull();
        await _calculator.Received(1).CalculateAsync(countryChanges);
    }
}
