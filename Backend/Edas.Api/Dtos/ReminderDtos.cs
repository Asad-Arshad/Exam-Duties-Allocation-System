using System.ComponentModel.DataAnnotations;
using Edas.Api.Models;

namespace Edas.Api.Dtos;

public sealed record ReminderQuery(ReminderStatus? Status, DateOnly? Date, int? StaffId, [Range(1, 100000)] int Page = 1, [Range(1, 100)] int PageSize = 25);

public sealed record ReminderRowDto(int Id, int StaffId, string StaffName, string CourseCode, string CourseTitle, string Room, DateOnly Date,
    TimeOnly StartTime, int OffsetMinutes, ReminderStatus Status, int AttemptCount, DateTime? SentAt, string? LastError);

public sealed record ReminderPage(List<ReminderRowDto> Items, int Total, int Page, int PageSize);

public sealed record ReminderSummary(int SentToday, int FailedToday, int SkippedToday, int DueNext24Hours);

public sealed record SimulateRequest([Required] DateTime? NowLocal);

public sealed record ReminderRunResult(int Planned, int Sent, int Skipped, int Failed);
