using Edas.Api.Dtos;
using Edas.Api.Models;
using Edas.Api.Security;
using Edas.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Edas.Api.Controllers;

[ApiController, Route("api/reminders"), Authorize(Roles = nameof(Role.Admin))]
public sealed class RemindersController(IReminderService reminders, IWebHostEnvironment env) : ControllerBase
{
    [HttpGet]
    public Task<ReminderPage> List([FromQuery] ReminderQuery query, CancellationToken ct) => reminders.List(query, ct);

    [HttpGet("summary")]
    public Task<ReminderSummary> Summary(CancellationToken ct) => reminders.Summary(ct);

    [HttpPost("{id:int}/retry")]
    public async Task<NoContentResult> Retry(int id, CancellationToken ct)
    {
        await reminders.Retry(id, ct);
        return NoContent();
    }

    [HttpPost("test"), EnableRateLimiting(RateLimits.ReminderTest)]
    public async Task<MessageResponse> Test(CancellationToken ct)
    {
        await reminders.SendTest(User.StaffId(), ct);
        return new MessageResponse("A sample reminder was sent to your email address.");
    }

    [HttpPost("simulate")]
    public async Task<ActionResult<ReminderRunResult>> Simulate(SimulateRequest request, CancellationToken ct) =>
        env.IsDevelopment() ? await reminders.Simulate(request.NowLocal!.Value, ct) : NotFound();
}
