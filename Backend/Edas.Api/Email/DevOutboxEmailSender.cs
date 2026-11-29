namespace Edas.Api.Email;

// Development only, when no SMTP host is configured: the email is saved to Edas.Api/outbox/ and printed to the console.
public sealed class DevOutboxEmailSender(IHostEnvironment env, ILogger<DevOutboxEmailSender> logger) : IEmailSender
{
    public async Task SendAsync(EmailMessage message, CancellationToken cancellationToken)
    {
        var folder = Directory.CreateDirectory(Path.Combine(env.ContentRootPath, "outbox")).FullName;
        var file = Path.Combine(folder, $"{DateTime.UtcNow:yyyyMMdd-HHmmss-fff}-{Guid.NewGuid():N}.txt");
        await File.WriteAllTextAsync(file, $"To: {message.ToName} <{message.To}>\nSubject: {message.Subject}\n\n{message.Text}\n", cancellationToken);
        logger.LogInformation("Development email saved to {File}\n{Text}", file, message.Text);
    }
}
