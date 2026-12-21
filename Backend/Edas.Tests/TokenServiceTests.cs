using Edas.Api.Models;
using Edas.Api.Services;
using Xunit;

namespace Edas.Tests;

public class TokenServiceTests
{
    [Fact]
    public void CreateRefreshToken_ShouldReturnValidBase64With64Bytes()
    {
        var token = TokenService.CreateRefreshToken();

        var bytes = Convert.FromBase64String(token);

        Assert.Equal(64, bytes.Length);
    }

    [Fact]
    public void CreateRefreshToken_ShouldGenerateDifferentTokens()
    {
        var first = TokenService.CreateRefreshToken();
        var second = TokenService.CreateRefreshToken();

        Assert.NotEqual(first, second);
    }

    [Fact]
    public void Hash_ShouldReturnConsistentHashForSameInput()
    {
        const string token = "sample-refresh-token";

        var first = TokenService.Hash(token);
        var second = TokenService.Hash(token);

        Assert.Equal(first, second);
    }

    [Fact]
    public void Hash_ShouldReturnDifferentHashesForDifferentInputs()
    {
        var first = TokenService.Hash("token-one");
        var second = TokenService.Hash("token-two");

        Assert.NotEqual(first, second);
    }

    [Fact]
    public void Hash_ShouldReturn64CharacterUppercaseHexadecimalString()
    {
        var hash = TokenService.Hash("sample-token");

        Assert.Equal(64, hash.Length);
        Assert.Equal(hash.ToUpperInvariant(), hash);
        Assert.Matches("^[0-9A-F]{64}$", hash);
    }

    [Fact]
    public void Hash_ShouldNeverContainTheOriginalToken()
    {
        var token = TokenService.CreateRefreshToken();
        var hash = TokenService.Hash(token);
        Assert.NotEqual(token, hash);
        Assert.DoesNotContain(token, hash, StringComparison.Ordinal);
    }

}
