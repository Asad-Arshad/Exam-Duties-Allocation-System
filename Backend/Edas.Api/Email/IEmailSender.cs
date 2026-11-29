namespace Edas.Api.Email;

public sealed record EmailMessage(string To, string ToName, string Subject, string Text, string Html);

public interface IEmailSender
{
    Task SendAsync(EmailMessage message, CancellationToken cancellationToken);
}
