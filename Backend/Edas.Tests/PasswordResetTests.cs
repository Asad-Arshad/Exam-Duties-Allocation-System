using Edas.Api.Dtos;
using Edas.Api.Models;
using Edas.Api.Services;

namespace Edas.Tests;

public class PasswordResetTests
{
    private static readonly DateTime Now = new(2030, 1, 10, 12, 0, 0, DateTimeKind.Utc);

    private static PasswordResetToken Token(int expiresInMinutes, DateTime? usedAt = null) =>
        new() { CreatedAt = Now.AddMinutes(-1), ExpiresAt = Now.AddMinutes(expiresInMinutes), UsedAt = usedAt };

    [Fact]
    public void Token_is_url_safe_and_long_enough()
    {
        var (token, _) = ResetToken.Create();
        Assert.True(token.Length >= 43);
        Assert.Matches("^[A-Za-z0-9_-]+$", token);
    }

    [Fact]
    public void Two_tokens_differ() => Assert.NotEqual(ResetToken.Create().Token, ResetToken.Create().Token);

    [Fact]
    public void Hash_is_deterministic_and_never_the_token()
    {
        var (token, hash) = ResetToken.Create();
        Assert.Equal(hash, TokenService.Hash(token));
        Assert.NotEqual(token, hash);
    }

    [Fact]
    public void Fresh_token_is_usable() => Assert.True(ResetToken.IsUsable(Token(30), Now));

    [Fact]
    public void Expired_token_is_not_usable() => Assert.False(ResetToken.IsUsable(Token(0), Now));

    [Fact]
    public void Used_token_is_not_usable() => Assert.False(ResetToken.IsUsable(Token(30, usedAt: Now), Now));

    [Theory]
    [InlineData("NewPass2030", true)]
    [InlineData("short1A", false)]
    [InlineData("onlyletterspassword", false)]
    [InlineData("12345678901234", false)]
    [InlineData("password123", false)]
    public void Password_rules(string password, bool valid) => Assert.Equal(valid, new StrongPasswordAttribute().IsValid(password));
}
