using System.ComponentModel.DataAnnotations;

namespace Edas.Api.Dtos;

public sealed record ForgotPasswordRequest([Required, EmailAddress, StringLength(200)] string Email);

public sealed record ResetPasswordRequest([Required, StringLength(100)] string Token, [Required, StringLength(128), StrongPassword] string NewPassword);

public sealed record MessageResponse(string Message);

public sealed record TokenValidity(bool Valid);
