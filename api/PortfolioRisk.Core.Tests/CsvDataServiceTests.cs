using Xunit;
using Shouldly;
using PortfolioRisk.Core.Services;
using PortfolioRisk.Infrastructure.Services;
using System.IO;
using System.Threading.Tasks;

namespace PortfolioRisk.Core.Tests;

public class CsvDataServiceTests
{
    private readonly string _testDataPath;

    public CsvDataServiceTests()
    {
        _testDataPath = Path.Combine(Directory.GetCurrentDirectory(), "TestData");
    }

    [Fact]
    public async Task GetPortfoliosAsync_ShouldLoadPortfoliosFromCsv()
    {
        var service = new CsvDataService(_testDataPath);

        var portfolios = await service.GetPortfoliosAsync();

        portfolios.ShouldNotBeNull();
        portfolios.Count.ShouldBe(2);
        portfolios[0].Port_ID.ShouldBe(1);
        portfolios[0].Port_Name.ShouldBe("PORT01");
        portfolios[0].Port_Country.ShouldBe("GB");
        portfolios[0].Port_CCY.ShouldBe("GBP");
    }

    [Fact]
    public async Task GetPortfoliosAsync_ShouldCacheResults()
    {
        var service = new CsvDataService(_testDataPath);

        var portfolios1 = await service.GetPortfoliosAsync();
        var portfolios2 = await service.GetPortfoliosAsync();

        portfolios1.ShouldBeSameAs(portfolios2);
    }

    [Fact]
    public async Task GetLoansAsync_ShouldLoadLoansFromCsv()
    {
        var service = new CsvDataService(_testDataPath);

        var loans = await service.GetLoansAsync();

        loans.ShouldNotBeNull();
        loans.Count.ShouldBe(3);
        loans[0].Loan_ID.ShouldBe(1);
        loans[0].Port_ID.ShouldBe(1);
        loans[0].OutstandingAmount.ShouldBe(90000);
        loans[0].CollateralValue.ShouldBe(95000);
        loans[0].CreditRating.ShouldBe("AA");
    }

    [Fact]
    public async Task GetRatingsAsync_ShouldLoadRatingsFromCsv()
    {
        var service = new CsvDataService(_testDataPath);

        var ratings = await service.GetRatingsAsync();

        ratings.ShouldNotBeNull();
        ratings.Count.ShouldBe(7);
        ratings[0].RatingCode.ShouldBe("AAA");
        ratings[0].ProbablilityOfDefault.ShouldBe(1);
        ratings[1].RatingCode.ShouldBe("AA");
        ratings[1].ProbablilityOfDefault.ShouldBe(10);
    }

    [Fact]
    public async Task ClearCache_ShouldInvalidateCachedData()
    {
        var service = new CsvDataService(_testDataPath);
        var portfolios1 = await service.GetPortfoliosAsync();

        service.ClearCache();
        var portfolios2 = await service.GetPortfoliosAsync();

        portfolios1.ShouldNotBeSameAs(portfolios2);
    }
}
