using Edas.Api.Dtos;
using Edas.Api.Models;

namespace Edas.Api.Services;

// Issues signed access tokens (refresh-token helpers are static on TokenService).
public interface ITokenService
{
    string CreateAccessToken(Staff staff);
}
