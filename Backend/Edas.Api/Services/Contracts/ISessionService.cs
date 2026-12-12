using Edas.Api.Dtos;
using Edas.Api.Models;

namespace Edas.Api.Services;

// Exam-session rules beyond plain CRUD (soft delete).
public interface ISessionService
{
    Task<List<SessionDto>> Deleted();
    Task Restore(int id);
    Task Delete(int id);
}
