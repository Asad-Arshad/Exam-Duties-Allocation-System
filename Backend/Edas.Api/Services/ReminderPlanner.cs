using Edas.Api.Models;

namespace Edas.Api.Services;

public sealed record ReminderDuty(int SlotId, int StaffId, string StaffName, string StaffEmail, string CourseCode, string CourseTitle,
    string Room, DateOnly Date, TimeOnly Start, TimeOnly End, DateTime StartUtc, IReadOnlyList<string> AlsoOnDuty);

public abstract record ReminderAction(ReminderDuty Duty, int Offset, DutyReminder? Existing);

public sealed record SendReminder(ReminderDuty Duty, int Offset, int MinutesLeft, DutyReminder? Existing) : ReminderAction(Duty, Offset, Existing);

public sealed record SkipReminder(ReminderDuty Duty, int Offset, string Reason, DutyReminder? Existing) : ReminderAction(Duty, Offset, Existing);

public static class ReminderPlanner
{
    public const string Superseded = "superseded";

    public static List<ReminderAction> Plan(IEnumerable<ReminderDuty> duties, IReadOnlyCollection<DutyReminder> existing, DateTime nowUtc, ReminderOptions options)
    {
        var actions = new List<ReminderAction>();
        foreach (var duty in Upcoming(duties, nowUtc, options))
        {
            var minutesLeft = (duty.StartUtc - nowUtc).TotalMinutes;
            var due = options.OffsetsMinutes.Where(o => minutesLeft <= o).Order().ToList();
            foreach (var offset in due)
            {
                var row = Find(existing, duty, offset);
                if (!Actionable(row, nowUtc, options)) continue;
                actions.Add(offset == due[0]
                    ? new SendReminder(duty, offset, (int)Math.Round(minutesLeft), row)
                    : new SkipReminder(duty, offset, Superseded, row));
            }
        }
        return actions;
    }

    public static int CountDue(IEnumerable<ReminderDuty> duties, IReadOnlyCollection<DutyReminder> existing, DateTime nowUtc, DateTime untilUtc, ReminderOptions options) =>
        Upcoming(duties, nowUtc, options)
            .SelectMany(_ => options.OffsetsMinutes, (duty, offset) => (duty, offset))
            .Count(p => p.duty.StartUtc.AddMinutes(-p.offset) <= untilUtc && !Finished(Find(existing, p.duty, p.offset), options));

    private static IEnumerable<ReminderDuty> Upcoming(IEnumerable<ReminderDuty> duties, DateTime nowUtc, ReminderOptions options) =>
        duties.Where(d => d.StartUtc > nowUtc.AddMinutes(options.MinLeadMinutes));

    private static DutyReminder? Find(IEnumerable<DutyReminder> existing, ReminderDuty duty, int offset) =>
        existing.FirstOrDefault(r => r.SlotId == duty.SlotId && r.StaffId == duty.StaffId && r.OffsetMinutes == offset);

    private static bool Finished(DutyReminder? row, ReminderOptions options) =>
        row is { Status: ReminderStatus.Sent or ReminderStatus.Skipped } || row is { Status: ReminderStatus.Failed } && row.AttemptCount >= options.MaxAttempts;

    private static bool Actionable(DutyReminder? row, DateTime nowUtc, ReminderOptions options) => row switch
    {
        null => true,
        { Status: ReminderStatus.Pending } => (row.LastAttemptAt ?? row.CreatedAt) <= nowUtc - ReminderOptions.StalePending,
        { Status: ReminderStatus.Failed } => row.AttemptCount < options.MaxAttempts
            && (row.LastAttemptAt is null || row.LastAttemptAt <= nowUtc.AddMinutes(-options.RetryAfterMinutes)),
        _ => false
    };
}
