using System.Linq.Expressions;
using Edas.Api.Models;
using Edas.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Edas.Api.Controllers;

[ApiController, Authorize(Roles = nameof(Role.Admin))]
public abstract class CrudController<TEntity, TDto, TInput>(ICrudService<TEntity, TDto, TInput> service) : ControllerBase
    where TEntity : class, IEntity
{
    [HttpGet]
    public Task<List<TDto>> List() => service.List(Filter());

    [HttpGet("{id:int}")]
    public Task<TDto> Get(int id) => service.GetById(id);

    [HttpPost]
    public async Task<ObjectResult> Create(TInput input) => StatusCode(StatusCodes.Status201Created, await service.Create(input));

    [HttpPut("{id:int}")]
    public virtual Task<TDto> Update(int id, TInput input) => service.Update(id, input);

    [HttpDelete("{id:int}")]
    public virtual async Task<NoContentResult> Delete(int id)
    {
        await service.Delete(id);
        return NoContent();
    }

    protected virtual Expression<Func<TEntity, bool>>? Filter() => null;
}
