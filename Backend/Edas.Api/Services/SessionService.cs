using System.Data;
using Edas.Api.Data;
using Edas.Api.Dtos;
using Microsoft.EntityFrameworkCore;

namespace Edas.Api.Services;

public sealed class SessionService(AppDbContext db) : ISessionService
{
    public Task<List<SessionDto>> Deleted() =>
        db.ExamSessions.IgnoreQueryFilters().AsNoTracking().Where(s => s.IsDeleted)
            .OrderBy(s => s.Date).ThenBy(s => s.StartTime).ThenBy(s => s.Id)
            .Select(new SessionMap().ToDto).ToListAsync();

    public async Task Restore(int id)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        var session = await db.ExamSessions.IgnoreQueryFilters().SingleOrDefaultAsync(s => s.Id == id)
            ?? throw new NotFoundException($"ExamSession {id} was not found.");
        if (!session.IsDeleted) throw new RuleException("This session is not deleted.");
        if (!await db.Courses.AnyAsync(c => c.Id == session.CourseId))
            throw new RuleException("The session's course no longer exists.");
        if (await db.ExamSessions.AnyAsync(s => s.CourseId == session.CourseId
                && s.Date == session.Date && s.StartTime == session.StartTime))
            throw new RuleException("An active session for this course already starts at that time.");
        session.IsDeleted = false;
        await db.SaveChangesAsync();
        await transaction.CommitAsync();
    }

    // A session that any roster, vacancy, change log or reminder refers to is kept for history and only flagged
    // IsDeleted (the query filter then hides it everywhere); a session nothing refers to is removed for real.
    public async Task Delete(int id)
    {
        var session = await db.ExamSessions.FindAsync(id) ?? throw new NotFoundException($"ExamSession {id} was not found.");
        var slots = db.Slots.Where(s => s.ExamSessionId == id).Select(s => s.Id);
        var used = await db.Assignments.AnyAsync(a => slots.Contains(a.SlotId))
            || await db.Vacancies.AnyAsync(v => slots.Contains(v.SlotId))
            || await db.AuditLogs.AnyAsync(l => l.SlotId != null && slots.Contains(l.SlotId.Value))
            || await db.DutyReminders.AnyAsync(r => slots.Contains(r.SlotId));
        if (used) session.IsDeleted = true;
        else db.ExamSessions.Remove(session);
        await db.SaveChangesAsync();
    }
}
