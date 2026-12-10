using Edas.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Edas.Api.Data.Configurations;

public sealed class ExamSessionConfiguration : IEntityTypeConfiguration<ExamSession>
{
    public void Configure(EntityTypeBuilder<ExamSession> builder)
    {
        builder.HasIndex(x => new { x.Date, x.StartTime });
        builder.ToTable(t => t.HasCheckConstraint("CK_ExamSessions_Time", "[StartTime] < [EndTime]"));
        // Soft delete: every query skips flagged sessions, and through Slot.ExamSession also their slots and duties.
        builder.HasQueryFilter(x => !x.IsDeleted);
    }
}
