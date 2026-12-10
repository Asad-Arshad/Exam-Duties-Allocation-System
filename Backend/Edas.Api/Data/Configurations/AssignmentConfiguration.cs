using Edas.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Edas.Api.Data.Configurations;

public sealed class AssignmentConfiguration : IEntityTypeConfiguration<Assignment>
{
    public void Configure(EntityTypeBuilder<Assignment> builder)
    {
        builder.HasOne<RosterVersion>().WithMany().HasForeignKey(x => x.RosterVersionId);
        builder.HasIndex(x => new { x.RosterVersionId, x.SlotId, x.StaffId }).IsUnique();
        builder.HasIndex(x => x.StaffId);
        builder.HasIndex(x => x.SlotId);
    }
}
