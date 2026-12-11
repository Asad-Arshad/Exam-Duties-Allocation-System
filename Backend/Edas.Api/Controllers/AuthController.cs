using Edas.Api.Dtos;
using Edas.Api.Security;
using Edas.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.AspNetCore.RateLimiting;

namespace Edas.Api.Controllers;

[ApiController, Route("api/auth"), AllowAnonymous]
public sealed class AuthController(IAuthService auth, IWebHostEnvironment env) : ControllerBase
{
    public const string RefreshCookie = "edas_refresh";

    [HttpPost("login"), EnableRateLimiting(RateLimits.Login)]
    public async Task<TokenPair> Login(LoginRequest request)
    {
        var pair = await auth.Login(request);
        SetRefreshCookie(pair.RefreshToken!);
        return pair;
    }

    [HttpPost("refresh")]
    public async Task<TokenPair> Refresh([FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] RefreshRequest? request)
    {
        var fromBody = request?.RefreshToken;
        var token = fromBody ?? Request.Cookies[RefreshCookie] ?? throw new UnauthorizedAccessException("Your session has ended. Please sign in again.");
        var pair = await auth.Refresh(token);
        SetRefreshCookie(pair.RefreshToken!);
        return fromBody is null ? pair with { RefreshToken = null } : pair;
    }

    [HttpPost("logout")]
    public async Task<NoContentResult> Logout([FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] RefreshRequest? request)
    {
        var token = request?.RefreshToken ?? Request.Cookies[RefreshCookie];
        if (token is not null) await auth.Logout(token);
        Response.Cookies.Delete(RefreshCookie, CookieOptions());
        return NoContent();
    }

    // HttpOnly: page scripts cannot read it. SameSite=Strict: other sites cannot make the browser send it.
    // A session cookie (no expiry) is cleared when the browser closes; the server still limits it to 7 days.
    private void SetRefreshCookie(string token) => Response.Cookies.Append(RefreshCookie, token, CookieOptions());

    private CookieOptions CookieOptions() => new()
    {
        HttpOnly = true,
        Secure = Request.IsHttps || !env.IsDevelopment(),
        SameSite = SameSiteMode.Strict,
        Path = "/api/auth",
    };
}
