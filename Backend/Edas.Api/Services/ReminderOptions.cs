namespace Edas.Api.Services;

public sealed record ReminderOptions(bool Enabled, int[] OffsetsMinutes, int TickSeconds, int MinLeadMinutes, int MaxAttempts,
    int RetryAfterMinutes, string TimeZoneId, TimeZoneInfo? Zone, string MyDutiesUrl)
{
    public static readonly TimeSpan StalePending = TimeSpan.FromMinutes(5);

    public int FinalOffset => OffsetsMinutes.Min();

    public int LargestOffset => OffsetsMinutes.Max();

    public static ReminderOptions From(IConfiguration config)
    {
        var section = config.GetSection("Reminders");
        var offsets = (section.GetSection("OffsetsMinutes").Get<int[]>() ?? []).Where(o => o > 0).Distinct().OrderDescending().ToArray();
        var zoneId = section.GetValue("TimeZoneId", "Asia/Karachi")!;
        return new(
            section.GetValue("Enabled", true),
            offsets.Length > 0 ? offsets : [45, 30],
            Math.Max(1, section.GetValue("TickSeconds", 60)),
            Math.Max(0, section.GetValue("MinLeadMinutes", 5)),
            Math.Clamp(section.GetValue("MaxAttempts", 3), 1, 10),
            Math.Max(0, section.GetValue("RetryAfterMinutes", 1)),
            zoneId,
            FindZone(zoneId),
            config.GetValue("Frontend:BaseUrl", "http://localhost:5173")!.TrimEnd('/') + "/my-duties");
    }

    public TimeZoneInfo RequireZone() => Zone ?? throw new RuleException($"The reminder time zone '{TimeZoneId}' was not found on this server.");

    public DateTime ToUtc(DateOnly date, TimeOnly time) => TimeZoneInfo.ConvertTimeToUtc(date.ToDateTime(time), RequireZone());

    public DateTime ToUtc(DateTime local) => TimeZoneInfo.ConvertTimeToUtc(DateTime.SpecifyKind(local, DateTimeKind.Unspecified), RequireZone());

    public DateTime ToLocal(DateTime utc) => TimeZoneInfo.ConvertTimeFromUtc(utc, RequireZone());

    private static TimeZoneInfo? FindZone(string id) =>
        new[] { id, "Pakistan Standard Time" }.Select(c => TimeZoneInfo.TryFindSystemTimeZoneById(c, out var zone) ? zone : null).FirstOrDefault(z => z is not null);
}
