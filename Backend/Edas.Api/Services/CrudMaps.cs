using System.ComponentModel.DataAnnotations;
using System.Linq.Expressions;
using Edas.Api.Data;
using Microsoft.EntityFrameworkCore;
using Edas.Api.Dtos;
using Edas.Api.Models;
using Microsoft.AspNetCore.Identity;

namespace Edas.Api.Services;

public sealed class StaffMap(IPasswordHasher<Staff> hasher) : ICrudMap<Staff, StaffDto, StaffInput>
{
    public Expression<Func<Staff, StaffDto>> ToDto => s => new StaffDto(s.Id, s.Name, s.Email, s.Role, s.MaxDuties);

    public Staff Create(StaffInput input)
    {
        if (input.Password is null) throw new ValidationException("Password is required.");
        var staff = new Staff();
        Update(staff, input);
        return staff;
    }

    public void Update(Staff entity, StaffInput input)
    {
        (entity.Name, entity.Email, entity.Role, entity.MaxDuties) = (input.Name, input.Email, input.Role!.Value, input.MaxDuties);
        // On update a missing password keeps the current one.
        if (input.Password is not null) entity.PasswordHash = hasher.HashPassword(entity, input.Password);
    }
}

public sealed class CourseMap : ICrudMap<Course, CourseDto, CourseInput>
{
    public Expression<Func<Course, CourseDto>> ToDto => c => new CourseDto(c.Id, c.Code, c.Title, c.TeacherId);
    public async Task Validate(AppDbContext db, CourseInput input, int? id)
    {
        if (input.TeacherId is int teacherId && !await db.Staff.AnyAsync(s => s.Id == teacherId && s.Role == Role.Faculty))
            throw new ValidationException("The course teacher must be an existing faculty member.");
    }

    public Course Create(CourseInput input) => new() { Code = input.Code, Title = input.Title, TeacherId = input.TeacherId };
    public void Update(Course entity, CourseInput input) => (entity.Code, entity.Title, entity.TeacherId) = (input.Code, input.Title, input.TeacherId);
}

public sealed class RoomMap : ICrudMap<Room, RoomDto, RoomInput>
{
    public Expression<Func<Room, RoomDto>> ToDto => r => new RoomDto(r.Id, r.Name);
    public Room Create(RoomInput input) => new() { Name = input.Name };
    public void Update(Room entity, RoomInput input) => entity.Name = input.Name;
}

public sealed class SessionMap : ICrudMap<ExamSession, SessionDto, SessionInput>
{
    public Expression<Func<ExamSession, SessionDto>> ToDto => s => new SessionDto(s.Id, s.CourseId, s.Date, s.StartTime, s.EndTime);

    public async Task Validate(AppDbContext db, SessionInput input, int? id)
    {
        if (!await db.Courses.AnyAsync(c => c.Id == input.CourseId))
            throw new ValidationException("The course does not exist.");
        // A new exam date must be after today. An existing session may keep its date (e.g. to fix its time).
        var keepsDate = id is int existing && await db.ExamSessions.AnyAsync(s => s.Id == existing && s.Date == input.Date);
        if (!keepsDate && input.Date <= DateOnly.FromDateTime(DateTime.Now))
            throw new ValidationException("The exam date must be after today.");
        // Same rule as restoring a session (SessionService.Restore).
        if (await db.ExamSessions.AnyAsync(s => s.Id != id && s.CourseId == input.CourseId && s.Date == input.Date && s.StartTime == input.StartTime))
            throw new RuleException("An active session for this course already starts at that time.");
        // Moving a session must not put its rooms into another exam at the same time.
        if (id is int sessionId)
        {
            var rooms = db.Slots.Where(s => s.ExamSessionId == sessionId).Select(s => s.RoomId);
            await RoomClash.Check(db, rooms, input.Date, input.StartTime, input.EndTime, sessionId);
        }
    }

    public ExamSession Create(SessionInput input) => Apply(new ExamSession(), input);
    public void Update(ExamSession entity, SessionInput input) => Apply(entity, input);

    private static ExamSession Apply(ExamSession s, SessionInput i)
    {
        (s.CourseId, s.Date, s.StartTime, s.EndTime) = (i.CourseId, i.Date, i.StartTime, i.EndTime);
        return s;
    }
}

public sealed class SlotMap : ICrudMap<Slot, SlotDto, SlotInput>
{
    public Expression<Func<Slot, SlotDto>> ToDto => s => new SlotDto(s.Id, s.ExamSessionId, s.RoomId, s.Required);

    public async Task Validate(AppDbContext db, SlotInput input, int? id)
    {
        var session = await db.ExamSessions.AsNoTracking().SingleOrDefaultAsync(s => s.Id == input.ExamSessionId)
            ?? throw new ValidationException("The exam session does not exist.");
        if (!await db.Rooms.AnyAsync(r => r.Id == input.RoomId))
            throw new ValidationException("The room does not exist.");
        await RoomClash.Check(db, db.Rooms.Where(r => r.Id == input.RoomId).Select(r => r.Id), session.Date, session.StartTime, session.EndTime, session.Id);
    }

    public Slot Create(SlotInput input) => new() { ExamSessionId = input.ExamSessionId, RoomId = input.RoomId, Required = input.Required };
    public void Update(Slot entity, SlotInput input) => (entity.ExamSessionId, entity.RoomId, entity.Required) = (input.ExamSessionId, input.RoomId, input.Required);
}

public sealed class UnavailabilityMap : ICrudMap<Unavailability, UnavailabilityDto, UnavailabilityInput>
{
    public Expression<Func<Unavailability, UnavailabilityDto>> ToDto => u => new UnavailabilityDto(u.Id, u.StaffId, u.Date, u.StartTime, u.EndTime);
    public Unavailability Create(UnavailabilityInput input) => Apply(new Unavailability(), input);
    public void Update(Unavailability entity, UnavailabilityInput input) => Apply(entity, input);

    private static Unavailability Apply(Unavailability u, UnavailabilityInput i)
    {
        (u.StaffId, u.Date, u.StartTime, u.EndTime) = (i.StaffId, i.Date, i.StartTime, i.EndTime);
        return u;
    }
}

// A room can hold only one exam at a time: no other active session on the same day may use it at an overlapping time.
internal static class RoomClash
{
    public static async Task Check(AppDbContext db, IQueryable<int> roomIds, DateOnly date, TimeOnly start, TimeOnly end, int sessionId)
    {
        var clash = await db.Slots.AsNoTracking()
            .Where(s => roomIds.Contains(s.RoomId) && s.ExamSessionId != sessionId && !s.ExamSession.IsDeleted
                && s.ExamSession.Date == date && s.ExamSession.StartTime < end && start < s.ExamSession.EndTime)
            .Select(s => new { Room = s.Room.Name, Course = s.ExamSession.Course.Code, s.ExamSession.StartTime, s.ExamSession.EndTime })
            .FirstOrDefaultAsync();
        if (clash is not null)
            throw new RuleException($"{clash.Room} is already used by {clash.Course} from {Clock(clash.StartTime)} to {Clock(clash.EndTime)} on that day.");
    }

    // 12-hour time, e.g. "3:00 PM", matching what the website shows.
    private static string Clock(TimeOnly t) => t.ToString("h:mm tt", System.Globalization.CultureInfo.InvariantCulture);
}
