using PortfolioRisk.Domain.Models;
using Microsoft.Extensions.Logging;

namespace PortfolioRisk.Core.Services;

public class PortfolioRiskService(
    IPortfolioRiskCalculator calculator,
    IPortfolioRiskRepository repository,
    ILogger<PortfolioRiskService> logger) : IPortfolioRiskService
{
    private readonly IPortfolioRiskCalculator _calculator = calculator;
    private readonly IPortfolioRiskRepository _repository = repository;
    private readonly ILogger<PortfolioRiskService> _logger = logger;

    public async Task<(List<PortfolioRiskResult> Results, PortfolioRiskRunMetadata Metadata)> ExecuteAnalysisAsync(
        Dictionary<string, decimal> countryPercentageChanges)
    {
        var startTime = DateTime.UtcNow;
        _logger.LogInformation("Starting portfolio risk analysis at {StartTime}", startTime);

        var results = await _calculator.CalculateAsync(countryPercentageChanges);
        var duration = DateTime.UtcNow - startTime;

        var metadata = await _repository.SaveAnalysisAsync(results, countryPercentageChanges, startTime, duration);

        _logger.LogInformation("Portfolio risk analysis {RunId} completed in {Duration}ms",
            metadata.RunId, duration.TotalMilliseconds);

        return (results, metadata);
    }

    public async Task<List<PortfolioRiskRunMetadata>> GetAnalysisHistoryAsync()
    {
        return await _repository.GetAnalysisHistoryAsync();
    }

    public async Task<List<PortfolioRiskResult>?> GetAnalysisByIdAsync(int analysisId)
    {
        return await _repository.GetAnalysisByIdAsync(analysisId);
    }
}
