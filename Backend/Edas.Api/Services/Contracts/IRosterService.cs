using Edas.Api.Dtos;
using Edas.Api.Models;

namespace Edas.Api.Services;

// Changes to roster versions: manual replacement, publishing, and saving a generated draft.
public interface IRosterService
{
    Task<ChangeResult> Replace(int versionId, int assignmentId, int newStaffId, int actorId);
    Task<PublishResult> Publish(int versionId, int actorId);
    Task<int> SaveDraft(int actorId, AllocationResult result);
}
