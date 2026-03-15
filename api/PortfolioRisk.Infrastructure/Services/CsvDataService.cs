using CsvHelper;
using CsvHelper.Configuration;
using System.Globalization;
using PortfolioRisk.Domain.Models;

using PortfolioRisk.Core.Services;
namespace PortfolioRisk.Infrastructure.Services;

public class CsvDataService(string basePath) : ICsvDataService
{
    private readonly string _basePath = basePath;
    private List<Portfolio>? _portfolios;
    private List<Loan>? _loans;
    private List<Rating>? _ratings;

    public Task<List<Portfolio>> GetPortfoliosAsync()
    {
        if (_portfolios != null) return Task.FromResult(_portfolios);

        var portfolioPath = Path.Combine(_basePath, "portfolios.csv");
        using var reader = new StreamReader(portfolioPath);
        using var csv = new CsvReader(reader, new CsvConfiguration(CultureInfo.InvariantCulture)
        {
            HeaderValidated = null,
            MissingFieldFound = null
        });

        _portfolios = [.. csv.GetRecords<Portfolio>()];
        return Task.FromResult(_portfolios);
    }

    public Task<List<Loan>> GetLoansAsync()
    {
        if (_loans != null) return Task.FromResult(_loans);

        var loanPath = Path.Combine(_basePath, "loans.csv");
        using var reader = new StreamReader(loanPath);
        using var csv = new CsvReader(reader, new CsvConfiguration(CultureInfo.InvariantCulture)
        {
            HeaderValidated = null,
            MissingFieldFound = null
        });

        _loans = csv.GetRecords<Loan>().ToList();
        return Task.FromResult(_loans);
    }

    public Task<List<Rating>> GetRatingsAsync()
    {
        if (_ratings != null) return Task.FromResult(_ratings);

        var ratingPath = Path.Combine(_basePath, "ratings.csv");
        using var reader = new StreamReader(ratingPath);
        using var csv = new CsvReader(reader, new CsvConfiguration(CultureInfo.InvariantCulture)
        {
            HeaderValidated = null,
            MissingFieldFound = null,
            PrepareHeaderForMatch = args => args.Header.ToLower()
        });

        csv.Context.RegisterClassMap<RatingMap>();
        _ratings = csv.GetRecords<Rating>().ToList();
        return Task.FromResult(_ratings);
    }

    public void ClearCache()
    {
        _portfolios = null;
        _loans = null;
        _ratings = null;
    }
}

public class RatingMap : ClassMap<Rating>
{
    public RatingMap()
    {
        Map(m => m.RatingCode).Name("Rating");
        Map(m => m.ProbablilityOfDefault).Name("ProbablilityOfDefault");
    }
}
