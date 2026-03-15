using PortfolioRisk.Domain.Models;
using PortfolioRisk.Core.Services;
using PortfolioRisk.Infrastructure.Data;
using PortfolioRisk.Infrastructure.Entities;
using Microsoft.EntityFrameworkCore;

namespace PortfolioRisk.Infrastructure.Repositories;

public class PortfolioRiskRepository(PortfolioRiskDbContext dbContext) : IPortfolioRiskRepository
{
    private readonly PortfolioRiskDbContext _dbContext = dbContext;

    public async Task<PortfolioRiskRunMetadata> SaveAnalysisAsync(
        List<PortfolioRiskResult> results,
        Dictionary<string, decimal> countryPercentageChanges,
        DateTime startTime,
        TimeSpan duration)
    {
        // Save run metadata first to generate RunId
        var runMetadata = new PortfolioRiskRun
        {
            Timestamp = startTime,
            PercentageChangesJson = System.Text.Json.JsonSerializer.Serialize(countryPercentageChanges),
            DurationMs = (int)duration.TotalMilliseconds
        };

        _dbContext.PortfolioRiskRuns.Add(runMetadata);
        await _dbContext.SaveChangesAsync();
        
        var resultEntities = MapToResultEntities(results, runMetadata.RunId);
        _dbContext.PortfolioRiskResults.AddRange(resultEntities);
        await _dbContext.SaveChangesAsync();

        return new PortfolioRiskRunMetadata
        {
            RunId = runMetadata.RunId,
            Timestamp = startTime,
            PercentageChanges = countryPercentageChanges,
            Duration = duration
        };
    }

    public async Task<List<PortfolioRiskRunMetadata>> GetAnalysisHistoryAsync()
    {
        var runs = await _dbContext.PortfolioRiskRuns
            .OrderByDescending(r => r.Timestamp)
            .Take(50)
            .ToListAsync();

        return [.. runs.Select(r => new PortfolioRiskRunMetadata
        {
            RunId = r.RunId,
            Timestamp = r.Timestamp,
            PercentageChanges = System.Text.Json.JsonSerializer.Deserialize<Dictionary<string, decimal>>(r.PercentageChangesJson) ?? new(),
            Duration = TimeSpan.FromMilliseconds(r.DurationMs)
        })];
    }

    public async Task<List<PortfolioRiskResult>?> GetAnalysisByIdAsync(int analysisId)
    {
        var results = await _dbContext.PortfolioRiskResults
            .Where(r => r.RunId == analysisId)
            .ToListAsync();

        if (results.Count == 0) return null;

        return [.. results.Select(r => new PortfolioRiskResult
        {
            PortfolioName = r.PortfolioName,
            Country = r.Country,
            TotalOutstandingLoanAmount = r.TotalOutstandingLoanAmount,
            ScenarioCollateralValue = r.ScenarioCollateralValue,
            ExpectedLoss = r.ExpectedLoss
        })];
    }

    private static List<PortfolioRiskResultEntity> MapToResultEntities(
        List<PortfolioRiskResult> results,
        int runId)
    {
        return [.. results.Select(r => new PortfolioRiskResultEntity
        {
            RunId = runId,
            PortfolioName = r.PortfolioName,
            Country = r.Country,
            TotalOutstandingLoanAmount = r.TotalOutstandingLoanAmount,
            ScenarioCollateralValue = r.ScenarioCollateralValue,
            ExpectedLoss = r.ExpectedLoss
        })];
    }
}
