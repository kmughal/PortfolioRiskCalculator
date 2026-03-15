using PortfolioRisk.Domain.Models;

namespace PortfolioRisk.Core.Services;

public interface IPortfolioRiskRepository
{
    Task<PortfolioRiskRunMetadata> SaveAnalysisAsync(
        List<PortfolioRiskResult> results,
        Dictionary<string, decimal> countryPercentageChanges,
        DateTime startTime,
        TimeSpan duration);

    Task<List<PortfolioRiskRunMetadata>> GetAnalysisHistoryAsync();

    Task<List<PortfolioRiskResult>?> GetAnalysisByIdAsync(int analysisId);
}
