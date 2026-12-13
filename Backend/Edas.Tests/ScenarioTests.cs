using Edas.Api.Services;

namespace Edas.Tests;

public class ScenarioTests
{
    private static readonly DateOnly Day = new(2030, 1, 10);

    private static readonly ILookup<int, TimeBlock> NoUnavailability =
        Array.Empty<(int, TimeBlock)>().ToLookup(x => x.Item1, x => x.Item2);

    private static TimeBlock At(int start, int end, DateOnly? date = null) =>
        new(date ?? Day, new TimeOnly(start, 0), new TimeOnly(end, 0));

    private static SlotInfo Slot(int id, int start, int end, int required = 1, DateOnly? date = null) =>
        new(id, At(start, end, date), required);

    private static StaffInfo[] Staff(params int[] maxDuties) =>
        maxDuties.Select((max, i) => new StaffInfo(i + 1, max)).ToArray();

    [Fact]
    public void Scenario1_Complete_roster_fills_every_required_position()
    {
        var slots = new[]
        {
            Slot(1, 9, 12, 2),
            Slot(2, 13, 15, 2)
        };

        var result = AllocationService.Allocate(Staff(2, 2), slots, NoUnavailability);

        Assert.Equal(4, result.Assignments.Count);
        Assert.Empty(result.Vacancies);

        foreach (var slot in slots)
        {
            Assert.Equal(slot.Required,
                result.Assignments.Count(a => a.SlotId == slot.Id));
        }
    }

    [Fact]
    public void Scenario2_Partial_overlap_blocks_the_second_duty()
    {
        var result = AllocationService.Allocate(
            Staff(5),
            [Slot(1, 9, 12), Slot(2, 11, 13)],
            NoUnavailability);

        Assert.Single(result.Assignments);
        Assert.Equal(1, result.Assignments[0].SlotId);
        Assert.Equal(1, Assert.Single(result.Vacancies).Busy);
    }

    [Fact]
    public void Scenario3_Unavailable_staff_are_never_assigned()
    {
        var unavailable = new[]
        {
            (1, At(9, 12))
        }.ToLookup(x => x.Item1, x => x.Item2);

        var result = AllocationService.Allocate(
            Staff(2, 2),
            [Slot(1, 9, 12)],
            unavailable);

        Assert.DoesNotContain(result.Assignments, a => a.StaffId == 1);
        Assert.Contains(result.Assignments, a => a.StaffId == 2);
    }

    [Fact]
    public void Scenario4_Staff_shortage_reports_blocking_reasons()
    {
        var unavailable = new[]
        {
            (1, At(9, 12))
        }.ToLookup(x => x.Item1, x => x.Item2);

        var result = AllocationService.Allocate(
            Staff(2, 0),
            [Slot(1, 9, 12, 2)],
            unavailable);

        var vacancy = Assert.Single(result.Vacancies);

        Assert.Equal(2, vacancy.Missing);
        Assert.Equal(1, vacancy.Unavailable);
        Assert.Equal(1, vacancy.AtLimit);
    }

    [Fact]
    public void Scenario5_No_staff_member_exceeds_maximum_duties()
    {
        var result = AllocationService.Allocate(
            Staff(1, 1),
            [
                Slot(1, 9, 10),
                Slot(2, 11, 12),
                Slot(3, 13, 14)
            ],
            NoUnavailability);

        var dutyCounts = result.Assignments
            .GroupBy(a => a.StaffId)
            .ToDictionary(g => g.Key, g => g.Count());

        Assert.All(dutyCounts.Values, count => Assert.True(count <= 1));
        Assert.Equal(2, result.Assignments.Count);
        Assert.Single(result.Vacancies);
    }

    [Fact]
    public void Scenario6_Workload_is_balanced_when_equal_duties_are_available()
    {
        var result = AllocationService.Allocate(
            Staff(4, 4),
            [
                Slot(1, 9, 10),
                Slot(2, 10, 11),
                Slot(3, 11, 12),
                Slot(4, 13, 14)
            ],
            NoUnavailability);

        var dutyCounts = result.Assignments
            .GroupBy(a => a.StaffId)
            .Select(g => g.Count())
            .ToArray();

        Assert.Equal(2, dutyCounts.Length);
        Assert.Equal(2, dutyCounts[0]);
        Assert.Equal(2, dutyCounts[1]);
        Assert.Equal(0, dutyCounts.Max() - dutyCounts.Min());
    }

    [Fact]
    public void Scenario7_Conflicting_replacement_is_rejected()
    {
        var staff = new StaffInfo(1, MaxDuties: 1);
        var existingDuty = At(9, 12);
        var replacement = At(11, 13);

        Assert.Equal(
            Block.Overlap,
            EligibilityService.Check(staff, replacement, [existingDuty], []));

        Assert.Equal(
            Block.AtLimit,
            EligibilityService.Check(staff, At(14, 15), [existingDuty], []));

        Assert.Equal(
            Block.Unavailable,
            EligibilityService.Check(staff, At(14, 15), [], [At(13, 16)]));
    }
}
