using System.ComponentModel.DataAnnotations;

namespace Edas.Api.Dtos;

// At least 10 characters with letters and digits, and not one of the most commonly guessed passwords.
// A null value passes, because on update a missing password keeps the current one.
[AttributeUsage(AttributeTargets.Property | AttributeTargets.Parameter)]
public sealed class StrongPasswordAttribute() : ValidationAttribute("Password must be at least 10 characters and include letters and numbers.")
{
    private static readonly HashSet<string> Common = new(StringComparer.OrdinalIgnoreCase)
    {
        "password123", "password1234", "qwerty12345", "1234567890a", "abcdef12345", "letmein1234", "welcome1234",
        "admin123456", "iloveyou123", "password@123", "passw0rd123", "qwertyuiop1",
    };

    public override bool IsValid(object? value) => value is not string password
        || (password.Length >= 10 && password.Any(char.IsLetter) && password.Any(char.IsDigit) && !Common.Contains(password));
}
