using System.Text.RegularExpressions;
using Edas.Api.Data;
using Edas.Api.Dtos;
using Edas.Api.Email;
using Edas.Api.Hubs;
using Edas.Api.Models;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Data.SqlClient;

namespace Edas.Api.Services;

public sealed partial class ReminderService(AppDbContext db, ReminderOptions options, IEnumerable<IEmailSender> senders,
    IHubContext<NotificationHub> hub, TimeProvider time, ILogger<ReminderService> logger) : IReminderService
{
    private readonly IEmailSender? sender = senders.SingleOrDefault();

    private DateTime Now => time.GetUtcNow().UtcDateTime;

    public async Task<ReminderRunResult> RunOnce(DateTime nowUtc, CancellationToken ct = default)
    {
        var duties = await Duties(nowUtc, nowUtc.AddMinutes(options.LargestOffset), ct);
        var actions = ReminderPlanner.Plan(duties, await Existing(duties, ct), nowUtc, options);
        int sent = 0, skipped = 0, failed = 0;
        foreach (var action in actions)
        {
            if (action is SkipReminder skip)
            {
                if (await Claim(skip, ReminderStatus.Skipped, nowUtc, skip.Reason, ct) is not null) skipped++;
            }
            else if (await Send((SendReminder)action, nowUtc, ct) is { } delivered)
            {
                if (delivered) sent++; else failed++;
            }
        }
        return new ReminderRunResult(actions.Count, sent, skipped, failed);
    }

    public Task<ReminderRunResult> Simulate(DateTime nowLocal, CancellationToken ct) => RunOnce(options.ToUtc(nowLocal), ct);

    public async Task<ReminderPage> List(ReminderQuery q, CancellationToken ct)
    {
        var rows = db.DutyReminders.AsNoTracking().Where(r => (q.Status == null || r.Status == q.Status)
            && (q.Date == null || r.Slot.ExamSession.Date == q.Date) && (q.StaffId == null || r.StaffId == q.StaffId));
        var items = await rows.OrderByDescending(r => r.Id).Skip((q.Page - 1) * q.PageSize).Take(q.PageSize)
            .Select(r => new ReminderRowDto(r.Id, r.StaffId, r.Staff.Name, r.Slot.ExamSession.Course.Code, r.Slot.ExamSession.Course.Title,
                r.Slot.Room.Name, r.Slot.ExamSession.Date, r.Slot.ExamSession.StartTime, r.OffsetMinutes, r.Status, r.AttemptCount, r.SentAt, r.LastError))
            .ToListAsync(ct);
        return new ReminderPage(items, await rows.CountAsync(ct), q.Page, q.PageSize);
    }

    public async Task<ReminderSummary> Summary(CancellationToken ct)
    {
        var now = Now;
        var startOfToday = options.ToUtc(options.ToLocal(now).Date);
        var today = await db.DutyReminders.AsNoTracking().Where(r => (r.LastAttemptAt ?? r.CreatedAt) >= startOfToday)
            .GroupBy(r => r.Status).Select(g => new { g.Key, Count = g.Count() }).ToDictionaryAsync(g => g.Key, g => g.Count, ct);
        var until = now.AddHours(24);
        var duties = await Duties(now, until.AddMinutes(options.LargestOffset), ct);
        var due = ReminderPlanner.CountDue(duties, await Existing(duties, ct), now, until, options);
        return new ReminderSummary(today.GetValueOrDefault(ReminderStatus.Sent), today.GetValueOrDefault(ReminderStatus.Failed),
            today.GetValueOrDefault(ReminderStatus.Skipped), due);
    }

    public async Task Retry(int id, CancellationToken ct)
    {
        var row = await db.DutyReminders.Include(r => r.Slot.ExamSession).SingleOrDefaultAsync(r => r.Id == id, ct)
            ?? throw new NotFoundException($"Reminder {id} was not found.");
        if (row.Status != ReminderStatus.Failed) throw new RuleException("Only a failed reminder can be retried.");
        if (options.ToUtc(row.Slot.ExamSession.Date, row.Slot.ExamSession.StartTime) <= Now)
            throw new RuleException("This duty has already started, so its reminder cannot be retried.");
        (row.AttemptCount, row.LastAttemptAt) = (0, null);
        await db.SaveChangesAsync(ct);
    }

    public async Task SendTest(int staffId, CancellationToken ct)
    {
        var me = await db.Staff.AsNoTracking().SingleAsync(s => s.Id == staffId, ct);
        var start = options.ToLocal(Now).AddMinutes(options.FinalOffset);
        var sample = new ReminderDuty(0, me.Id, me.Name, me.Email, "TEST101", "Sample Paper (test email)", "Sample Room",
            DateOnly.FromDateTime(start), TimeOnly.FromDateTime(start), TimeOnly.FromDateTime(start.AddHours(2)), start, ["Sample Colleague"]);
        if (sender is null) throw new RuleException("Email is not configured on the server.");
        try { await sender.SendAsync(ReminderEmail.Compose(sample, options.FinalOffset, false, options.MyDutiesUrl), ct); }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            LogTestFailed(logger, ShortError(ex));
            throw new RuleException("The test email could not be sent. Check the server's email settings.");
        }
    }

    private async Task<List<ReminderDuty>> Duties(DateTime fromUtc, DateTime toUtc, CancellationToken ct)
    {
        var version = await db.RosterVersions.LatestPublishedId(ct);
        if (version is null) return [];
        var (firstDay, lastDay) = (DateOnly.FromDateTime(options.ToLocal(fromUtc)), DateOnly.FromDateTime(options.ToLocal(toUtc)));
        var rows = await db.Assignments.AsNoTracking()
            .Where(a => a.RosterVersionId == version && a.Slot.ExamSession.Date >= firstDay && a.Slot.ExamSession.Date <= lastDay)
            .Select(a => new
            {
                a.SlotId, a.StaffId, a.Staff.Name, a.Staff.Email, a.Slot.ExamSession.Course.Code, a.Slot.ExamSession.Course.Title,
                Room = a.Slot.Room.Name, a.Slot.ExamSession.Date, a.Slot.ExamSession.StartTime, a.Slot.ExamSession.EndTime,
                Others = db.Assignments.Where(o => o.RosterVersionId == version && o.SlotId == a.SlotId && o.StaffId != a.StaffId)
                    .OrderBy(o => o.Staff.Name).Select(o => o.Staff.Name).ToList()
            })
            .ToListAsync(ct);
        return rows
            .Select(r => new ReminderDuty(r.SlotId, r.StaffId, r.Name, r.Email, r.Code, r.Title, r.Room, r.Date, r.StartTime, r.EndTime,
                options.ToUtc(r.Date, r.StartTime), r.Others))
            .Where(d => d.StartUtc > fromUtc && d.StartUtc <= toUtc)
            .ToList();
    }

    private async Task<List<DutyReminder>> Existing(List<ReminderDuty> duties, CancellationToken ct)
    {
        if (duties.Count == 0) return [];
        var slotIds = duties.Select(d => d.SlotId).Distinct().ToList();
        return await db.DutyReminders.Where(r => slotIds.Contains(r.SlotId)).ToListAsync(ct);
    }

    private async Task<bool?> Send(SendReminder action, DateTime now, CancellationToken ct)
    {
        var row = await Claim(action, ReminderStatus.Pending, now, null, ct);
        if (row is null) return null;
        try
        {
            if (sender is null) throw new InvalidOperationException("Email is not configured on the server.");
            await sender.SendAsync(ReminderEmail.Compose(action.Duty, action.MinutesLeft, action.Offset == options.FinalOffset, options.MyDutiesUrl), ct);
            (row.Status, row.SentAt, row.LastError) = (ReminderStatus.Sent, now, null);
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            (row.Status, row.LastError) = (ReminderStatus.Failed, ShortError(ex));
            LogReminderFailed(logger, row.Id, row.LastError);
        }
        row.AttemptCount++;
        await db.SaveChangesAsync(ct);
        if (row.Status != ReminderStatus.Sent) return false;
        var duty = action.Duty;
        await hub.Clients.Group(NotificationHub.Group(duty.StaffId)).SendAsync(NotificationHub.DutyReminder,
            new DutyReminderNotice(duty.CourseCode, duty.Room, action.MinutesLeft, duty.Date.ToDateTime(duty.Start)), ct);
        return true;
    }

    private async Task<DutyReminder?> Claim(ReminderAction action, ReminderStatus status, DateTime now, string? reason, CancellationToken ct)
    {
        var row = action.Existing ?? db.DutyReminders.Add(new DutyReminder
        {
            SlotId = action.Duty.SlotId, StaffId = action.Duty.StaffId, OffsetMinutes = action.Offset,
            DueAt = action.Duty.StartUtc.AddMinutes(-action.Offset), CreatedAt = now
        }).Entity;
        row.Status = status;
        row.LastError = reason;
        if (status == ReminderStatus.Pending) row.LastAttemptAt = now;
        try
        {
            await db.SaveChangesAsync(ct);
            return row;
        }
        catch (DbUpdateException ex) when (ex.InnerException is SqlException { Number: 2601 or 2627 })
        {
            db.Entry(row).State = EntityState.Detached;
            return null;
        }
    }

    private static string ShortError(Exception ex)
    {
        var text = $"{ex.GetType().Name}: {EmailAddress().Replace(ex.Message.ReplaceLineEndings(" "), "[address]")}";
        return text.Length <= 200 ? text : text[..200];
    }

    [LoggerMessage(EventId = 2101, Level = LogLevel.Warning, Message = "Test reminder failed: {Error}")]
    private static partial void LogTestFailed(ILogger logger, string error);

    [LoggerMessage(EventId = 2102, Level = LogLevel.Warning, Message = "Duty reminder {Id} failed: {Error}")]
    private static partial void LogReminderFailed(ILogger logger, int id, string? error);

    [GeneratedRegex(@"\S+@\S+")]
    private static partial Regex EmailAddress();
}
