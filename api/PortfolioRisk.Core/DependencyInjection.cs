using Microsoft.Extensions.DependencyInjection;
using PortfolioRisk.Core.Services;

namespace PortfolioRisk.Core;

public static class DependencyInjection
{
    public static IServiceCollection AddCore(this IServiceCollection services)
    {
        // Register Core business logic services only
        // Infrastructure implementations (Repository, CsvDataService)
        // are registered in PortfolioRisk.Infrastructure.DependencyInjection

        services.AddScoped<IPortfolioRiskCalculator, PortfolioRiskCalculator>();
        services.AddScoped<IPortfolioRiskService, PortfolioRiskService>();

        return services;
    }
}
