using System.ComponentModel.DataAnnotations;
using System.Threading.RateLimiting;
using Edas.Api.Data;
using Edas.Api.Dtos;
using Edas.Api.Email;
using Edas.Api.Models;
using Edas.Api.Security;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Edas.Api.Services;

public sealed class PasswordResetService(
    AppDbContext db, IPasswordHasher<Staff> hasher, EmailQueue emails, PasswordResetOptions options, PartitionedRateLimiter<string> perEmail) : IPasswordResetService
{
    // Unknown emails return normally, so the caller sends the same response either way.
    public async Task RequestReset(string email)
    {
        using var lease = perEmail.AttemptAcquire(email.Trim().ToLowerInvariant());
        if (!lease.IsAcquired) throw new TooManyRequestsException(RateLimits.TooManyResets);

        var staff = await db.Staff.SingleOrDefaultAsync(s => s.Email == email);
        if (staff is null) return;

        var now = DateTime.UtcNow;
        var (token, hash) = ResetToken.Create();
        await using var tx = await db.Database.BeginTransactionAsync();
        await InvalidateUnused(staff.Id, now);
        db.PasswordResetTokens.Add(new PasswordResetToken
        {
            StaffId = staff.Id, TokenHash = hash, CreatedAt = now, ExpiresAt = now.AddMinutes(options.TokenMinutes)
        });
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        emails.Enqueue(EmailTemplates.PasswordReset(staff, options.Link(token), options.TokenMinutes));
    }

    public async Task EnsureUsable(string? token)
    {
        var stored = await Find(token);
        if (stored is null || !ResetToken.IsUsable(stored, DateTime.UtcNow)) throw InvalidLink();
    }

    public async Task Reset(ResetPasswordRequest request)
    {
        var now = DateTime.UtcNow;
        await using var tx = await db.Database.BeginTransactionAsync();
        var stored = await Find(request.Token);
        if (stored is null || !ResetToken.IsUsable(stored, now)) throw InvalidLink();
        // Claim the token with a conditional update so two simultaneous requests cannot both use it.
        var claimed = await db.PasswordResetTokens.Where(t => t.Id == stored.Id && t.UsedAt == null).ExecuteUpdateAsync(s => s.SetProperty(t => t.UsedAt, now));
        if (claimed == 0) throw InvalidLink();
        await InvalidateUnused(stored.StaffId, now);

        var staff = stored.Staff;
        staff.PasswordHash = hasher.HashPassword(staff, request.NewPassword);
        (staff.FailedLogins, staff.LockoutEnd) = (0, null);
        // AppDbContext revokes all of this user's refresh tokens in the same save because PasswordHash changed.
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        emails.Enqueue(EmailTemplates.PasswordChanged(staff));
    }

    private async Task<PasswordResetToken?> Find(string? token)
    {
        if (string.IsNullOrEmpty(token)) return null;
        var hash = TokenService.Hash(token);
        return await db.PasswordResetTokens.Include(t => t.Staff).SingleOrDefaultAsync(t => t.TokenHash == hash);
    }

    private Task<int> InvalidateUnused(int staffId, DateTime now) =>
        db.PasswordResetTokens.Where(t => t.StaffId == staffId && t.UsedAt == null).ExecuteUpdateAsync(s => s.SetProperty(t => t.UsedAt, now));

    private static ValidationException InvalidLink() => new("This link is invalid or has expired.");
}
