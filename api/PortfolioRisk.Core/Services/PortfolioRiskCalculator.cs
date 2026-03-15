using PortfolioRisk.Domain.Models;

namespace PortfolioRisk.Core.Services;

public class PortfolioRiskCalculator(ICsvDataService csvDataService) : IPortfolioRiskCalculator
{
    private readonly ICsvDataService _csvDataService = csvDataService;

    public async Task<List<PortfolioRiskResult>> CalculateAsync(Dictionary<string, decimal> countryPercentageChanges)
    {
        var (portfolios, loans, ratingDict) = await LoadDataAsync();
        var loansByPortfolio = loans.GroupBy(l => l.Port_ID);

        var results = new List<PortfolioRiskResult>();

        foreach (var portfolioGroup in loansByPortfolio)
        {
            var portfolio = portfolios.FirstOrDefault(p => p.Port_ID == portfolioGroup.Key);
            if (portfolio == null) continue;

            var percentageChange = GetPercentageChangeForCountry(
                countryPercentageChanges,
                portfolio.Port_Country);

            var result = CalculatePortfolioResult(
                portfolio,
                portfolioGroup,
                percentageChange,
                ratingDict);

            results.Add(result);
        }

        return results;
    }

    private async Task<(List<Portfolio> Portfolios, List<Loan> Loans, Dictionary<string, int> RatingDict)> LoadDataAsync()
    {
        var portfolios = await _csvDataService.GetPortfoliosAsync();
        var loans = await _csvDataService.GetLoansAsync();
        var ratings = await _csvDataService.GetRatingsAsync();

        var ratingDict = ratings.ToDictionary(
            r => r.RatingCode,
            r => r.ProbablilityOfDefault);

        return (portfolios, loans, ratingDict);
    }

    private static decimal GetPercentageChangeForCountry(
        Dictionary<string, decimal> countryPercentageChanges,
        string country)
    {
        return countryPercentageChanges.TryGetValue(country, out var change) ? change : 0;
    }

    private static PortfolioRiskResult CalculatePortfolioResult(
        Portfolio portfolio,
        IEnumerable<Loan> portfolioLoans,
        decimal percentageChange,
        Dictionary<string, int> ratingDict)
    {
        var metrics = AggregatePortfolioMetrics(portfolioLoans, percentageChange, ratingDict);

        return new PortfolioRiskResult
        {
            PortfolioName = portfolio.Port_Name,
            Country = portfolio.Port_Country,
            TotalOutstandingLoanAmount = Math.Round(metrics.TotalOutstanding, 2),
            ScenarioCollateralValue = Math.Round(metrics.TotalCollateral, 2),
            ExpectedLoss = Math.Round(metrics.TotalExpectedLoss, 2)
        };
    }

    private static PortfolioMetrics AggregatePortfolioMetrics(
        IEnumerable<Loan> loans,
        decimal percentageChange,
        Dictionary<string, int> ratingDict)
    {
        decimal totalOutstandingAmount = 0;
        decimal totalCollateralValue = 0;
        decimal totalExpectedLoss = 0;

        foreach (var loan in loans)
        {
            var scenarioCollateral = CalculateScenarioCollateralValue(
                loan.CollateralValue,
                percentageChange);

            totalOutstandingAmount += loan.OutstandingAmount;
            totalCollateralValue += scenarioCollateral;

            if (ratingDict.TryGetValue(loan.CreditRating, out var probabilityOfDefault))
            {
                var expectedLoss = CalculateExpectedLoss(
                    loan.OutstandingAmount,
                    scenarioCollateral,
                    probabilityOfDefault);

                totalExpectedLoss += expectedLoss;
            }
        }

        return new PortfolioMetrics(totalOutstandingAmount, totalCollateralValue, totalExpectedLoss);
    }

    private static decimal CalculateScenarioCollateralValue(
        decimal collateralValue,
        decimal percentageChange)
    {
        return collateralValue * (1 + percentageChange / 100m);
    }

    private static decimal CalculateExpectedLoss(
        decimal outstandingAmount,
        decimal scenarioCollateralValue,
        int probabilityOfDefault)
    {
        var recoveryRate = scenarioCollateralValue / outstandingAmount;
        var lossGivenDefault = 1 - Math.Min(recoveryRate, 1);
        return (probabilityOfDefault / 100m) * lossGivenDefault * outstandingAmount;
    }
}
