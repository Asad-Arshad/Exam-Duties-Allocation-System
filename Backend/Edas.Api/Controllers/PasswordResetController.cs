using Edas.Api.Dtos;
using Edas.Api.Security;
using Edas.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Edas.Api.Controllers;

[ApiController, Route("api/auth"), AllowAnonymous]
public sealed class PasswordResetController(IPasswordResetService resets) : ControllerBase
{
    [HttpPost("forgot-password"), EnableRateLimiting(RateLimits.ForgotPassword)]
    public async Task<MessageResponse> ForgotPassword(ForgotPasswordRequest request)
    {
        await resets.RequestReset(request.Email);
        return new("If an account exists for this email, a reset link has been sent.");
    }

    [HttpGet("reset-password/validate")]
    public async Task<TokenValidity> Validate([FromQuery] string? token)
    {
        await resets.EnsureUsable(token);
        return new(true);
    }

    [HttpPost("reset-password")]
    public async Task<MessageResponse> ResetPassword(ResetPasswordRequest request)
    {
        await resets.Reset(request);
        return new("Your password has been changed. Please sign in.");
    }
}
