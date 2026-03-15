namespace PortfolioRisk.Infrastructure.Entities;

public class PortfolioRiskRun
{
    public int RunId { get; set; }
    public DateTime Timestamp { get; set; }
    public string PercentageChangesJson { get; set; } = string.Empty;
    public int DurationMs { get; set; }
}
