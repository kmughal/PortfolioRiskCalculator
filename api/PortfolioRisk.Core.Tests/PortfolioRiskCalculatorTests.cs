using Xunit;
using Shouldly;
using NSubstitute;
using PortfolioRisk.Domain.Models;
using PortfolioRisk.Core.Services;

namespace PortfolioRisk.Core.Tests;

public class PortfolioRiskCalculatorTests
{
    private readonly ICsvDataService _csvDataService;
    private readonly PortfolioRiskCalculator _calculator;

    public PortfolioRiskCalculatorTests()
    {
        _csvDataService = Substitute.For<ICsvDataService>();
        _calculator = new PortfolioRiskCalculator(_csvDataService);
    }

    [Fact]
    public async Task CalculateAsync_WithNoCountryChanges_ShouldCalculateWithZeroPercentageChange()
    {
        var portfolios = new List<Portfolio>
        {
            new() { Port_ID = 1, Port_Name = "PORT01", Port_Country = "GB", Port_CCY = "GBP" }
        };

        var loans = new List<Loan>
        {
            new() { Loan_ID = 1, Port_ID = 1, OutstandingAmount = 100000, CollateralValue = 100000, CreditRating = "AA" }
        };

        var ratings = new List<Rating>
        {
            new() { RatingCode = "AA", ProbablilityOfDefault = 10 }
        };

        _csvDataService.GetPortfoliosAsync().Returns(portfolios);
        _csvDataService.GetLoansAsync().Returns(loans);
        _csvDataService.GetRatingsAsync().Returns(ratings);

        var countryChanges = new Dictionary<string, decimal>();

        var results = await _calculator.CalculateAsync(countryChanges);

        results.Count.ShouldBe(1);
        results[0].PortfolioName.ShouldBe("PORT01");
        results[0].Country.ShouldBe("GB");
        results[0].TotalOutstandingLoanAmount.ShouldBe(100000);
        results[0].ScenarioCollateralValue.ShouldBe(100000);
        results[0].ExpectedLoss.ShouldBe(0);
    }

    [Fact]
    public async Task CalculateAsync_WithNegativePercentageChange_ShouldCalculateCorrectly()
    {
        var portfolios = new List<Portfolio>
        {
            new() { Port_ID = 1, Port_Name = "PORT01", Port_Country = "GB", Port_CCY = "GBP" }
        };

        var loans = new List<Loan>
        {
            new() { Loan_ID = 1, Port_ID = 1, OutstandingAmount = 180000, CollateralValue = 190000, CreditRating = "BBB" }
        };

        var ratings = new List<Rating>
        {
            new() { RatingCode = "BBB", ProbablilityOfDefault = 40 }
        };

        _csvDataService.GetPortfoliosAsync().Returns(portfolios);
        _csvDataService.GetLoansAsync().Returns(loans);
        _csvDataService.GetRatingsAsync().Returns(ratings);

        var countryChanges = new Dictionary<string, decimal> { { "GB", -10.0m } };

        var results = await _calculator.CalculateAsync(countryChanges);

        results.Count.ShouldBe(1);
        results[0].ScenarioCollateralValue.ShouldBe(171000);
        results[0].ExpectedLoss.ShouldBe(3600);
    }

    [Fact]
    public async Task CalculateAsync_WithMultipleLoansInSamePortfolio_ShouldAggregateCorrectly()
    {
        var portfolios = new List<Portfolio>
        {
            new() { Port_ID = 1, Port_Name = "PORT01", Port_Country = "GB", Port_CCY = "GBP" }
        };

        var loans = new List<Loan>
        {
            new() { Loan_ID = 1, Port_ID = 1, OutstandingAmount = 90000, CollateralValue = 95000, CreditRating = "AA" },
            new() { Loan_ID = 2, Port_ID = 1, OutstandingAmount = 180000, CollateralValue = 190000, CreditRating = "BBB" },
            new() { Loan_ID = 3, Port_ID = 1, OutstandingAmount = 150000, CollateralValue = 160000, CreditRating = "A" }
        };

        var ratings = new List<Rating>
        {
            new() { RatingCode = "AA", ProbablilityOfDefault = 10 },
            new() { RatingCode = "BBB", ProbablilityOfDefault = 40 },
            new() { RatingCode = "A", ProbablilityOfDefault = 25 }
        };

        _csvDataService.GetPortfoliosAsync().Returns(portfolios);
        _csvDataService.GetLoansAsync().Returns(loans);
        _csvDataService.GetRatingsAsync().Returns(ratings);

        var countryChanges = new Dictionary<string, decimal> { { "GB", -5.0m } };

        var results = await _calculator.CalculateAsync(countryChanges);

        results.Count.ShouldBe(1);
        results[0].TotalOutstandingLoanAmount.ShouldBe(420000);
        results[0].ScenarioCollateralValue.ShouldBe(422750);
    }

    [Fact]
    public async Task CalculateAsync_WithMultiplePortfolios_ShouldReturnSeparateResults()
    {
        var portfolios = new List<Portfolio>
        {
            new() { Port_ID = 1, Port_Name = "PORT01", Port_Country = "GB", Port_CCY = "GBP" },
            new() { Port_ID = 2, Port_Name = "PORT02", Port_Country = "US", Port_CCY = "USD" }
        };

        var loans = new List<Loan>
        {
            new() { Loan_ID = 1, Port_ID = 1, OutstandingAmount = 100000, CollateralValue = 100000, CreditRating = "AA" },
            new() { Loan_ID = 2, Port_ID = 2, OutstandingAmount = 200000, CollateralValue = 200000, CreditRating = "AA" }
        };

        var ratings = new List<Rating>
        {
            new() { RatingCode = "AA", ProbablilityOfDefault = 10 }
        };

        _csvDataService.GetPortfoliosAsync().Returns(portfolios);
        _csvDataService.GetLoansAsync().Returns(loans);
        _csvDataService.GetRatingsAsync().Returns(ratings);

        var countryChanges = new Dictionary<string, decimal>
        {
            { "GB", -10.0m },
            { "US", 5.0m }
        };

        var results = await _calculator.CalculateAsync(countryChanges);

        results.Count.ShouldBe(2);
        results.ShouldContain(r => r.PortfolioName == "PORT01" && r.Country == "GB");
        results.ShouldContain(r => r.PortfolioName == "PORT02" && r.Country == "US");
    }

    [Fact]
    public async Task CalculateAsync_WithUnknownRating_ShouldSkipExpectedLossCalculation()
    {
        var portfolios = new List<Portfolio>
        {
            new() { Port_ID = 1, Port_Name = "PORT01", Port_Country = "GB", Port_CCY = "GBP" }
        };

        var loans = new List<Loan>
        {
            new() { Loan_ID = 1, Port_ID = 1, OutstandingAmount = 100000, CollateralValue = 100000, CreditRating = "UNKNOWN" }
        };

        var ratings = new List<Rating>
        {
            new() { RatingCode = "AA", ProbablilityOfDefault = 10 }
        };

        _csvDataService.GetPortfoliosAsync().Returns(portfolios);
        _csvDataService.GetLoansAsync().Returns(loans);
        _csvDataService.GetRatingsAsync().Returns(ratings);

        var countryChanges = new Dictionary<string, decimal> { { "GB", -5.0m } };

        var results = await _calculator.CalculateAsync(countryChanges);

        results.Count.ShouldBe(1);
        results[0].ExpectedLoss.ShouldBe(0);
    }

    [Fact]
    public async Task CalculateAsync_WithLoansHavingNoMatchingPortfolio_ShouldSkipThem()
    {
        var portfolios = new List<Portfolio>
        {
            new() { Port_ID = 1, Port_Name = "PORT01", Port_Country = "GB", Port_CCY = "GBP" }
        };

        var loans = new List<Loan>
        {
            new() { Loan_ID = 1, Port_ID = 1, OutstandingAmount = 100000, CollateralValue = 100000, CreditRating = "AA" },
            new() { Loan_ID = 2, Port_ID = 999, OutstandingAmount = 200000, CollateralValue = 200000, CreditRating = "AA" }
        };

        var ratings = new List<Rating>
        {
            new() { RatingCode = "AA", ProbablilityOfDefault = 10 }
        };

        _csvDataService.GetPortfoliosAsync().Returns(portfolios);
        _csvDataService.GetLoansAsync().Returns(loans);
        _csvDataService.GetRatingsAsync().Returns(ratings);

        var countryChanges = new Dictionary<string, decimal> { { "GB", -5.0m } };

        var results = await _calculator.CalculateAsync(countryChanges);

        results.Count.ShouldBe(1);
        results[0].PortfolioName.ShouldBe("PORT01");
    }

    [Fact]
    public async Task CalculateAsync_ShouldRoundResultsTo2DecimalPlaces()
    {
        var portfolios = new List<Portfolio>
        {
            new() { Port_ID = 1, Port_Name = "PORT01", Port_Country = "GB", Port_CCY = "GBP" }
        };

        var loans = new List<Loan>
        {
            new() { Loan_ID = 1, Port_ID = 1, OutstandingAmount = 100000, CollateralValue = 95000, CreditRating = "AA" }
        };

        var ratings = new List<Rating>
        {
            new() { RatingCode = "AA", ProbablilityOfDefault = 10 }
        };

        _csvDataService.GetPortfoliosAsync().Returns(portfolios);
        _csvDataService.GetLoansAsync().Returns(loans);
        _csvDataService.GetRatingsAsync().Returns(ratings);

        var countryChanges = new Dictionary<string, decimal> { { "GB", -3.33m } };

        var results = await _calculator.CalculateAsync(countryChanges);

        results[0].ScenarioCollateralValue.ToString().Split('.')[1].Length.ShouldBeLessThanOrEqualTo(2);
    }
}
