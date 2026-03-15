using Microsoft.AspNetCore.Mvc;
using PortfolioRisk.Domain.Models;
using PortfolioRisk.Core.Services;

namespace PortfolioRisk.Api.Controllers;

[ApiController]
[Route("api/portfolio-risk")]
public class PortfolioRiskController(
    IPortfolioRiskService portfolioRiskService,
    ICsvDataService csvDataService,
    ILogger<PortfolioRiskController> logger) : ControllerBase
{
    [HttpGet("countries")]
    public async Task<ActionResult<IEnumerable<string>>> GetAvailableCountries()
    {
        try
        {
            logger.LogInformation("Fetching available countries");

            var portfolios = await csvDataService.GetPortfoliosAsync();
            var countries = portfolios
                .Select(p => p.Port_Country)
                .Distinct()
                .OrderBy(c => c)
                .ToList();

            logger.LogInformation("Found {Count} countries", countries.Count);
            return Ok(countries);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error fetching available countries");
            return StatusCode(500, new { message = "An error occurred while fetching countries", error = ex.Message });
        }
    }

    [HttpPost("analyses")]
    public async Task<ActionResult<object>> CreateAnalysis([FromBody] PortfolioRiskRequest request)
    {
        try
        {
            if (request?.CountryPercentageChanges == null || !request.CountryPercentageChanges.Any())
            {
                logger.LogWarning("Invalid request: no country percentage changes provided");
                return BadRequest(new { message = "At least one country percentage change is required" });
            }

            logger.LogInformation("Creating new analysis with {Count} country changes", request.CountryPercentageChanges.Count);

            var (results, metadata) = await portfolioRiskService.ExecuteAnalysisAsync(request.CountryPercentageChanges);

            logger.LogInformation("Analysis {RunId} created successfully with {ResultCount} results",
                metadata.RunId, results.Count);

            return Ok(new
            {
                metadata = new
                {
                    metadata.RunId,
                    metadata.Timestamp,
                    metadata.PercentageChanges,
                    DurationMs = metadata.Duration.TotalMilliseconds
                },
                results
            });
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error creating analysis");
            return StatusCode(500, new { message = "An error occurred while creating the analysis", error = ex.Message });
        }
    }

    [HttpGet("analyses")]
    public async Task<ActionResult<IEnumerable<PortfolioRiskRunMetadata>>> GetAnalysisHistory()
    {
        try
        {
            logger.LogInformation("Fetching analysis history");

            var history = await portfolioRiskService.GetAnalysisHistoryAsync();

            logger.LogInformation("Retrieved {Count} analysis records", history.Count);
            return Ok(history);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error fetching analysis history");
            return StatusCode(500, new { message = "An error occurred while fetching analysis history", error = ex.Message });
        }
    }

    [HttpGet("analyses/{analysisId:int}")]
    public async Task<ActionResult<IEnumerable<PortfolioRiskResult>>> GetAnalysisById(int analysisId)
    {
        try
        {
            logger.LogInformation("Fetching analysis with ID {AnalysisId}", analysisId);

            var results = await portfolioRiskService.GetAnalysisByIdAsync(analysisId);

            if (results == null)
            {
                logger.LogWarning("Analysis with ID {AnalysisId} not found", analysisId);
                return NotFound(new { message = $"Analysis with ID {analysisId} not found" });
            }

            logger.LogInformation("Found {Count} results for analysis {AnalysisId}", results.Count, analysisId);
            return Ok(results);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Error fetching analysis {AnalysisId}", analysisId);
            return StatusCode(500, new { message = "An error occurred while fetching the analysis", error = ex.Message });
        }
    }
}
