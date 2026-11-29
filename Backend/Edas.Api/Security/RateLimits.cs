using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Mvc;

namespace Edas.Api.Security;

public static class RateLimits
{
    public const string Login = "login";
    public const string ForgotPassword = "forgot-password";
    public const string TooManyResets = "Too many reset requests. Please try again later.";
    private static readonly TimeSpan ResetWindow = TimeSpan.FromMinutes(15);

    // Sign-in attempts per client IP per minute (RateLimit:LoginPerMinute); extra attempts get 429.
    // Reset requests: per client IP here, and per email address in PasswordResetService (the email is in the body).
    // Behind a reverse proxy, configure forwarded headers so the real client IP is used.
    public static IServiceCollection AddEdasRateLimiting(this IServiceCollection services, IConfiguration config)
    {
        var perMinute = config.GetValue("RateLimit:LoginPerMinute", 10);
        var resetsPerIp = config.GetValue("RateLimit:ResetPerIp", 20);
        var resetsPerEmail = config.GetValue("RateLimit:ResetPerEmail", 3);
        services.AddSingleton(PartitionedRateLimiter.Create<string, string>(email => FixedWindow(email, resetsPerEmail, ResetWindow)));
        return services.AddRateLimiter(o =>
        {
            o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            o.OnRejected = (context, token) => new ValueTask(context.HttpContext.Response.WriteAsJsonAsync(new ProblemDetails
            {
                Status = 429,
                Title = context.HttpContext.Request.Path.StartsWithSegments("/api/auth/forgot-password")
                    ? TooManyResets
                    : "Too many sign-in attempts. Please wait a minute and try again."
            }, token));
            o.AddPolicy(Login, http => FixedWindow(ClientIp(http), perMinute, TimeSpan.FromMinutes(1)));
            o.AddPolicy(ForgotPassword, http => FixedWindow(ClientIp(http), resetsPerIp, ResetWindow));
        });
    }

    private static string ClientIp(HttpContext http) => http.Connection.RemoteIpAddress?.ToString() ?? "unknown";

    private static RateLimitPartition<string> FixedWindow(string key, int limit, TimeSpan window) =>
        RateLimitPartition.GetFixedWindowLimiter(key, _ => new FixedWindowRateLimiterOptions { PermitLimit = limit, Window = window, QueueLimit = 0 });
}
