using Edas.Api.Services;

namespace Edas.Api.Security;

public static class Secrets
{
    private const string Help = "Set it with 'dotnet user-secrets set' (development) or an environment variable (production); see Backend/SECURITY.md.";

    // Refuses to start without a database connection or with a short JWT key, instead of running insecurely.
    public static void Validate(IConfiguration config, JwtOptions jwt)
    {
        if (string.IsNullOrWhiteSpace(config.GetConnectionString("Edas")))
            throw new InvalidOperationException($"ConnectionStrings:Edas is not set. {Help}");
        if (string.IsNullOrWhiteSpace(jwt.Key) || jwt.Key.Length < 32)
            throw new InvalidOperationException($"Jwt:Key is missing or shorter than 32 characters. {Help}");
    }
}
