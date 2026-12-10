using Microsoft.Data.SqlClient;

namespace Edas.Api.Services;

public sealed partial class ReminderWorker(IServiceScopeFactory scopes, ReminderOptions options, TimeProvider time, ILogger<ReminderWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!options.Enabled)
        {
            LogDisabled(logger);
            return;
        }
        if (options.Zone is null)
        {
            LogZoneMissing(logger, options.TimeZoneId);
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
            var result = await scope.ServiceProvider.GetRequiredService<IReminderService>().RunOnce(time.GetUtcNow().UtcDateTime, ct);
            if (result.Planned > 0)
                LogTickResult(logger, result.Sent, result.Skipped, result.Failed);
        }
        catch (Exception ex) when (!ct.IsCancellationRequested)
        {
            if (ex.GetBaseException() is SqlException { Number: 208 })
                LogTableMissing(logger);
            else
                LogTickFailed(logger, ex);
        }
    }

    [LoggerMessage(EventId = 2001, Level = LogLevel.Information, Message = "Duty reminders are disabled (Reminders:Enabled is false).")]
    private static partial void LogDisabled(ILogger logger);

    [LoggerMessage(EventId = 2002, Level = LogLevel.Error, Message = "Duty reminders are off: neither the time zone '{Zone}' nor 'Pakistan Standard Time' exists on this server.")]
    private static partial void LogZoneMissing(ILogger logger, string zone);

    [LoggerMessage(EventId = 2003, Level = LogLevel.Information, Message = "Duty reminders: {Sent} sent, {Skipped} skipped, {Failed} failed.")]
    private static partial void LogTickResult(ILogger logger, int sent, int skipped, int failed);

    [LoggerMessage(EventId = 2004, Level = LogLevel.Warning, Message = "Duty reminders skipped: the DutyReminders table does not exist yet. Apply the AddDutyReminders migration.")]
    private static partial void LogTableMissing(ILogger logger);

    [LoggerMessage(EventId = 2005, Level = LogLevel.Error, Message = "The duty reminder check failed; it runs again on the next tick.")]
    private static partial void LogTickFailed(ILogger logger, Exception exception);
}
