using System.ComponentModel.DataAnnotations;

namespace Edas.Api.Dtos;

public sealed record LoginRequest([Required, EmailAddress, StringLength(200)] string Email, [Required, StringLength(128)] string Password);

// The web app sends the refresh token in an HttpOnly cookie; API clients (Postman, scripts) may send it in the body.
public sealed record RefreshRequest([StringLength(200)] string? RefreshToken);

// RefreshToken is null in the body when the web app uses the cookie, so page scripts never see it.
public sealed record TokenPair(string AccessToken, string? RefreshToken);
