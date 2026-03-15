using PortfolioRisk.Domain.Models;

namespace PortfolioRisk.Core.Services;

public interface ICsvDataService
{
    Task<List<Portfolio>> GetPortfoliosAsync();
    Task<List<Loan>> GetLoansAsync();
    Task<List<Rating>> GetRatingsAsync();
}
