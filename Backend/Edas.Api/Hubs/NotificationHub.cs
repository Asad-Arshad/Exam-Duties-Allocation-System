using System.Globalization;
using Edas.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace Edas.Api.Hubs;

public sealed record DutiesRevised(int VersionNo, int SlotId, string Message);

public sealed record DutyReminderNotice(string Course, string Room, int MinutesLeft, DateTime Start);

[Authorize]
public sealed class NotificationHub : Hub
{
    public const string AdminsGroup = "admins";
    public const string DutyReminder = "DutyReminder";

    public static string Group(int staffId) => $"staff-{staffId}";

    public override async Task OnConnectedAsync()
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, Group(int.Parse(Context.UserIdentifier!, CultureInfo.InvariantCulture)));
        if (Context.User!.IsInRole(nameof(Role.Admin))) await Groups.AddToGroupAsync(Context.ConnectionId, AdminsGroup);
        await base.OnConnectedAsync();
    }
}
