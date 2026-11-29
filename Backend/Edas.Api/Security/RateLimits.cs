using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Mvc;

namespace Edas.Api.Security;

public static class RateLimits
{
    public const string Login = "login";

    // Sign-in attempts per client IP per minute (RateLimit:LoginPerMinute); extra attempts get 429.
    // Behind a reverse proxy, configure forwarded headers so the real client IP is used.
    public static IServiceCollection AddEdasRateLimiting(this IServiceCollection services, IConfiguration config)
    {
        var perMinute = config.GetValue("RateLimit:LoginPerMinute", 10);
        return services.AddRateLimiter(o =>
        {
            o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            o.OnRejected = (context, token) => new ValueTask(context.HttpContext.Response.WriteAsJsonAsync(
                new ProblemDetails { Status = 429, Title = "Too many sign-in attempts. Please wait a minute and try again." }, token));
            o.AddPolicy(Login, http => RateLimitPartition.GetFixedWindowLimiter(
                http.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                _ => new FixedWindowRateLimiterOptions { PermitLimit = perMinute, Window = TimeSpan.FromMinutes(1), QueueLimit = 0 }));
        });
    }
}
