namespace PortfolioRisk.Domain.Models;

public class Loan
{
    public int Loan_ID { get; set; }
    public int Port_ID { get; set; }
    public decimal OriginalLoanAmount { get; set; }
    public decimal OutstandingAmount { get; set; }
    public decimal CollateralValue { get; set; }
    public string CreditRating { get; set; } = string.Empty;

    public Portfolio? Portfolio { get; set; }
}
