using System.Text.Json.Serialization;
using Edas.Api.Data;
using Edas.Api.Dtos;
using Edas.Api.Models;
using Edas.Api.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace Edas.Api.Extensions;

// Service registration, grouped by area so Program.cs reads as a short list. A new feature adds one call here.
public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddEdasDatabase(this IServiceCollection services, IConfiguration config) =>
        services.AddDbContext<AppDbContext>(o =>
            o.UseSqlServer(config.GetConnectionString("Edas"))
                // Intended: hiding a soft-deleted session also hides the slots and duties that need it (ExamSession query filter).
                .ConfigureWarnings(w => w.Ignore(CoreEventId.PossibleIncorrectRequiredNavigationWithQueryFilterInteractionWarning)));

    // Controllers, health check and SignalR; enums travel as names in both REST and SignalR JSON.
    public static IServiceCollection AddEdasWeb(this IServiceCollection services)
    {
        services.AddControllers().AddJsonOptions(o =>
        {
            o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
            // A broken request body gets "The input was not valid." instead of parser details naming internal types (NFR-02).
            o.AllowInputFormatterExceptionMessages = false;
        });
        services.AddHealthChecks().AddCheck<DatabaseHealthCheck>("database");
        services.AddSignalR().AddJsonProtocol(o => o.PayloadSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
        return services;
    }

    // JWT bearer sign-in, the "signed in by default" rule, and the sign-in / password-reset services.
    public static IServiceCollection AddEdasAuth(this IServiceCollection services, IConfiguration config, JwtOptions jwt)
    {
        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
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
        services.AddAuthorization(o => o.FallbackPolicy = new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build());

        services.AddSingleton(jwt);
        services.AddSingleton(AuthOptions.From(config));
        services.AddSingleton<IPasswordHasher<Staff>, PasswordHasher<Staff>>();
        services.AddSingleton<ITokenService, TokenService>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddSingleton(PasswordResetOptions.From(config));
        services.AddScoped<IPasswordResetService, PasswordResetService>();
        return services;
    }

    // Rosters, allocation, exam sessions and leave.
    public static IServiceCollection AddEdasRosters(this IServiceCollection services)
    {
        services.AddScoped<IRosterService, RosterService>();
        services.AddScoped<IAllocationService, AllocationService>();
        services.AddScoped<IRosterQueryService, RosterQueryService>();
        services.AddScoped<ISessionService, SessionService>();
        services.AddScoped<ILeaveService, LeaveService>();
        return services;
    }

    // Duty reminder emails and the background worker that sends them.
    public static IServiceCollection AddEdasReminders(this IServiceCollection services, IConfiguration config)
    {
        services.AddSingleton(TimeProvider.System);
        services.AddSingleton(ReminderOptions.From(config));
        services.AddScoped<IReminderService, ReminderService>();
        services.AddHostedService<ReminderWorker>();
        return services;
    }

    // Generic CRUD for the simple admin resources: one map per resource turns entities into DTOs and back.
    public static IServiceCollection AddEdasCrud(this IServiceCollection services)
    {
        services.AddScoped(typeof(ICrudService<,,>), typeof(CrudService<,,>));
        services.AddSingleton<ICrudMap<Staff, StaffDto, StaffInput>, StaffMap>();
        services.AddSingleton<ICrudMap<Course, CourseDto, CourseInput>, CourseMap>();
        services.AddSingleton<ICrudMap<Room, RoomDto, RoomInput>, RoomMap>();
        services.AddSingleton<ICrudMap<ExamSession, SessionDto, SessionInput>, SessionMap>();
        services.AddSingleton<ICrudMap<Slot, SlotDto, SlotInput>, SlotMap>();
        services.AddSingleton<ICrudMap<Unavailability, UnavailabilityDto, UnavailabilityInput>, UnavailabilityMap>();
        return services;
    }
}
