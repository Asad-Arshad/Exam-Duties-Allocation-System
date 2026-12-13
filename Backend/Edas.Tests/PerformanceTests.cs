using System.Diagnostics;
using Edas.Api.Services;
using Xunit;
using Xunit.Abstractions;

namespace Edas.Tests;

public class PerformanceTests
{
    private readonly ITestOutputHelper _output;

    public PerformanceTests(ITestOutputHelper output)
    {
        _output = output;
    }

    [Fact]
    public void NFR05_Allocation_of_60_staff_and_120_slots_takes_under_5_seconds()
    {
        var staff = Enumerable.Range(1, 60)
            .Select(id => new StaffInfo(id, MaxDuties: 10))
            .ToArray();

        var slots = Enumerable.Range(1, 120)
            .Select(id =>
            {
                var date = new DateOnly(2030, 1, 1).AddDays((id - 1) / 40);
                var startMinutes = 8 * 60 + ((id - 1) % 40) * 15;
                var start = TimeOnly.FromTimeSpan(TimeSpan.FromMinutes(startMinutes));

                return new SlotInfo(
                    id,
                    new TimeBlock(date, start, start.AddMinutes(30)),
                    Required: 1);
            })
            .ToArray();

        var unavailable = Array.Empty<(int, TimeBlock)>()
            .ToLookup(x => x.Item1, x => x.Item2);

        var stopwatch = Stopwatch.StartNew();
        var result = AllocationService.Allocate(staff, slots, unavailable);
        stopwatch.Stop();

        _output.WriteLine(
            $"Allocation time for 60 staff and 120 slots: {stopwatch.ElapsedMilliseconds} ms");

        Assert.Equal(120, result.Assignments.Count);
        Assert.Empty(result.Vacancies);
        Assert.True(
            stopwatch.Elapsed < TimeSpan.FromSeconds(5),
            $"Allocation took {stopwatch.Elapsed.TotalSeconds:F3} seconds; expected under 5 seconds.");
    }
}
