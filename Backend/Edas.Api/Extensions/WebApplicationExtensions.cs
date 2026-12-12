using Edas.Api.Data;
using Edas.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Edas.Api.Extensions;

public static partial class WebApplicationExtensions
{
    // Apply migrations in Development or when explicitly enabled. Only Development seeds demo data.
    public static void InitializeDatabase(this WebApplication app)
    {
        var development = app.Environment.IsDevelopment();
        if (!development && !app.Configuration.GetValue<bool>("Database:MigrateOnStartup")) return;

        using var scope = app.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        LogApplyingMigrations(app.Logger);
        db.Database.Migrate();
        if (development)
            Seeder.Run(db, scope.ServiceProvider.GetRequiredService<IPasswordHasher<Staff>>(), app.Configuration["SEED_LARGE"] == "1");
    }

    [LoggerMessage(EventId = 4001, Level = LogLevel.Information, Message = "Applying database migrations")]
    private static partial void LogApplyingMigrations(ILogger logger);
}
