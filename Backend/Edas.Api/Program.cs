using Edas.Api.Email;
using Edas.Api.Extensions;
using Edas.Api.Hubs;
using Edas.Api.Middleware;
using Edas.Api.Security;
using Edas.Api.Services;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;
var jwt = config.GetSection("Jwt").Get<JwtOptions>()!;
// Secrets come from user-secrets (development) or environment variables (production), never from appsettings.json.
Secrets.Validate(config, jwt);

builder.Services
    .AddEdasDatabase(config)
    .AddEdasWeb()
    .AddEdasAuth(config, jwt)
    .AddEdasRateLimiting(config)
    .AddEdasEmail(config, builder.Environment)
    .AddEdasRosters()
    .AddEdasReminders(config)
    .AddEdasCrud();

var app = builder.Build();
app.MigrateAndSeedInDevelopment();

app.UseMiddleware<ErrorMiddleware>();
app.UseMiddleware<SecurityHeadersMiddleware>();
if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
    app.UseHttpsRedirection();
}
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();
app.MapControllers();
app.MapHealthChecks("/health").AllowAnonymous();
app.MapHub<NotificationHub>("/hubs/notifications");
app.Run();
