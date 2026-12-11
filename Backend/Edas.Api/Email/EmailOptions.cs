namespace Edas.Api.Email;

// Bound from the "Email" section; User and Password come from user-secrets or environment variables only.
public sealed class EmailOptions
{
    public string? Host { get; init; }
    public int Port { get; init; } = 587;
    public string? User { get; init; }
    public string? Password { get; init; }
    public string? From { get; init; }
    public string FromName { get; init; } = "EDAS";

    // Development only: write every email to the outbox folder even when SMTP is configured (used by the e2e tests).
    public bool UseOutbox { get; init; }
}
