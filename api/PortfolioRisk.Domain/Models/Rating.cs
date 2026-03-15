namespace PortfolioRisk.Domain.Models;

public class Rating
{
    public string RatingCode { get; set; } = string.Empty;
    public int ProbablilityOfDefault { get; set; }
}
