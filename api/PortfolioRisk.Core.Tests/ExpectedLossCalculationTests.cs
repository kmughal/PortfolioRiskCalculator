using Xunit;
using Shouldly;
using PortfolioRisk.Domain.Models;
using System.Collections.Generic;

namespace PortfolioRisk.Core.Tests;

public class ExpectedLossCalculationTests
{
    [Theory]
    [InlineData(100000, -5.0, 95000)]      // 5% decrease
    [InlineData(100000, 10.0, 110000)]     // 10% increase
    [InlineData(100000, 0.0, 100000)]      // No change
    [InlineData(100000, -10.5, 89500)]     // 10.5% decrease
    public void ScenarioCollateralValue_ShouldBeCalculatedCorrectly(
        decimal collateralValue,
        decimal percentageChange,
        decimal expected)
    {
        var scenarioCollateralValue = collateralValue * (1 + percentageChange / 100m);

        scenarioCollateralValue.ShouldBe(expected);
    }

    [Theory]
    [InlineData(90000, 95000, 1.0556)]     // Recovery rate > 1
    [InlineData(100000, 80000, 0.8)]       // Recovery rate < 1
    [InlineData(100000, 100000, 1.0)]      // Recovery rate = 1
    public void RecoveryRate_ShouldBeCalculatedCorrectly(
        decimal outstandingAmount,
        decimal scenarioCollateralValue,
        double expectedRecoveryRate)
    {
        var recoveryRate = scenarioCollateralValue / outstandingAmount;

        ((double)recoveryRate).ShouldBe(expectedRecoveryRate, 0.0001);
    }

    [Theory]
    [InlineData(0.8, 0.2)]      // RR = 0.8, LGD = 0.2
    [InlineData(1.0, 0.0)]      // RR = 1.0, LGD = 0.0 (fully covered)
    [InlineData(1.1, 0.0)]      // RR > 1.0, LGD = 0.0 (overcollateralized)
    [InlineData(0.5, 0.5)]      // RR = 0.5, LGD = 0.5
    public void LossGivenDefault_ShouldBeCalculatedCorrectly(
        decimal recoveryRate,
        decimal expectedLGD)
    {
        var lossGivenDefault = 1 - Math.Min(recoveryRate, 1);

        lossGivenDefault.ShouldBe(expectedLGD);
    }

    [Theory]
    [InlineData(10, 0.2, 100000, 2000)]     // AA rating (10% PD), LGD 0.2, 100k outstanding
    [InlineData(40, 0.5, 100000, 20000)]    // BBB rating (40% PD), LGD 0.5, 100k outstanding
    [InlineData(25, 0.3, 200000, 15000)]    // A rating (25% PD), LGD 0.3, 200k outstanding
    [InlineData(10, 0.0, 100000, 0)]        // AA rating but fully collateralized (LGD = 0)
    public void ExpectedLoss_ShouldBeCalculatedCorrectly(
        int probabilityOfDefault,
        decimal lossGivenDefault,
        decimal outstandingAmount,
        decimal expectedLoss)
    {
        var calculatedExpectedLoss = (probabilityOfDefault / 100m) * lossGivenDefault * outstandingAmount;

        calculatedExpectedLoss.ShouldBe(expectedLoss);
    }

    [Fact]
    public void CompleteStressTestCalculation_ShouldMatchExpectedResult()
    {
        var loan = new Loan
        {
            Loan_ID = 1,
            Port_ID = 1,
            OutstandingAmount = 90000,
            CollateralValue = 95000,
            CreditRating = "AA"
        };
        var probabilityOfDefault = 10; // AA rating
        var percentageChange = -5.0m;

        var scenarioCollateralValue = loan.CollateralValue * (1 + percentageChange / 100m);
        scenarioCollateralValue.ShouldBe(90250);

        var recoveryRate = scenarioCollateralValue / loan.OutstandingAmount;
        recoveryRate.ShouldBe(1.0028m, 0.0001m);

        var lossGivenDefault = 1 - Math.Min(recoveryRate, 1);
        lossGivenDefault.ShouldBe(0);

        var expectedLoss = (probabilityOfDefault / 100m) * lossGivenDefault * loan.OutstandingAmount;
        expectedLoss.ShouldBe(0);
    }

    [Fact]
    public void CompleteStressTestCalculation_UndercollateralizedLoan()
    {
        var loan = new Loan
        {
            Loan_ID = 2,
            Port_ID = 1,
            OutstandingAmount = 180000,
            CollateralValue = 190000,
            CreditRating = "BBB"
        };
        var probabilityOfDefault = 40; // BBB rating
        var percentageChange = -10.0m; // 10% drop in house prices

        var scenarioCollateralValue = loan.CollateralValue * (1 + percentageChange / 100m);
        scenarioCollateralValue.ShouldBe(171000);

        var recoveryRate = scenarioCollateralValue / loan.OutstandingAmount;
        recoveryRate.ShouldBe(0.95m);

        var lossGivenDefault = 1 - Math.Min(recoveryRate, 1);
        lossGivenDefault.ShouldBe(0.05m);

        var expectedLoss = (probabilityOfDefault / 100m) * lossGivenDefault * loan.OutstandingAmount;
        expectedLoss.ShouldBe(3600);
    }

    [Fact]
    public void AggregatedResults_ShouldSumCorrectly()
    {
        var portfolioLoans = new List<(decimal outstanding, decimal expectedLoss)>
        {
            (90000, 0),
            (180000, 3600),
            (150000, 2500)
        };

        decimal totalOutstanding = 0;
        decimal totalExpectedLoss = 0;
        foreach (var loan in portfolioLoans)
        {
            totalOutstanding += loan.outstanding;
            totalExpectedLoss += loan.expectedLoss;
        }

        totalOutstanding.ShouldBe(420000);
        totalExpectedLoss.ShouldBe(6100);
    }
}
