using System.Security.Claims;
using Backend.Data;
using Backend.Data.Entities;
using Backend.Data.Enums;
using Backend.src.DTOs;
using Backend.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using System.IdentityModel.Tokens.Jwt;
using System.Diagnostics;
using Microsoft.Extensions.Logging;

namespace Backend.Endpoints;

public static class ScanEndpoints
{
    public static void MapScanEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/scan")
            .WithTags("Scan")
            .RequireAuthorization(); // Require Authentication for all scan endpoints

        // 1. Create Scan Request
        group.MapPost("/", async Task<Results<Ok<ScanResponseDto>, BadRequest<string>, StatusCodeHttpResult>> (
            [FromBody] CreateScanRequestDto requestDto, 
            AppDbContext context,
            ClaimsPrincipal claimsPrincipal,
            IScanService scanService,
            ILoggerFactory loggerFactory) =>
        {
            var logger = loggerFactory.CreateLogger("ScanRequestFlow");
            logger.LogInformation("Process: {ProcessName} started", "ScanRequest");
            var totalStopwatch = Stopwatch.StartNew();

            if (string.IsNullOrWhiteSpace(requestDto.Url))
            {
                logger.LogInformation("Process: {ProcessName} finished in {ElapsedMs:F2} ms", "ScanRequest", totalStopwatch.Elapsed.TotalMilliseconds);
                return TypedResults.BadRequest("URL cannot be empty.");
            }

            // Get User ID from Claims
            var userIdClaim = Measure(logger, "GetUserIdClaim", () =>
                claimsPrincipal.FindFirst(JwtRegisteredClaimNames.NameId)
                ?? claimsPrincipal.FindFirst(ClaimTypes.NameIdentifier)
            );
                
            if (userIdClaim == null || !Guid.TryParse(userIdClaim.Value, out var userId))
            {
                logger.LogInformation("Process: {ProcessName} finished in {ElapsedMs:F2} ms", "ScanRequest", totalStopwatch.Elapsed.TotalMilliseconds);
                return TypedResults.StatusCode(401); // Unauthorized if claim is missing or invalid
            }

            var aiResult = await MeasureAsync(logger, "ScanUrlWithCacheService", async () =>
            {
                return await scanService.ScanUrlAsync(requestDto.Url);
            });

            if (aiResult == null)
            {
                logger.LogInformation("Process: {ProcessName} finished in {ElapsedMs:F2} ms", "ScanRequest", totalStopwatch.Elapsed.TotalMilliseconds);
                return TypedResults.StatusCode(StatusCodes.Status503ServiceUnavailable);
            }

            // Create Scan Request
            var scanRequest = Measure(logger, "CreateScanRequestEntity", () => new ScanRequest
            {
                Id = Guid.NewGuid(),
                Url = requestDto.Url,
                Status = ScanStatus.Success, // Simulating immediate completion
                UserId = userId,
                CreatedAt = DateTime.UtcNow
            });

            var isPhishing = Measure(logger, "MapAiIsPhishing", () => aiResult.IsPhishing);
            var riskScore = Measure(logger, "MapAiRiskScore", () => (int)Math.Round(Math.Clamp(aiResult.Score, 0, 1) * 100));
            var details = Measure(logger, "BuildDetailsText", () => $"AI model score: {aiResult.Score:0.###}");

            var scanResult = Measure(logger, "CreateScanResultEntity", () => new ScanResult
            {
                Id = Guid.NewGuid(),
                ScanRequestId = scanRequest.Id,
                IsPhishing = isPhishing,
                RiskScore = riskScore,
                Engine = ScanEngine.AI_Model_V1,
                Details = details,
                CreatedAt = DateTime.UtcNow
            });

            await MeasureAsync(logger, "PersistScanData", async () =>
            {
                context.ScanRequests.Add(scanRequest);
                context.ScanResults.Add(scanResult);
                await context.SaveChangesAsync();
            });

            // Return Response
            var response = Measure(logger, "BuildScanResponse", () => new ScanResponseDto
            {
                RequestId = scanRequest.Id,
                Url = scanRequest.Url,
                Status = scanRequest.Status,
                IsPhishing = scanResult.IsPhishing,
                RiskScore = scanResult.RiskScore,
                Details = scanResult.Details,
                CreatedAt = scanRequest.CreatedAt
            });

            logger.LogInformation("Process: {ProcessName} finished in {ElapsedMs:F2} ms", "ScanRequest", totalStopwatch.Elapsed.TotalMilliseconds);
            return TypedResults.Ok(response);
        })
        .WithName("CreateScanRequest")
        .WithOpenApi();

        // 2. Get Scan Result
        group.MapGet("/{id}", async Task<Results<Ok<ScanResponseDto>, NotFound<string>, StatusCodeHttpResult>> (
            Guid id, 
            AppDbContext context, 
            ClaimsPrincipal claimsPrincipal) =>
        {
            // Get User ID from Claims
            var userIdClaim = claimsPrincipal.FindFirst(JwtRegisteredClaimNames.NameId) 
                ?? claimsPrincipal.FindFirst(ClaimTypes.NameIdentifier);
                
            if (userIdClaim == null || !Guid.TryParse(userIdClaim.Value, out var userId))
            {
                return TypedResults.StatusCode(401); // Unauthorized if claim is missing or invalid
            }

            // Query by ID AND UserId to ensure ownership
            var scanRequest = await context.ScanRequests
                .AsNoTracking()
                .FirstOrDefaultAsync(r => r.Id == id && r.UserId == userId);

            if (scanRequest == null)
            {
                return TypedResults.NotFound("Scan request not found.");
            }

            var scanResult = await context.ScanResults
                .AsNoTracking()
                .FirstOrDefaultAsync(r => r.ScanRequestId == id);

            var response = new ScanResponseDto
            {
                RequestId = scanRequest.Id,
                Url = scanRequest.Url,
                Status = scanRequest.Status,
                IsPhishing = scanResult?.IsPhishing,
                RiskScore = scanResult?.RiskScore,
                Details = scanResult?.Details,
                CreatedAt = scanRequest.CreatedAt
            };

            return TypedResults.Ok(response);
        })
        .WithName("GetScanResult")
        .WithOpenApi();
        
        // 3. Get All Scans (User Specific)
        group.MapGet("/", async Task<Results<Ok<List<ScanResponseDto>>, StatusCodeHttpResult>> (
            AppDbContext context,
            ClaimsPrincipal claimsPrincipal) =>
        {
            // Get User ID from Claims
            var userIdClaim = claimsPrincipal.FindFirst(JwtRegisteredClaimNames.NameId) 
                ?? claimsPrincipal.FindFirst(ClaimTypes.NameIdentifier);
                
            if (userIdClaim == null || !Guid.TryParse(userIdClaim.Value, out var userId))
            {
                return TypedResults.StatusCode(401); // Unauthorized if claim is missing or invalid
            }

            // Optimized query to avoid N+1 problem & Filter by UserID
            var query = from req in context.ScanRequests
                        where req.UserId == userId
                        join res in context.ScanResults on req.Id equals res.ScanRequestId into results
                        from subRes in results.DefaultIfEmpty()
                        orderby req.CreatedAt descending
                        select new { Request = req, Result = subRes };

            var data = await query.AsNoTracking().ToListAsync();

            var responseList = data.Select(item => new ScanResponseDto
            {
                RequestId = item.Request.Id,
                Url = item.Request.Url,
                Status = item.Request.Status,
                IsPhishing = item.Result?.IsPhishing,
                RiskScore = item.Result?.RiskScore,
                Details = item.Result?.Details,
                CreatedAt = item.Request.CreatedAt
            }).ToList();

            return TypedResults.Ok(responseList);
        })
        .WithName("GetAllScans")
        .WithOpenApi();
    }

    private static T Measure<T>(ILogger logger, string processName, Func<T> action)
    {
        logger.LogInformation("Process: {ProcessName} started", processName);
        var stopwatch = Stopwatch.StartNew();

        try
        {
            var result = action();
            logger.LogInformation("Process: {ProcessName} finished in {ElapsedMs:F2} ms", processName, stopwatch.Elapsed.TotalMilliseconds);
            return result;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Process: {ProcessName} failed after {ElapsedMs:F2} ms", processName, stopwatch.Elapsed.TotalMilliseconds);
            throw;
        }
    }

    private static async Task<T> MeasureAsync<T>(ILogger logger, string processName, Func<Task<T>> action)
    {
        logger.LogInformation("Process: {ProcessName} started", processName);
        var stopwatch = Stopwatch.StartNew();

        try
        {
            var result = await action();
            logger.LogInformation("Process: {ProcessName} finished in {ElapsedMs:F2} ms", processName, stopwatch.Elapsed.TotalMilliseconds);
            return result;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Process: {ProcessName} failed after {ElapsedMs:F2} ms", processName, stopwatch.Elapsed.TotalMilliseconds);
            throw;
        }
    }

    private static async Task MeasureAsync(ILogger logger, string processName, Func<Task> action)
    {
        await MeasureAsync(logger, processName, async () =>
        {
            await action();
            return true;
        });
    }
}
