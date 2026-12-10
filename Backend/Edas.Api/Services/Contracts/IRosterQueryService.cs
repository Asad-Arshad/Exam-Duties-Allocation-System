using Edas.Api.Dtos;
using Edas.Api.Models;

namespace Edas.Api.Services;

// Read-only roster views, reports and CSV export.
public interface IRosterQueryService
{
    Task<List<RosterVersionDto>> List();
    Task<List<RosterRowDto>> View(int versionId, RosterFilter filter);
    Task<List<RosterRowDto>> MyDuties(int staffId);
    Task<List<WorkloadDto>> Workload(int versionId);
    Task<List<VacancyDto>> Vacancies(int versionId);
    Task<List<AuditDto>> Audit(int versionId);
    Task<string> Csv(int versionId, RosterFilter filter);
}
