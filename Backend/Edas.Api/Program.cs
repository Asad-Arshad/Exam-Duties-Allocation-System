using System.Text.Json.Serialization;
using Edas.Api.Data;
using Edas.Api.Dtos;
using Edas.Api.Email;
using Edas.Api.Hubs;
using Edas.Api.Middleware;
using Edas.Api.Models;
using Edas.Api.Security;
using Edas.Api.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

var builder = WebApplication.CreateBuilder(args);
var jwt = builder.Configuration.GetSection("Jwt").Get<JwtOptions>()!;
// Secrets come from user-secrets (development) or environment variables (production), never from appsettings.json.
Secrets.Validate(builder.Configuration, jwt);

builder.Services.AddDbContext<AppDbContext>(o =>
    o.UseSqlServer(builder.Configuration.GetConnectionString("Edas"))
        // Intended: hiding a soft-deleted session also hides the slots and duties that need it (AppDbContext query filter).
        .ConfigureWarnings(w => w.Ignore(CoreEventId.PossibleIncorrectRequiredNavigationWithQueryFilterInteractionWarning)));
builder.Services.AddControllers().AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddHealthChecks().AddCheck<DatabaseHealthCheck>("database");
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
{
    o.TokenValidationParameters = new()
    {
        ValidIssuer = jwt.Issuer,
        ValidAudience = jwt.Audience,
        IssuerSigningKey = jwt.SigningKey,
        ClockSkew = TimeSpan.Zero
    };
    // Browsers cannot set headers on WebSocket requests, so SignalR sends the token in the query string.
    o.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            if (context.HttpContext.Request.Path.StartsWithSegments("/hubs"))
                context.Token = context.Request.Query["access_token"];
            return Task.CompletedTask;
        }
    };
});
// Every endpoint requires a signed-in user unless it opts out with [AllowAnonymous] (only the auth endpoints do).
builder.Services.AddAuthorization(o => o.FallbackPolicy = new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build());
builder.Services.AddEdasRateLimiting(builder.Configuration);
// SignalR has its own JSON settings; enums must be sent as names, as in the REST API.
builder.Services.AddSignalR().AddJsonProtocol(o => o.PayloadSerializerOptions.Converters.Add(new JsonStringEnumConverter()));

builder.Services.AddSingleton(jwt);
builder.Services.AddSingleton<IPasswordHasher<Staff>, PasswordHasher<Staff>>();
builder.Services.AddSingleton<TokenService>();
builder.Services.AddScoped<AuthService>();
builder.Services.AddEdasEmail(builder.Configuration, builder.Environment);
builder.Services.AddSingleton(PasswordResetOptions.From(builder.Configuration));
builder.Services.AddScoped<PasswordResetService>();
builder.Services.AddScoped<RosterService>();
builder.Services.AddScoped<AllocationService>();
builder.Services.AddScoped<RosterQueryService>();
builder.Services.AddScoped<LeaveService>();
builder.Services.AddScoped<SessionService>();
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton(ReminderOptions.From(builder.Configuration));
builder.Services.AddScoped<ReminderService>();
builder.Services.AddHostedService<ReminderWorker>();
builder.Services.AddScoped(typeof(CrudService<,,>));
builder.Services.AddSingleton<ICrudMap<Staff, StaffDto, StaffInput>, StaffMap>();
builder.Services.AddSingleton<ICrudMap<Course, CourseDto, CourseInput>, CourseMap>();
builder.Services.AddSingleton<ICrudMap<Room, RoomDto, RoomInput>, RoomMap>();
builder.Services.AddSingleton<ICrudMap<ExamSession, SessionDto, SessionInput>, SessionMap>();
builder.Services.AddSingleton<ICrudMap<Slot, SlotDto, SlotInput>, SlotMap>();
builder.Services.AddSingleton<ICrudMap<Unavailability, UnavailabilityDto, UnavailabilityInput>, UnavailabilityMap>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.Migrate();
    Seeder.Run(db, scope.ServiceProvider.GetRequiredService<IPasswordHasher<Staff>>(), app.Configuration["SEED_LARGE"] == "1");
}

app.UseMiddleware<ErrorMiddleware>();
app.UseMiddleware<SecurityHeadersMiddleware>();
if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
    app.UseHttpsRedirection();
}
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();
app.MapControllers();
app.MapHealthChecks("/health").AllowAnonymous();
app.MapHub<NotificationHub>("/hubs/notifications");
app.Run();
