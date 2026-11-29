using Edas.Api.Data;
using Edas.Api.Dtos;
using Edas.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Edas.Api.Services;

public sealed class AuthService(AppDbContext db, TokenService tokens, IPasswordHasher<Staff> hasher)
{
    public const int MaxFailedLogins = 5;
    public static readonly TimeSpan LockoutDuration = TimeSpan.FromMinutes(15);
    // A rotated token presented again this soon is treated as a race between tabs, not as theft.
    private static readonly TimeSpan ReuseGrace = TimeSpan.FromSeconds(30);
    private static readonly Staff Nobody = new();
    private static readonly string NobodyHash = new PasswordHasher<Staff>().HashPassword(Nobody, Guid.NewGuid().ToString());

    public async Task<TokenPair> Login(LoginRequest request)
    {
        var staff = await db.Staff.SingleOrDefaultAsync(s => s.Email == request.Email);
        if (staff is null)
        {
            // Same hashing work as a real account, so response time does not reveal which emails exist.
            hasher.VerifyHashedPassword(Nobody, NobodyHash, request.Password);
            throw InvalidLogin();
        }

        var now = DateTime.UtcNow;
        if (staff.LockoutEnd > now) throw new LockedOutException(staff.LockoutEnd.Value - now);
        if (hasher.VerifyHashedPassword(staff, staff.PasswordHash, request.Password) == PasswordVerificationResult.Failed)
        {
            staff.FailedLogins++;
            if (staff.FailedLogins >= MaxFailedLogins) (staff.FailedLogins, staff.LockoutEnd) = (0, now.Add(LockoutDuration));
            await db.SaveChangesAsync();
            throw InvalidLogin();
        }

        (staff.FailedLogins, staff.LockoutEnd) = (0, null);
        return await Issue(staff);
    }

    public async Task<TokenPair> Refresh(string refreshToken)
    {
        var now = DateTime.UtcNow;
        var hash = TokenService.Hash(refreshToken);
        var stored = await db.RefreshTokens.Include(t => t.Staff).SingleOrDefaultAsync(t => t.TokenHash == hash) ?? throw InvalidRefresh();
        if (stored.RevokedAt is not null)
        {
            // A token that was already rotated is being replayed: end every session of this user.
            if (now - stored.RevokedAt > ReuseGrace) await RevokeAll(stored.StaffId, now);
            throw InvalidRefresh();
        }
        if (stored.ExpiresAt <= now) throw InvalidRefresh();

        stored.RevokedAt = now;
        return await Issue(stored.Staff);
    }

    public async Task Logout(string refreshToken)
    {
        var hash = TokenService.Hash(refreshToken);
        var stored = await db.RefreshTokens.SingleOrDefaultAsync(t => t.TokenHash == hash && t.RevokedAt == null);
        if (stored is null) return;
        stored.RevokedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
    }

    private Task RevokeAll(int staffId, DateTime now) =>
        db.RefreshTokens.Where(t => t.StaffId == staffId && t.RevokedAt == null).ExecuteUpdateAsync(s => s.SetProperty(t => t.RevokedAt, now));

    private async Task<TokenPair> Issue(Staff staff)
    {
        var now = DateTime.UtcNow;
        // Housekeeping: expired tokens, and rotated ones older than a day (kept that long for replay detection).
        await db.RefreshTokens.Where(t => t.StaffId == staff.Id && (t.ExpiresAt < now || t.RevokedAt < now.AddDays(-1))).ExecuteDeleteAsync();
        var refresh = TokenService.CreateRefreshToken();
        db.RefreshTokens.Add(new RefreshToken { StaffId = staff.Id, TokenHash = TokenService.Hash(refresh), ExpiresAt = now.Add(TokenService.RefreshLifetime) });
        await db.SaveChangesAsync();
        return new TokenPair(tokens.CreateAccessToken(staff), refresh);
    }

    private static UnauthorizedAccessException InvalidLogin() => new("Invalid email or password.");

    private static UnauthorizedAccessException InvalidRefresh() => new("Your session has ended. Please sign in again.");
}
