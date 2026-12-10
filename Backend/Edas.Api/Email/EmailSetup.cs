namespace Edas.Api.Email;

public static class EmailSetup
{
    // Development with Email:UseOutbox: always the outbox folder, so test runs never send real mail.
    // Otherwise SMTP when Email:Host is set, the outbox folder in Development, and no sender (logged error) elsewhere.
    public static IServiceCollection AddEdasEmail(this IServiceCollection services, IConfiguration config, IHostEnvironment env)
    {
        var options = config.GetSection("Email").Get<EmailOptions>() ?? new EmailOptions();
        services.AddSingleton(options);
        if (options.UseOutbox && env.IsDevelopment()) services.AddSingleton<IEmailSender, DevOutboxEmailSender>();
        else if (!string.IsNullOrWhiteSpace(options.Host)) services.AddSingleton<IEmailSender, SmtpEmailSender>();
        else if (env.IsDevelopment()) services.AddSingleton<IEmailSender, DevOutboxEmailSender>();
        services.AddSingleton<EmailQueue>();
        return services.AddHostedService(sp => sp.GetRequiredService<EmailQueue>());
    }
}
