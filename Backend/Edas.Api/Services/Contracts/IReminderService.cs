using Edas.Api.Dtos;
using Edas.Api.Models;

namespace Edas.Api.Services;

// Duty reminder emails: the scheduled run, the admin dashboard, retries and the test email.
public interface IReminderService
{
    Task<ReminderRunResult> RunOnce(DateTime nowUtc, CancellationToken ct = default);
    Task<ReminderRunResult> Simulate(DateTime nowLocal, CancellationToken ct);
    Task<ReminderPage> List(ReminderQuery q, CancellationToken ct);
    Task<ReminderSummary> Summary(CancellationToken ct);
    Task Retry(int id, CancellationToken ct);
    Task SendTest(int staffId, CancellationToken ct);
}
