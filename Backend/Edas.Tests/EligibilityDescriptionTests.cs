using Edas.Api.Services;
using Xunit;

namespace Edas.Tests;

public class EligibilityDescriptionTests
{
    [Theory]
    [InlineData(Block.None, "The staff member is eligible.")]
    [InlineData(Block.Unavailable, "The staff member is unavailable at this time.")]
    [InlineData(Block.OwnCourse, "The staff member teaches this course.")]
    [InlineData(Block.Overlap, "The staff member already has an overlapping duty.")]
    [InlineData(Block.AtLimit, "The staff member has reached their maximum number of duties.")]
    public void Describe_ShouldReturnCorrectMessageForEachBlock(
        Block block, string expected)
    {
        var result = EligibilityService.Describe(block);

        Assert.Equal(expected, result);
    }
}
