using PortfolioRisk.Domain.Models;

namespace PortfolioRisk.Core.Services;

public interface IPortfolioRiskService
{
    Task<(List<PortfolioRiskResult> Results, PortfolioRiskRunMetadata Metadata)> ExecuteAnalysisAsync(
        Dictionary<string, decimal> countryPercentageChanges);

    Task<List<PortfolioRiskRunMetadata>> GetAnalysisHistoryAsync();

    Task<List<PortfolioRiskResult>?> GetAnalysisByIdAsync(int analysisId);
}
