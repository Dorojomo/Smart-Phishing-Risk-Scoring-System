using StackExchange.Redis;

namespace Backend.Endpoints;

public static class HealthEndpoints
{
    public static void MapHealthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("health").WithTags("Health");
        group.MapGet("/redis", async (IConnectionMultiplexer redis) =>
        {
            try
            {
                // Get redis database and ping
                var db = redis.GetDatabase();
                var latency = await db.PingAsync();

                return Results.Ok(new
                {
                    Status = "Healthy",
                    Message = "Redis Connected",
                    RedisLatency = latency.ToString()
                });
            }
            catch (Exception ex)
            {
                return Results.Problem($"Redis connection failed: {ex.Message}", statusCode: 503);
            }
        });
    }
}