using PortfolioRisk.Core;
using PortfolioRisk.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", builder =>
    {
        builder.AllowAnyOrigin()
               .AllowAnyMethod()
               .AllowAnyHeader();
    });
});

// Register layers in correct order: Infrastructure -> Core
builder.Services.AddInfrastructure("Data Source=portfoliorisk.db", builder.Environment.ContentRootPath);
builder.Services.AddCore();

var app = builder.Build();

PortfolioRisk.Infrastructure.DependencyInjection.ApplyMigrations(app.Services);

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowAll");
app.UseStaticFiles();
app.MapControllers();

app.MapFallbackToFile("index.html");

app.Run();
