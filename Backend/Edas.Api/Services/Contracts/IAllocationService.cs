using Edas.Api.Dtos;
using Edas.Api.Models;

namespace Edas.Api.Services;

// Builds a new draft roster from the current sessions, slots, staff and unavailability.
public interface IAllocationService
{
    Task<GenerateResult> Generate(int actorId);
}
