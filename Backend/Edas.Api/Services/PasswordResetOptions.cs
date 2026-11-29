namespace Edas.Api.Services;

public sealed record PasswordResetOptions(int TokenMinutes, string FrontendBaseUrl)
{
    public static PasswordResetOptions From(IConfiguration config) => new(
        config.GetValue("PasswordReset:TokenMinutes", 30),
        config.GetValue("Frontend:BaseUrl", "http://localhost:5173")!.TrimEnd('/'));

    public string Link(string token) => $"{FrontendBaseUrl}/reset-password?token={token}";
}
