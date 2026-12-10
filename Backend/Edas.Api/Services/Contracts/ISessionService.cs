using Edas.Api.Dtos;
using Edas.Api.Models;

namespace Edas.Api.Services;

// Exam-session rules beyond plain CRUD (soft delete).
public interface ISessionService
{
    Task Delete(int id);
}
