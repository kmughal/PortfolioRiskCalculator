using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using PortfolioRisk.Infrastructure.Data;
using PortfolioRisk.Infrastructure.Repositories;
using PortfolioRisk.Infrastructure.Services;
using PortfolioRisk.Core.Services;

namespace PortfolioRisk.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        string connectionString,
        string basePath)
    {
        // Database
        services.AddDbContext<PortfolioRiskDbContext>(options =>
            options.UseSqlite(connectionString));

        // Repositories
        services.AddScoped<IPortfolioRiskRepository, PortfolioRiskRepository>();

        // Services
        services.AddSingleton<ICsvDataService>(new CsvDataService(basePath));

        return services;
    }

    public static void ApplyMigrations(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<PortfolioRiskDbContext>();
        dbContext.Database.Migrate();
    }
}
