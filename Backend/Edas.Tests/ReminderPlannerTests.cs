using Edas.Api.Models;
using Edas.Api.Services;
using Microsoft.Extensions.Configuration;

namespace Edas.Tests;

public class ReminderPlannerTests
{
    internal static readonly ReminderOptions Options = ReminderOptions.From(new ConfigurationBuilder().Build());
    private static readonly DateTime Start = new(2030, 3, 5, 4, 0, 0, DateTimeKind.Utc);

    internal static ReminderDuty Duty(DateTime? startUtc = null, IReadOnlyList<string>? others = null) =>
        new(1, 7, "Ali Raza", "ali@edas.test", "CS101", "Programming Fundamentals", "B-12",
            new DateOnly(2030, 3, 5), new TimeOnly(9, 0), new TimeOnly(12, 0), startUtc ?? Start, others ?? ["Sara Khan"]);

    private static DutyReminder Row(int offset, ReminderStatus status, int attempts = 0, DateTime? lastAttempt = null, DateTime? created = null) =>
        new() { SlotId = 1, StaffId = 7, OffsetMinutes = offset, Status = status, AttemptCount = attempts, LastAttemptAt = lastAttempt, CreatedAt = created ?? Start.AddHours(-1) };

    private static List<ReminderAction> Plan(double minutesBefore, params DutyReminder[] rows) =>
        ReminderPlanner.Plan([Duty()], rows, Start.AddMinutes(-minutesBefore), Options);

    [Fact]
    public void Exactly_45_minutes_before_sends_the_45_minute_reminder()
    {
        var send = Assert.IsType<SendReminder>(Assert.Single(Plan(45)));
        Assert.Equal(45, send.Offset);
        Assert.Equal(45, send.MinutesLeft);
    }

    [Fact]
    public void A_clock_exactly_on_the_offset_boundary_is_due() => Assert.Single(Plan(30, Row(45, ReminderStatus.Sent)));

    [Fact]
    public void Just_outside_the_largest_offset_nothing_is_due() => Assert.Empty(Plan(45.5));

    [Fact]
    public void At_30_minutes_with_45_already_sent_sends_the_30_minute_reminder()
    {
        var send = Assert.IsType<SendReminder>(Assert.Single(Plan(30, Row(45, ReminderStatus.Sent))));
        Assert.Equal(30, send.Offset);
    }

    [Fact]
    public void Sent_or_skipped_reminders_are_never_sent_again()
    {
        Assert.Empty(Plan(25, Row(45, ReminderStatus.Sent), Row(30, ReminderStatus.Sent)));
        Assert.Empty(Plan(25, Row(45, ReminderStatus.Skipped), Row(30, ReminderStatus.Sent)));
    }

    [Fact]
    public void Catching_up_at_20_minutes_sends_only_30_and_skips_45_as_superseded()
    {
        var actions = Plan(20);
        Assert.Equal(2, actions.Count);
        Assert.Equal(30, Assert.Single(actions.OfType<SendReminder>()).Offset);
        var skip = Assert.Single(actions.OfType<SkipReminder>());
        Assert.Equal((45, ReminderPlanner.Superseded), (skip.Offset, skip.Reason));
    }

    [Theory]
    [InlineData(4)]
    [InlineData(5)]
    [InlineData(0)]
    [InlineData(-10)]
    public void Duties_inside_the_minimum_lead_time_or_already_started_get_nothing(double minutesBefore) => Assert.Empty(Plan(minutesBefore));

    [Fact]
    public void A_failed_reminder_below_the_attempt_limit_is_retried_after_the_delay()
    {
        var now = Start.AddMinutes(-40);
        var failed = Row(45, ReminderStatus.Failed, attempts: 1, lastAttempt: now.AddMinutes(-2));
        var send = Assert.IsType<SendReminder>(Assert.Single(Plan(40, failed)));
        Assert.Same(failed, send.Existing);
    }

    [Fact]
    public void A_failed_reminder_inside_the_retry_delay_waits() =>
        Assert.Empty(Plan(40, Row(45, ReminderStatus.Failed, attempts: 1, lastAttempt: Start.AddMinutes(-40.5))));

    [Fact]
    public void A_failed_reminder_at_the_attempt_limit_gets_nothing() =>
        Assert.Empty(Plan(40, Row(45, ReminderStatus.Failed, attempts: Options.MaxAttempts, lastAttempt: Start.AddHours(-1))));

    [Fact]
    public void A_stale_pending_reminder_is_retried_but_a_fresh_one_is_left_alone()
    {
        Assert.Single(Plan(40, Row(45, ReminderStatus.Pending, lastAttempt: Start.AddMinutes(-46))));
        Assert.Empty(Plan(40, Row(45, ReminderStatus.Pending, lastAttempt: Start.AddMinutes(-42))));
    }

    [Fact]
    public void The_email_states_the_real_minutes_left_not_the_offset()
    {
        var send = Assert.IsType<SendReminder>(Assert.Single(Plan(37)));
        Assert.Equal((45, 37), (send.Offset, send.MinutesLeft));
    }

    [Fact]
    public void Nine_oclock_in_Karachi_is_four_oclock_utc() =>
        Assert.Equal(new DateTime(2030, 3, 5, 4, 0, 0, DateTimeKind.Utc), Options.ToUtc(new DateOnly(2030, 3, 5), new TimeOnly(9, 0)));

    [Fact]
    public void Default_options_match_the_specification()
    {
        Assert.Equal([45, 30], Options.OffsetsMinutes);
        Assert.Equal(30, Options.FinalOffset);
        Assert.NotNull(Options.Zone);
    }

    [Fact]
    public void Due_count_includes_reminders_not_yet_sent_inside_the_window() =>
        Assert.Equal(1, ReminderPlanner.CountDue([Duty()], [Row(45, ReminderStatus.Sent)], Start.AddHours(-2), Start.AddHours(22), Options));
}
