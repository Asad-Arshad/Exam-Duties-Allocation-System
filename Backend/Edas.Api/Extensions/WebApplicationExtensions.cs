using Edas.Api.Data;
using Edas.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Edas.Api.Extensions;

public static class WebApplicationExtensions
{
    // Development only: bring the database schema up to date and add the demo data. Production applies migrations separately.
    public static void MigrateAndSeedInDevelopment(this WebApplication app)
    {
        if (!app.Environment.IsDevelopment()) return;
        using var scope = app.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        db.Database.Migrate();
        Seeder.Run(db, scope.ServiceProvider.GetRequiredService<IPasswordHasher<Staff>>(), app.Configuration["SEED_LARGE"] == "1");
    }
}
