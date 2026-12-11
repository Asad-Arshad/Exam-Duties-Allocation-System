using Edas.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Edas.Api.Data.Configurations;

public sealed class LeaveRequestConfiguration : IEntityTypeConfiguration<LeaveRequest>
{
    public void Configure(EntityTypeBuilder<LeaveRequest> builder)
    {
        builder.Property(x => x.Reason).HasMaxLength(500);
        builder.Property(x => x.DecisionNote).HasMaxLength(500);
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
        builder.HasOne<Staff>().WithMany().HasForeignKey(x => x.DecidedById);
        builder.HasIndex(x => new { x.StaffId, x.StartDate });
        builder.ToTable(t =>
        {
            t.HasCheckConstraint("CK_LeaveRequests_Dates", "[EndDate] >= [StartDate]");
            t.HasCheckConstraint("CK_LeaveRequests_Status", "[Status] IN ('Pending','Approved','Rejected')");
            t.HasCheckConstraint("CK_LeaveRequests_Decided", "([Status] = 'Pending' AND [DecidedAt] IS NULL) OR ([Status] <> 'Pending' AND [DecidedAt] IS NOT NULL)");
        });
    }
}
