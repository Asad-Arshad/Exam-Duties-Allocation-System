using Edas.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Edas.Api.Data.Configurations;

public sealed class UnavailabilityConfiguration : IEntityTypeConfiguration<Unavailability>
{
    public void Configure(EntityTypeBuilder<Unavailability> builder)
    {
        builder.HasOne<Staff>().WithMany().HasForeignKey(x => x.StaffId);
        builder.HasIndex(x => new { x.StaffId, x.Date, x.StartTime }).IsUnique();
        builder.ToTable(t => t.HasCheckConstraint("CK_Unavailabilities_Time", "[StartTime] < [EndTime]"));
    }
}
