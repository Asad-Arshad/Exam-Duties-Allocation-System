using Edas.Api.Dtos;
using Edas.Api.Models;

namespace Edas.Api.Services;

// Sign-in, refresh-token rotation and sign-out.
public interface IAuthService
{
    Task<TokenPair> Login(LoginRequest request);
    Task<TokenPair> Refresh(string refreshToken);
    Task Logout(string refreshToken);
}
