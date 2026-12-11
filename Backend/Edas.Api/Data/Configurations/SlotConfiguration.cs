using Edas.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Edas.Api.Data.Configurations;

public sealed class SlotConfiguration : IEntityTypeConfiguration<Slot>
{
    public void Configure(EntityTypeBuilder<Slot> builder)
    {
        builder.HasIndex(x => new { x.ExamSessionId, x.RoomId }).IsUnique();
        builder.ToTable(t => t.HasCheckConstraint("CK_Slots_Required", "[Required] > 0"));
    }
}
