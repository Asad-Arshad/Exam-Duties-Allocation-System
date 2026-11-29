using System.Net;
using Edas.Api.Models;

namespace Edas.Api.Email;

public static class EmailTemplates
{
    private const string Signature = "EDAS - Exam Duties Allocation System";

    public static EmailMessage PasswordReset(Staff staff, string link, int minutes) => Build(staff, "Reset your EDAS password",
        "We received a request to reset the password for your EDAS account. Use the link below to choose a new password.",
        $"The link expires in {minutes} minutes and can be used only once. If you did not request this, ignore this email; your password will not change.",
        link);

    public static EmailMessage PasswordChanged(Staff staff) => Build(staff, "Your EDAS password was changed",
        "The password for your EDAS account was just changed, and you have been signed out on every device.",
        "If you did not make this change, contact your EDAS administrator immediately.",
        null);

    private static EmailMessage Build(Staff to, string subject, string intro, string note, string? link)
    {
        var text = string.Join("\n\n", new[] { $"Hello {to.Name},", intro, link, note, Signature }.OfType<string>());
        var button = link is null ? "" :
            $"<p><a href=\"{E(link)}\" style=\"display:inline-block;padding:12px 22px;background:#4f46e5;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600\">Reset password</a></p>" +
            $"<p style=\"font-size:13px;color:#6b7280\">If the button does not work, paste this link into your browser:<br>{E(link)}</p>";
        var html = $"<div style=\"font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1f2937;max-width:520px\">" +
            $"<p>Hello {E(to.Name)},</p><p>{E(intro)}</p>{button}<p>{E(note)}</p><p style=\"color:#6b7280\">{Signature}</p></div>";
        return new EmailMessage(to.Email, to.Name, subject, text, html);
    }

    private static string E(string value) => WebUtility.HtmlEncode(value);
}
