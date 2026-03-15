namespace PortfolioRisk.Infrastructure.Entities;

public class PortfolioRiskResultEntity
{
    public int Id { get; set; }
    public int RunId { get; set; }
    public string PortfolioName { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public decimal TotalOutstandingLoanAmount { get; set; }
    public decimal ScenarioCollateralValue { get; set; }
    public decimal ExpectedLoss { get; set; }
}
