namespace Edas.Tests;

public class CiFailureDemoTests
{
    [Fact]
    public void Demo_ShouldFailToProveCiDetectsTestFailures()
    {
        Assert.Equal(5, 4);
    }
}
