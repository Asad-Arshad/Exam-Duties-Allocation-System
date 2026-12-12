using System.ComponentModel.DataAnnotations;
using System.Globalization;
using System.Linq.Expressions;
using Edas.Api.Dtos;
using Edas.Api.Models;
using Edas.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Edas.Api.Controllers;

[Route("api/staff")]
public sealed class StaffController(ICrudService<Staff, StaffDto, StaffInput> s) : CrudController<Staff, StaffDto, StaffInput>(s)
{
    // An admin cannot demote or delete themselves, so the system always keeps at least one admin (the one acting).
    public override Task<StaffDto> Update(int id, StaffInput input) =>
        id == User.StaffId() && input.Role != Role.Admin ? throw new RuleException("You cannot remove your own admin role.") : base.Update(id, input);

    public override Task<NoContentResult> Delete(int id) =>
        id == User.StaffId() ? throw new RuleException("You cannot delete your own account.") : base.Delete(id);
}

[Route("api/rooms")]
public sealed class RoomsController(ICrudService<Room, RoomDto, RoomInput> s) : CrudController<Room, RoomDto, RoomInput>(s);

[Route("api/courses")]
public sealed class CoursesController(ICrudService<Course, CourseDto, CourseInput> s) : CrudController<Course, CourseDto, CourseInput>(s);

[Route("api/sessions")]
public sealed class SessionsController(ICrudService<ExamSession, SessionDto, SessionInput> s, ISessionService sessions)
    : CrudController<ExamSession, SessionDto, SessionInput>(s)
{
    public override async Task<NoContentResult> Delete(int id)
    {
        await sessions.Delete(id);
        return NoContent();
    }

    [HttpGet("deleted")]
    public Task<List<SessionDto>> Deleted() => sessions.Deleted();

    [HttpPost("{id:int}/restore")]
    public async Task<NoContentResult> Restore(int id)
    {
        await sessions.Restore(id);
        return NoContent();
    }

    protected override Expression<Func<ExamSession, bool>>? Filter()
    {
        var fromText = Request.Query["from"].ToString();
        var toText = Request.Query["to"].ToString();
        var hasFrom = !string.IsNullOrWhiteSpace(fromText);
        var hasTo = !string.IsNullOrWhiteSpace(toText);
        DateOnly from = default, to = default;

        if (hasFrom && !DateOnly.TryParseExact(fromText, "yyyy-MM-dd", CultureInfo.InvariantCulture,
                DateTimeStyles.None, out from))
            throw new ValidationException("The 'from' date must use yyyy-MM-dd format.");
        if (hasTo && !DateOnly.TryParseExact(toText, "yyyy-MM-dd", CultureInfo.InvariantCulture,
                DateTimeStyles.None, out to))
            throw new ValidationException("The 'to' date must use yyyy-MM-dd format.");
        if (hasFrom && hasTo && from > to)
            throw new ValidationException("The 'from' date cannot be later than the 'to' date.");

        if (!hasFrom && !hasTo) return null;
        if (hasFrom && hasTo) return x => x.Date >= from && x.Date <= to;
        return hasFrom ? x => x.Date >= from : x => x.Date <= to;
    }
}

[Route("api/slots")]
public sealed class SlotsController(ICrudService<Slot, SlotDto, SlotInput> s) : CrudController<Slot, SlotDto, SlotInput>(s)
{
    protected override Expression<Func<Slot, bool>>? Filter() =>
        int.TryParse(Request.Query["sessionId"], out var id) ? x => x.ExamSessionId == id : null;
}

[Route("api/unavailabilities")]
public sealed class UnavailabilitiesController(ICrudService<Unavailability, UnavailabilityDto, UnavailabilityInput> s)
    : CrudController<Unavailability, UnavailabilityDto, UnavailabilityInput>(s)
{
    protected override Expression<Func<Unavailability, bool>>? Filter() =>
        int.TryParse(Request.Query["staffId"], out var id) ? x => x.StaffId == id : null;
}
