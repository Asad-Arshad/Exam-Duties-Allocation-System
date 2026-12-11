using System.Linq.Expressions;
using Edas.Api.Models;

namespace Edas.Api.Services;

// Generic list/get/create/update/delete for the simple admin resources (staff, rooms, courses, sessions, slots, unavailability).
public interface ICrudService<TEntity, TDto, TInput>
    where TEntity : class, IEntity
{
    Task<List<TDto>> List(Expression<Func<TEntity, bool>>? filter);
    Task<TDto> GetById(int id);
    Task<TDto> Create(TInput input);
    Task<TDto> Update(int id, TInput input);
    Task Delete(int id);
}
