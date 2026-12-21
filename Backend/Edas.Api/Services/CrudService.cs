using System.Linq.Expressions;
using Edas.Api.Data;
using Edas.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Edas.Api.Services;

public interface ICrudMap<TEntity, TDto, TInput>
{
    Expression<Func<TEntity, TDto>> ToDto { get; }
    // Checks rules the database cannot express; id is the row being updated (null when creating), so it can skip itself.
    Task Validate(AppDbContext db, TInput input, int? id) => Task.CompletedTask;
    TEntity Create(TInput input);
    void Update(TEntity entity, TInput input);
}

public sealed class CrudService<TEntity, TDto, TInput>(AppDbContext db, ICrudMap<TEntity, TDto, TInput> map) : ICrudService<TEntity, TDto, TInput>
    where TEntity : class, IEntity
{
    private DbSet<TEntity> Set => db.Set<TEntity>();

    public Task<List<TDto>> List(Expression<Func<TEntity, bool>>? filter) =>
        (filter is null ? Set : Set.Where(filter)).AsNoTracking().OrderBy(e => e.Id).Select(map.ToDto).ToListAsync();

    public async Task<TDto> GetById(int id) =>
        await Set.AsNoTracking().Where(e => e.Id == id).Select(map.ToDto).SingleOrDefaultAsync() ?? throw Missing(id);

    public async Task<TDto> Create(TInput input)
    {
        await map.Validate(db, input, null);
        var entity = map.Create(input);
        Set.Add(entity);
        await db.SaveChangesAsync();
        return await GetById(entity.Id);
    }

    public async Task<TDto> Update(int id, TInput input)
    {
        var entity = await Find(id);
        await map.Validate(db, input, id);
        map.Update(entity, input);
        await db.SaveChangesAsync();
        return await GetById(id);
    }

    public async Task Delete(int id)
    {
        Set.Remove(await Find(id));
        await db.SaveChangesAsync();
    }

    private async Task<TEntity> Find(int id) => await Set.FindAsync(id) ?? throw Missing(id);

    private static NotFoundException Missing(int id) => new($"{typeof(TEntity).Name} {id} was not found.");
}
