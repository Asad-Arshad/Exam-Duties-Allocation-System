using Edas.Api.Services;
using Microsoft.Extensions.Configuration;

namespace Edas.Tests;

// Sign-in limits come from appsettings.json; a bad value must stop the API instead of weakening security.
public class AuthOptionsTests
{
    private static AuthOptions From(params (string Key, string Value)[] settings) =>
        AuthOptions.From(new ConfigurationBuilder()
            .AddInMemoryCollection(settings.Select(s => new KeyValuePair<string, string?>($"Auth:{s.Key}", s.Value)))
            .Build());

    [Fact]
    public void Without_an_Auth_section_the_documented_defaults_apply()
    {
        var options = From();
        Assert.Equal(5, options.MaxFailedLogins);
        Assert.Equal(TimeSpan.FromMinutes(15), options.LockoutDuration);
        Assert.Equal(TimeSpan.FromSeconds(30), options.RefreshReuseGrace);
        Assert.Equal(TimeSpan.FromMinutes(15), options.AccessTokenLifetime);
        Assert.Equal(TimeSpan.FromDays(7), options.RefreshTokenLifetime);
    }

    [Fact]
    public void Configured_values_are_read_in_their_units()
    {
        var options = From(("MaxFailedLogins", "3"), ("LockoutMinutes", "60"), ("RefreshReuseGraceSeconds", "10"),
            ("AccessTokenMinutes", "5"), ("RefreshTokenDays", "1"));
        Assert.Equal(new AuthOptions(3, TimeSpan.FromHours(1), TimeSpan.FromSeconds(10), TimeSpan.FromMinutes(5), TimeSpan.FromDays(1)), options);
    }

    [Fact]
    public void A_zero_reuse_grace_is_allowed() =>
        Assert.Equal(TimeSpan.Zero, From(("RefreshReuseGraceSeconds", "0")).RefreshReuseGrace);

    [Theory]
    [InlineData("MaxFailedLogins", "0")]
    [InlineData("MaxFailedLogins", "-1")]
    [InlineData("LockoutMinutes", "0")]
    [InlineData("LockoutMinutes", "-5")]
    [InlineData("RefreshReuseGraceSeconds", "-1")]
    [InlineData("AccessTokenMinutes", "0")]
    [InlineData("RefreshTokenDays", "0")]
    public void An_invalid_value_stops_startup_and_names_the_setting(string key, string value)
    {
        var error = Assert.Throws<InvalidOperationException>(() => From((key, value)));
        Assert.Contains($"Auth:{key}", error.Message, StringComparison.Ordinal);
    }

    [Theory]
    [InlineData("10080")] // exactly 7 days: as long as the refresh token
    [InlineData("20000")]
    public void The_refresh_token_must_outlive_the_access_token(string accessMinutes)
    {
        var error = Assert.Throws<InvalidOperationException>(() => From(("AccessTokenMinutes", accessMinutes), ("RefreshTokenDays", "7")));
        Assert.Contains("Auth:RefreshTokenDays", error.Message, StringComparison.Ordinal);
    }
}
