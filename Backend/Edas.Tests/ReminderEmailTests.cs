using Edas.Api.Email;
using Edas.Api.Services;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;

namespace Edas.Tests;

public sealed class FakeTime(DateTimeOffset now) : TimeProvider
{
    public override DateTimeOffset GetUtcNow() => now;
}

public class ReminderEmailTests
{
    private const string Url = "http://localhost:5173/my-duties";

    private static EmailMessage Compose(ReminderDuty? duty = null, int minutesLeft = 44, bool final = false) =>
        ReminderEmail.Compose(duty ?? ReminderPlannerTests.Duty(), minutesLeft, final, Url);

    [Fact]
    public void The_email_states_every_duty_detail()
    {
        var mail = Compose();
        Assert.Equal("Duty reminder: CS101 Programming Fundamentals - B-12, 9:00 AM", mail.Subject);
        foreach (var part in new[] { "CS101 Programming Fundamentals", "B-12", "Tue 5 Mar 2030", "9:00 AM - 12:00 PM", "3 hours", "Sara Khan", "Starts in about 44 minutes", Url })
        {
            Assert.Contains(part, mail.Text);
            Assert.Contains(part, mail.Html);
        }
        Assert.Equal(("ali@edas.test", "Ali Raza"), (mail.To, mail.ToName));
    }

    [Fact]
    public void A_teacher_alone_in_the_room_sees_none() =>
        Assert.Contains("Also on duty in this room: none", Compose(ReminderPlannerTests.Duty(others: [])).Text);

    [Fact]
    public void Only_the_final_reminder_says_so()
    {
        Assert.DoesNotContain("final reminder", Compose().Text);
        Assert.Contains("This is your final reminder", Compose(final: true).Text);
        Assert.Contains("This is your final reminder", Compose(final: true).Html);
    }

    [Fact]
    public void Dynamic_values_are_html_encoded()
    {
        var duty = ReminderPlannerTests.Duty() with { CourseTitle = "<script>alert(1)</script>" };
        var html = Compose(duty).Html;
        Assert.DoesNotContain("<script>", html);
        Assert.Contains("&lt;script&gt;", html);
    }

    [Fact]
    public void No_other_persons_email_address_appears()
    {
        var mail = Compose(ReminderPlannerTests.Duty(others: ["Sara Khan", "Bilal Ahmed"]));
        Assert.DoesNotContain("@", mail.Text);
        Assert.DoesNotContain("@", mail.Html);
    }

    [Fact]
    public void Line_breaks_never_reach_a_header()
    {
        var mail = Compose(ReminderPlannerTests.Duty() with { StaffName = "Ali\r\nBcc: x@evil.test", CourseTitle = "Maths\nBcc: y@evil.test" });
        Assert.DoesNotContain('\n', mail.Subject + mail.ToName);
        Assert.DoesNotContain('\r', mail.Subject + mail.ToName);
    }

    [Fact]
    public async Task The_worker_survives_a_failing_tick()
    {
        var services = new ServiceCollection()
            .AddScoped<IReminderService>(_ => throw new InvalidOperationException("Table 'edas.DutyReminders' doesn't exist"))
            .BuildServiceProvider();
        var worker = new ReminderWorker(services.GetRequiredService<IServiceScopeFactory>(), ReminderPlannerTests.Options,
            new FakeTime(new DateTimeOffset(2030, 3, 5, 3, 15, 0, TimeSpan.Zero)), NullLogger<ReminderWorker>.Instance);
        await worker.Tick(CancellationToken.None);
        await worker.Tick(CancellationToken.None);
    }
}
