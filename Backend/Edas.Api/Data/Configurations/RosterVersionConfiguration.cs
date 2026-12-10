using Edas.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Edas.Api.Data.Configurations;

public sealed class RosterVersionConfiguration : IEntityTypeConfiguration<RosterVersion>
{
    public void Configure(EntityTypeBuilder<RosterVersion> builder)
    {
        builder.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
        builder.HasIndex(x => x.VersionNo).IsUnique();
        builder.HasOne<Staff>().WithMany().HasForeignKey(x => x.CreatedById);
        // A unique index filtered to draft rows allows at most one draft.
        builder.HasIndex(x => x.Status).IsUnique().HasFilter("[Status] = 'Draft'").HasDatabaseName("IX_RosterVersions_OneDraft");
        builder.ToTable(t =>
        {
            t.HasCheckConstraint("CK_RosterVersions_Status", "[Status] IN ('Draft','Published')");
            t.HasCheckConstraint("CK_RosterVersions_PublishedAt", "([Status] = 'Published' AND [PublishedAt] IS NOT NULL) OR ([Status] <> 'Published' AND [PublishedAt] IS NULL)");
        });
    }
}
