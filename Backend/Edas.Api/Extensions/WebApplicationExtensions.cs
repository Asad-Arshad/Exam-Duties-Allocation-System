using Edas.Api.Data;
using Edas.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Edas.Api.Extensions;

public static class WebApplicationExtensions
{
    public static void InitializeDatabase(this WebApplication app)
    {
        var development = app.Environment.IsDevelopment();
        if (!development && !app.Configuration.GetValue<bool>("Database:MigrateOnStartup")) return;

        using var scope = app.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        app.Logger.LogInformation("Applying database migrations");
        db.Database.Migrate();
        if (development)
            Seeder.Run(db, scope.ServiceProvider.GetRequiredService<IPasswordHasher<Staff>>(), app.Configuration["SEED_LARGE"] == "1");
    }
}
