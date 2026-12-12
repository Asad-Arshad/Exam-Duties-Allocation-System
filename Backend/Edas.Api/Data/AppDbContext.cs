using Edas.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Edas.Api.Data;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Staff> Staff => Set<Staff>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<PasswordResetToken> PasswordResetTokens => Set<PasswordResetToken>();
    public DbSet<Unavailability> Unavailabilities => Set<Unavailability>();
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<Room> Rooms => Set<Room>();
    public DbSet<ExamSession> ExamSessions => Set<ExamSession>();
    public DbSet<Slot> Slots => Set<Slot>();
    public DbSet<RosterVersion> RosterVersions => Set<RosterVersion>();
    public DbSet<Assignment> Assignments => Set<Assignment>();
    public DbSet<Vacancy> Vacancies => Set<Vacancy>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<LeaveRequest> LeaveRequests => Set<LeaveRequest>();
    public DbSet<DutyReminder> DutyReminders => Set<DutyReminder>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<DateTime>().HaveConversion<UtcConverter>();
        configurationBuilder.Properties<DateTime?>().HaveConversion<UtcConverter>();
    }

    // Each table's rules live in Data/Configurations (one IEntityTypeConfiguration per entity).
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
        RestrictDeletesExceptOwnedRows(modelBuilder);
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        RevokeSessionsOnCredentialChange();
        return base.SaveChangesAsync(cancellationToken);
    }

    // A new password or role must not leave old sessions alive: revoke that person's refresh tokens in the same save.
    // (Their current access token still works until it expires, at most 15 minutes.)
    private void RevokeSessionsOnCredentialChange()
    {
        ChangeTracker.DetectChanges();
        var changed = ChangeTracker.Entries<Staff>()
            .Where(e => e.State == EntityState.Modified && (e.Property(s => s.PasswordHash).IsModified || e.Property(s => s.Role).IsModified))
            .Select(e => e.Entity.Id)
            .ToList();
        if (changed.Count == 0) return;
        var now = DateTime.UtcNow;
        foreach (var token in RefreshTokens.Where(t => changed.Contains(t.StaffId) && t.RevokedAt == null)) token.RevokedAt = now;
    }

    // Deleting a row never silently removes other rows, except a session's slots and a roster version's own rows.
    private static void RestrictDeletesExceptOwnedRows(ModelBuilder modelBuilder)
    {
        foreach (var fk in modelBuilder.Model.GetEntityTypes().SelectMany(t => t.GetForeignKeys()))
            fk.DeleteBehavior = DeleteBehavior.Restrict;
        modelBuilder.Entity<Course>().HasOne(c => c.Teacher).WithMany().HasForeignKey(c => c.TeacherId).OnDelete(DeleteBehavior.SetNull);
        modelBuilder.Entity<Slot>().HasOne(x => x.ExamSession).WithMany().OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<Assignment>().HasOne<RosterVersion>().WithMany().HasForeignKey(x => x.RosterVersionId).OnDelete(DeleteBehavior.Cascade);
        modelBuilder.Entity<Vacancy>().HasOne<RosterVersion>().WithMany().HasForeignKey(x => x.RosterVersionId).OnDelete(DeleteBehavior.Cascade);
    }
}
