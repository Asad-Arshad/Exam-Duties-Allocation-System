using Edas.Api.Dtos;
using Edas.Api.Models;

namespace Edas.Api.Services;

// Forgot-password flow: request a link, check it, and set the new password.
public interface IPasswordResetService
{
    Task RequestReset(string email);
    Task EnsureUsable(string? token);
    Task Reset(ResetPasswordRequest request);
}
