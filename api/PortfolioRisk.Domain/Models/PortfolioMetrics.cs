namespace PortfolioRisk.Domain.Models;

public record PortfolioMetrics(
    decimal TotalOutstanding,
    decimal TotalCollateral,
    decimal TotalExpectedLoss);
