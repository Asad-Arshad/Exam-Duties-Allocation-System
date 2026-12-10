using Edas.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Edas.Api.Services;

public sealed class SessionService(AppDbContext db) : ISessionService
{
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
