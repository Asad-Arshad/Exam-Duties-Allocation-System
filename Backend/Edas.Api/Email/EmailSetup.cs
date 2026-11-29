namespace Edas.Api.Email;

public static class EmailSetup
{
    // SMTP when Email:Host is set; otherwise the outbox folder in Development, and no sender (logged error) elsewhere.
    public static IServiceCollection AddEdasEmail(this IServiceCollection services, IConfiguration config, IHostEnvironment env)
    {
        var options = config.GetSection("Email").Get<EmailOptions>() ?? new EmailOptions();
        services.AddSingleton(options);
        if (!string.IsNullOrWhiteSpace(options.Host)) services.AddSingleton<IEmailSender, SmtpEmailSender>();
        else if (env.IsDevelopment()) services.AddSingleton<IEmailSender, DevOutboxEmailSender>();
        services.AddSingleton<EmailQueue>();
        return services.AddHostedService(sp => sp.GetRequiredService<EmailQueue>());
    }
}
