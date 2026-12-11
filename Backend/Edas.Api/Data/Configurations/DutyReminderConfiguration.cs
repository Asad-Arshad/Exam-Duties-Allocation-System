using Edas.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Edas.Api.Data.Configurations;

public sealed class DutyReminderConfiguration : IEntityTypeConfiguration<DutyReminder>
{
    public void Configure(EntityTypeBuilder<DutyReminder> builder)
    {
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.AttemptCount).HasDefaultValue(0);
        builder.Property(x => x.LastError).HasMaxLength(200);
        builder.HasIndex(x => new { x.SlotId, x.StaffId, x.OffsetMinutes }).IsUnique();
        builder.HasIndex(x => new { x.Status, x.DueAt });
        builder.ToTable(t =>
        {
            t.HasCheckConstraint("CK_DutyReminders_Offset", "[OffsetMinutes] > 0");
            t.HasCheckConstraint("CK_DutyReminders_Status", "[Status] IN ('Pending','Sent','Failed','Skipped')");
            t.HasCheckConstraint("CK_DutyReminders_Attempts", "[AttemptCount] BETWEEN 0 AND 10");
            t.HasCheckConstraint("CK_DutyReminders_SentAt", "([Status] = 'Sent' AND [SentAt] IS NOT NULL) OR ([Status] <> 'Sent' AND [SentAt] IS NULL)");
        });
    }
}
