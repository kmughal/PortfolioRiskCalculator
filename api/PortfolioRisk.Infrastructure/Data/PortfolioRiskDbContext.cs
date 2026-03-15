using Microsoft.EntityFrameworkCore;
using PortfolioRisk.Infrastructure.Entities;

namespace PortfolioRisk.Infrastructure.Data;

public class PortfolioRiskDbContext(DbContextOptions<PortfolioRiskDbContext> options) : DbContext(options)
{
    public DbSet<PortfolioRiskRun> PortfolioRiskRuns { get; set; }
    public DbSet<PortfolioRiskResultEntity> PortfolioRiskResults { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<PortfolioRiskRun>(entity =>
        {
            entity.HasKey(e => e.RunId);
            entity.Property(e => e.RunId).ValueGeneratedOnAdd();
            entity.Property(e => e.Timestamp).IsRequired();
            entity.Property(e => e.PercentageChangesJson).IsRequired();
            entity.Property(e => e.DurationMs).IsRequired();
        });

        modelBuilder.Entity<PortfolioRiskResultEntity>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).ValueGeneratedOnAdd();
            entity.Property(e => e.PortfolioName).IsRequired();
            entity.Property(e => e.Country).IsRequired();
            entity.Property(e => e.TotalOutstandingLoanAmount).HasPrecision(18, 2);
            entity.Property(e => e.ScenarioCollateralValue).HasPrecision(18, 2);
            entity.Property(e => e.ExpectedLoss).HasPrecision(18, 2);

            entity.HasOne<PortfolioRiskRun>()
                .WithMany()
                .HasForeignKey(e => e.RunId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
