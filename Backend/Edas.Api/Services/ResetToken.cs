using System.Security.Cryptography;
using Edas.Api.Models;
using Microsoft.AspNetCore.WebUtilities;

namespace Edas.Api.Services;

public static class ResetToken
{
    public static (string Token, string Hash) Create()
    {
        var token = WebEncoders.Base64UrlEncode(RandomNumberGenerator.GetBytes(32));
        return (token, TokenService.Hash(token));
    }

    public static bool IsUsable(PasswordResetToken token, DateTime now) => token.UsedAt is null && token.ExpiresAt > now;
}
