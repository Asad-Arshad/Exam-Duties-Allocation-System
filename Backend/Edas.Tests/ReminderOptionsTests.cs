using Edas.Api.Services;
using Microsoft.Extensions.Configuration;
using Xunit;

namespace Edas.Tests;

public class ReminderOptionsTests
{
    private static readonly int[] DefaultOffsets = [45, 30];
    private static readonly int[] CustomOffsets = [60, 30];
    private static ReminderOptions CreateOptions(Dictionary<string, string?> settings)
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(settings)
            .Build();

        return ReminderOptions.From(config);
    }

    [Fact]
    public void From_ShouldUseDefaultValuesWhenConfigurationIsEmpty()
    {
        var options = CreateOptions(new());

        Assert.True(options.Enabled);
        Assert.Equal(DefaultOffsets, options.OffsetsMinutes);
        Assert.Equal(60, options.TickSeconds);
        Assert.Equal(5, options.MinLeadMinutes);
        Assert.Equal(3, options.MaxAttempts);
        Assert.Equal(1, options.RetryAfterMinutes);
        Assert.Equal("Asia/Karachi", options.TimeZoneId);
        Assert.Equal("http://localhost:5173/my-duties", options.MyDutiesUrl);
        Assert.NotNull(options.Zone);
    }

    [Fact]
    public void From_ShouldRemoveInvalidAndDuplicateOffsetsAndSortDescending()
    {
        var options = CreateOptions(new()
        {
            ["Reminders:OffsetsMinutes:0"] = "30",
            ["Reminders:OffsetsMinutes:1"] = "-5",
            ["Reminders:OffsetsMinutes:2"] = "60",
            ["Reminders:OffsetsMinutes:3"] = "30",
            ["Reminders:OffsetsMinutes:4"] = "0"
        });

        Assert.Equal(CustomOffsets, options.OffsetsMinutes);
        Assert.Equal(30, options.FinalOffset);
        Assert.Equal(60, options.LargestOffset);
    }

    [Fact]
    public void From_ShouldUseDefaultOffsetsWhenConfiguredOffsetsAreInvalid()
    {
        var options = CreateOptions(new()
        {
            ["Reminders:OffsetsMinutes:0"] = "0",
            ["Reminders:OffsetsMinutes:1"] = "-10"
        });

        Assert.Equal(DefaultOffsets, options.OffsetsMinutes);
    }

    [Fact]
    public void From_ShouldApplyMinimumAndMaximumConfigurationLimits()
    {
        var options = CreateOptions(new()
        {
            ["Reminders:TickSeconds"] = "0",
            ["Reminders:MinLeadMinutes"] = "-5",
            ["Reminders:MaxAttempts"] = "20",
            ["Reminders:RetryAfterMinutes"] = "-2"
        });

        Assert.Equal(1, options.TickSeconds);
        Assert.Equal(0, options.MinLeadMinutes);
        Assert.Equal(10, options.MaxAttempts);
        Assert.Equal(0, options.RetryAfterMinutes);
    }

    [Fact]
    public void From_ShouldRespectConfiguredReminderSettings()
    {
        var options = CreateOptions(new()
        {
            ["Reminders:Enabled"] = "false",
            ["Reminders:TickSeconds"] = "20",
            ["Reminders:MinLeadMinutes"] = "10",
            ["Reminders:MaxAttempts"] = "5",
            ["Reminders:RetryAfterMinutes"] = "3",
            ["Frontend:BaseUrl"] = "https://example.com/"
        });

        Assert.False(options.Enabled);
        Assert.Equal(20, options.TickSeconds);
        Assert.Equal(10, options.MinLeadMinutes);
        Assert.Equal(5, options.MaxAttempts);
        Assert.Equal(3, options.RetryAfterMinutes);
        Assert.Equal("https://example.com/my-duties", options.MyDutiesUrl);
    }

    [Fact]
    public void ToUtcAndToLocal_ShouldConvertPakistanTimeCorrectly()
    {
        var options = CreateOptions(new());

        var utc = options.ToUtc(new DateOnly(2030, 1, 10), new TimeOnly(9, 0));
        var local = options.ToLocal(utc);

        Assert.Equal(new DateTime(2030, 1, 10, 4, 0, 0), utc);
        Assert.Equal(new DateTime(2030, 1, 10, 9, 0, 0), local);
    }

    [Theory]
    [InlineData("0", 1)]
    [InlineData("5", 5)]
    [InlineData("99", 10)]
    public void From_ShouldClampMaxAttemptsBetweenOneAndTen(string value, int expected)
    {
        var options = CreateOptions(new() { ["Reminders:MaxAttempts"] = value });
        Assert.Equal(expected, options.MaxAttempts);
    }

    [Fact]
    public void From_ShouldFallBackToPakistanTimeForUnknownTimeZone()
    {
        var options = CreateOptions(new() { ["Reminders:TimeZoneId"] = "Mars/Base" });
        Assert.Equal("Mars/Base", options.TimeZoneId);
        Assert.NotNull(options.Zone);
        Assert.Equal(TimeSpan.FromHours(5), options.Zone.BaseUtcOffset);
    }

}
