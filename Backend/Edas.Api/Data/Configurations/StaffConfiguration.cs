using Edas.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Edas.Api.Data.Configurations;

public sealed class StaffConfiguration : IEntityTypeConfiguration<Staff>
{
    public void Configure(EntityTypeBuilder<Staff> builder)
    {
        builder.Property(x => x.Name).HasMaxLength(100);
        builder.Property(x => x.Email).HasMaxLength(200);
        builder.Property(x => x.PasswordHash).HasMaxLength(200);
        builder.Property(x => x.Role).HasConversion<string>().HasMaxLength(20);
        builder.Property(x => x.FailedLogins).HasDefaultValue(0);
        builder.HasIndex(x => x.Email).IsUnique();
        builder.ToTable(t =>
        {
            t.HasCheckConstraint("CK_Staff_Role", "[Role] IN ('Admin','Faculty')");
            t.HasCheckConstraint("CK_Staff_MaxDuties", "[MaxDuties] >= 0");
        });
    }
}
