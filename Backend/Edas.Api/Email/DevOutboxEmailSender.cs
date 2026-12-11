namespace Edas.Api.Email;

// Development only, when no SMTP host is configured: the email is saved to Edas.Api/outbox/ and printed to the console.
public sealed partial class DevOutboxEmailSender(IHostEnvironment env, ILogger<DevOutboxEmailSender> logger) : IEmailSender
{
    public async Task SendAsync(EmailMessage message, CancellationToken cancellationToken)
    {
        var folder = Directory.CreateDirectory(Path.Combine(env.ContentRootPath, "outbox")).FullName;
        var file = Path.Combine(folder, $"{DateTime.UtcNow:yyyyMMdd-HHmmss-fff}-{Guid.NewGuid():N}.txt");
        await File.WriteAllTextAsync(file, $"To: {message.ToName} <{message.To}>\nSubject: {message.Subject}\n\n{message.Text}\n", cancellationToken);
        LogSaved(logger, file, message.Text);
    }

    [LoggerMessage(EventId = 1101, Level = LogLevel.Information, Message = "Development email saved to {File}\n{Text}")]
    private static partial void LogSaved(ILogger logger, string file, string text);
}
