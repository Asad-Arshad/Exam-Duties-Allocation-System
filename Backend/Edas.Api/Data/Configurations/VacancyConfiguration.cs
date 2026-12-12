using Edas.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Edas.Api.Data.Configurations;

public sealed class VacancyConfiguration : IEntityTypeConfiguration<Vacancy>
{
    public void Configure(EntityTypeBuilder<Vacancy> builder)
    {
        builder.HasOne<RosterVersion>().WithMany().HasForeignKey(x => x.RosterVersionId);
        builder.HasIndex(x => new { x.RosterVersionId, x.SlotId }).IsUnique();
        builder.ToTable(t => t.HasCheckConstraint("CK_Vacancies_OwnCourseCount", "[OwnCourseCount] >= 0"));
        builder.ToTable(t => t.HasCheckConstraint("CK_Vacancies_Missing", "[Missing] > 0"));
    }
}
