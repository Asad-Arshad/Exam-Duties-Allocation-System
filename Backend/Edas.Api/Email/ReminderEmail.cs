using System.Globalization;
using System.Net;
using Edas.Api.Services;

namespace Edas.Api.Email;

public static class ReminderEmail
{
    private const string Footer = "This is an automated message from EDAS. If this duty looks wrong, contact the exam coordinator.";
    private static readonly CultureInfo Culture = CultureInfo.InvariantCulture;

    public static EmailMessage Compose(ReminderDuty duty, int minutesLeft, bool final, string myDutiesUrl)
    {
        var hours = (duty.End - duty.Start).TotalHours;
        var details = new (string Label, string Value)[]
        {
            ("Paper", $"{duty.CourseCode} {duty.CourseTitle}"),
            ("Date", duty.Date.ToString("ddd d MMM yyyy", Culture)),
            ("Time", $"{Clock(duty.Start)} - {Clock(duty.End)}"),
            ("Room", duty.Room),
            ("Duty length", $"{hours.ToString("0.##", Culture)} {(hours == 1 ? "hour" : "hours")}"),
            ("Also on duty in this room", duty.AlsoOnDuty.Count > 0 ? string.Join(", ", duty.AlsoOnDuty) : "none"),
        };
        var notes = new List<string> { "You have an invigilation duty soon.", $"Starts in about {minutesLeft} minutes." };
        if (final) notes.Add("This is your final reminder.");

        var text = string.Join("\n", new[] { $"Hello {duty.StaffName},", "" }
            .Concat(notes).Append("").Concat(details.Select(d => $"{d.Label}: {d.Value}")).Concat(["", Footer, $"My Duties: {myDutiesUrl}"]));
        var rows = string.Concat(details.Select(d =>
            $"<tr><th style=\"text-align:left;padding:6px 12px 6px 0;color:#6b7280;font-weight:600\">{E(d.Label)}</th><td style=\"padding:6px 0\">{E(d.Value)}</td></tr>"));
        var html = "<div style=\"font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1f2937;max-width:560px\">" +
            $"<p>Hello {E(duty.StaffName)},</p>{string.Concat(notes.Select(n => $"<p>{E(n)}</p>"))}" +
            $"<table style=\"border-collapse:collapse;margin:12px 0\">{rows}</table>" +
            $"<p style=\"font-size:13px;color:#6b7280\">{E(Footer)}<br><a href=\"{E(myDutiesUrl)}\">Open My Duties</a></p></div>";
        var subject = $"Duty reminder: {duty.CourseCode} {duty.CourseTitle} - {duty.Room}, {Clock(duty.Start)}";
        return new EmailMessage(duty.StaffEmail, OneLine(duty.StaffName), OneLine(subject), text, html);
    }

    private static string Clock(TimeOnly time) => time.ToString("h:mm tt", Culture);

    private static string OneLine(string value) => value.ReplaceLineEndings(" ");

    private static string E(string value) => WebUtility.HtmlEncode(value);
}
