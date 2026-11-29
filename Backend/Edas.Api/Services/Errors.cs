namespace Edas.Api.Services;

public sealed class NotFoundException(string message) : Exception(message);

public sealed class TooManyRequestsException(string message) : Exception(message);

public sealed class RuleException(string reason) : Exception(reason);

public sealed class LockedOutException(TimeSpan remaining)
    : Exception($"Too many failed sign-in attempts. Try again in {Math.Max(1, (int)Math.Ceiling(remaining.TotalMinutes))} minute(s).");
