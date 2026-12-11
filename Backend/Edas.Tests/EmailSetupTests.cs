using Edas.Api.Email;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Hosting;

namespace Edas.Tests;

// Which email sender is registered decides whether real mail leaves the machine.
public class EmailSetupTests
{
    private sealed class Env(string name) : IHostEnvironment
    {
        public string EnvironmentName { get; set; } = name;
        public string ApplicationName { get; set; } = "Edas.Api";
        public string ContentRootPath { get; set; } = AppContext.BaseDirectory;
        public IFileProvider ContentRootFileProvider { get; set; } = new NullFileProvider();
    }

    private static Type? SenderFor(string environment, params (string Key, string Value)[] settings)
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(settings.Select(s => new KeyValuePair<string, string?>(s.Key, s.Value)))
            .Build();
        var services = new ServiceCollection().AddEdasEmail(config, new Env(environment));
        return services.LastOrDefault(d => d.ServiceType == typeof(IEmailSender))?.ImplementationType;
    }

    private static readonly (string, string) Smtp = ("Email:Host", "smtp.example.test");
    private static readonly (string, string) UseOutbox = ("Email:UseOutbox", "true");

    [Fact]
    public void Smtp_is_used_when_a_host_is_configured() =>
        Assert.Equal(typeof(SmtpEmailSender), SenderFor(Environments.Development, Smtp));

    [Fact]
    public void Development_without_a_host_writes_to_the_outbox() =>
        Assert.Equal(typeof(DevOutboxEmailSender), SenderFor(Environments.Development));

    [Fact]
    public void UseOutbox_wins_over_smtp_in_development() =>
        Assert.Equal(typeof(DevOutboxEmailSender), SenderFor(Environments.Development, Smtp, UseOutbox));

    [Fact]
    public void UseOutbox_is_ignored_outside_development() =>
        Assert.Equal(typeof(SmtpEmailSender), SenderFor(Environments.Production, Smtp, UseOutbox));

    [Fact]
    public void Production_without_a_host_registers_no_sender() =>
        Assert.Null(SenderFor(Environments.Production));
}
