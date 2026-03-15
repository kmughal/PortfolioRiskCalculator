namespace PortfolioRisk.Domain.Models;

public class PortfolioRiskRequest
{
    public Dictionary<string, decimal> CountryPercentageChanges { get; set; } = new();
}

public class PortfolioRiskResult
{
    public string PortfolioName { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public decimal TotalOutstandingLoanAmount { get; set; }
    public decimal ScenarioCollateralValue { get; set; }
    public decimal ExpectedLoss { get; set; }
}

public class PortfolioRiskRunMetadata
{
    public int RunId { get; set; }
    public DateTime Timestamp { get; set; }
    public Dictionary<string, decimal> PercentageChanges { get; set; } = new();
    public TimeSpan Duration { get; set; }
}
