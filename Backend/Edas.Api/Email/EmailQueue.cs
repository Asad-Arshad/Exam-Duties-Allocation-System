using System.Diagnostics.CodeAnalysis;
using System.Threading.Channels;

namespace Edas.Api.Email;

// Requests only enqueue; this background service sends, so SMTP speed or failures never affect a response.
[SuppressMessage("Naming", "CA1711", Justification = "It is a queue: requests enqueue emails and a background loop sends them.")]
public sealed partial class EmailQueue(IEnumerable<IEmailSender> senders, ILogger<EmailQueue> logger) : BackgroundService
{
    private readonly Channel<EmailMessage> channel = Channel.CreateBounded<EmailMessage>(100);
    private readonly IEmailSender? sender = senders.SingleOrDefault();

    public void Enqueue(EmailMessage message)
    {
        if (!channel.Writer.TryWrite(message)) LogQueueFull(logger, message.Subject);
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (sender is null) LogNotConfigured(logger);
        await foreach (var message in channel.Reader.ReadAllAsync(stoppingToken))
        {
            if (sender is null)
            {
                LogSkipped(logger, message.Subject);
                continue;
            }
            try { await sender.SendAsync(message, stoppingToken); }
            catch (Exception ex) when (ex is not OperationCanceledException) { LogSendFailed(logger, ex, message.Subject); }
        }
    }

    [LoggerMessage(EventId = 1001, Level = LogLevel.Error, Message = "The email queue is full; \"{Subject}\" was not sent.")]
    private static partial void LogQueueFull(ILogger logger, string subject);

    [LoggerMessage(EventId = 1002, Level = LogLevel.Error, Message = "Email is not configured: set Email:Host (see README). Emails will not be sent.")]
    private static partial void LogNotConfigured(ILogger logger);

    [LoggerMessage(EventId = 1003, Level = LogLevel.Error, Message = "\"{Subject}\" was not sent because email is not configured.")]
    private static partial void LogSkipped(ILogger logger, string subject);

    [LoggerMessage(EventId = 1004, Level = LogLevel.Error, Message = "Sending \"{Subject}\" failed.")]
    private static partial void LogSendFailed(ILogger logger, Exception exception, string subject);
}
