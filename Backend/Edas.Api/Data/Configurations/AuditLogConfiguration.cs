using Edas.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Edas.Api.Data.Configurations;

public sealed class AuditLogConfiguration : IEntityTypeConfiguration<AuditLog>
{
    public void Configure(EntityTypeBuilder<AuditLog> builder)
    {
        builder.Property(x => x.Action).HasConversion<string>().HasMaxLength(20);
        builder.HasOne<RosterVersion>().WithMany().HasForeignKey(x => x.RosterVersionId);
        builder.HasOne<Slot>().WithMany().HasForeignKey(x => x.SlotId);
        builder.HasOne(x => x.Actor).WithMany().HasForeignKey(x => x.ActorId);
        builder.HasOne(x => x.OldStaff).WithMany().HasForeignKey(x => x.OldStaffId);
        builder.HasOne(x => x.NewStaff).WithMany().HasForeignKey(x => x.NewStaffId);
        builder.ToTable(t =>
        {
            t.HasCheckConstraint("CK_AuditLogs_Action", "[Action] IN ('Replace','Publish')");
            t.HasCheckConstraint("CK_AuditLogs_Replace",
                "[Action] <> 'Replace' OR ([SlotId] IS NOT NULL AND [OldStaffId] IS NOT NULL AND [NewStaffId] IS NOT NULL AND [OldStaffId] <> [NewStaffId])");
        });
    }
}
