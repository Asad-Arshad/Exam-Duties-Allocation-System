using System.Threading.Channels;

namespace Edas.Api.Email;

// Requests only enqueue; this background service sends, so SMTP speed or failures never affect a response.
public sealed class EmailQueue(IEnumerable<IEmailSender> senders, ILogger<EmailQueue> logger) : BackgroundService
{
    private readonly Channel<EmailMessage> channel = Channel.CreateBounded<EmailMessage>(100);
    private readonly IEmailSender? sender = senders.SingleOrDefault();

    public void Enqueue(EmailMessage message)
    {
        if (!channel.Writer.TryWrite(message)) logger.LogError("The email queue is full; \"{Subject}\" was not sent.", message.Subject);
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (sender is null) logger.LogError("Email is not configured: set Email:Host (see README). Emails will not be sent.");
        await foreach (var message in channel.Reader.ReadAllAsync(stoppingToken))
        {
            if (sender is null)
            {
                logger.LogError("\"{Subject}\" was not sent because email is not configured.", message.Subject);
                continue;
            }
            try { await sender.SendAsync(message, stoppingToken); }
            catch (Exception ex) when (ex is not OperationCanceledException) { logger.LogError(ex, "Sending \"{Subject}\" failed.", message.Subject); }
        }
    }
}
