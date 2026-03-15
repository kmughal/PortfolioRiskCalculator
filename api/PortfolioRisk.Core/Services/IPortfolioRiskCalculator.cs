using PortfolioRisk.Domain.Models;

namespace PortfolioRisk.Core.Services;

public interface IPortfolioRiskCalculator
{
    Task<List<PortfolioRiskResult>> CalculateAsync(Dictionary<string, decimal> countryPercentageChanges);
}
