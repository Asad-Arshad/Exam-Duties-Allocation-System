namespace Edas.Api.Services;

// Sign-in and token limits, read from the "Auth" section of appsettings.json. The defaults are the values in SECURITY.md.
// Invalid values stop the API at startup instead of weakening security silently.
public sealed record AuthOptions(
    int MaxFailedLogins, TimeSpan LockoutDuration, TimeSpan RefreshReuseGrace, TimeSpan AccessTokenLifetime, TimeSpan RefreshTokenLifetime)
{
    public static AuthOptions From(IConfiguration config)
    {
        var section = config.GetSection("Auth");
        var options = new AuthOptions(
            section.GetValue("MaxFailedLogins", 5),
            TimeSpan.FromMinutes(section.GetValue("LockoutMinutes", 15)),
            // A rotated refresh token presented again this soon is treated as a race between tabs, not as theft.
            TimeSpan.FromSeconds(section.GetValue("RefreshReuseGraceSeconds", 30)),
            TimeSpan.FromMinutes(section.GetValue("AccessTokenMinutes", 15)),
            TimeSpan.FromDays(section.GetValue("RefreshTokenDays", 7)));
        options.Validate();
        return options;
    }

    private void Validate()
    {
        if (MaxFailedLogins < 1) throw Invalid("Auth:MaxFailedLogins must be at least 1.");
        if (LockoutDuration <= TimeSpan.Zero) throw Invalid("Auth:LockoutMinutes must be positive.");
        if (RefreshReuseGrace < TimeSpan.Zero) throw Invalid("Auth:RefreshReuseGraceSeconds cannot be negative.");
        if (AccessTokenLifetime <= TimeSpan.Zero) throw Invalid("Auth:AccessTokenMinutes must be positive.");
        if (RefreshTokenLifetime <= AccessTokenLifetime) throw Invalid("Auth:RefreshTokenDays must be longer than the access token lifetime.");
    }

    private static InvalidOperationException Invalid(string message) => new($"Invalid configuration: {message}");
}
