using MySqlConnector;

namespace Edas.Api.Services;

public sealed class ReminderWorker(IServiceScopeFactory scopes, ReminderOptions options, TimeProvider time, ILogger<ReminderWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!options.Enabled)
        {
            logger.LogInformation("Duty reminders are disabled (Reminders:Enabled is false).");
            return;
        }
        if (options.Zone is null)
        {
            logger.LogError("Duty reminders are off: neither the time zone '{Zone}' nor 'Pakistan Standard Time' exists on this server.", options.TimeZoneId);
            return;
        }
        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(options.TickSeconds), time);
        while (await timer.WaitForNextTickAsync(stoppingToken)) await Tick(stoppingToken);
    }

    public async Task Tick(CancellationToken ct)
    {
        try
        {
            using var scope = scopes.CreateScope();
            var result = await scope.ServiceProvider.GetRequiredService<ReminderService>().RunOnce(time.GetUtcNow().UtcDateTime, ct);
            if (result.Planned > 0)
                logger.LogInformation("Duty reminders: {Sent} sent, {Skipped} skipped, {Failed} failed.", result.Sent, result.Skipped, result.Failed);
        }
        catch (Exception ex) when (!ct.IsCancellationRequested)
        {
            if (ex.GetBaseException() is MySqlException { ErrorCode: MySqlErrorCode.NoSuchTable })
                logger.LogWarning("Duty reminders skipped: the DutyReminders table does not exist yet. Apply the AddDutyReminders migration.");
            else
                logger.LogError(ex, "The duty reminder check failed; it runs again on the next tick.");
        }
    }
}
