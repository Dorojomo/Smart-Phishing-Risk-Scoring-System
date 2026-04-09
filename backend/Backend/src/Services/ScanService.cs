using StackExchange.Redis;
using System.Text.Json;
using System.Net.Http.Json;
using Backend.src.DTOs;

namespace Backend.Services;

public class ScanService : IScanService
{
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly IDatabase _cache;

    public ScanService(IHttpClientFactory httpClientFactory, IConnectionMultiplexer redis)
    {
        _httpClientFactory = httpClientFactory;
        // Connects to the Redis container using the 'redis' host
        _cache = redis.GetDatabase();
        _cache.Execute("BF.RESERVE", "phishing_bloom_filter", 0.001, 1000000);
    }

    public async Task<AiScanResultDto?> ScanUrlAsync(string url)
    {
        // BLOOM FILTER CHECK
        var mightBePhishing = (bool)await _cache.ExecuteAsync("BF.EXISTS", "phishing_bloom_filter", url);

        if (!mightBePhishing)
        {
            // If Bloom says NO, it's safe. No Cache needed.
            Console.WriteLine($"Returning from Bloom Filter: {url}");
            return new AiScanResultDto {
                IsPhishing = false,
                Score = 0
            };
        }

        // Check Redis Cache
        var cachedData = await _cache.StringGetAsync(url);
        if (!cachedData.IsNullOrEmpty)
        {
            Console.WriteLine($"Cache Hit for: {url}");
            return JsonSerializer.Deserialize<AiScanResultDto>(cachedData!);
        }

        // If cache Miss: Call FastAPI AI Service
        Console.WriteLine($"Cache Miss for: {url}. Performing new scan...");
        var client = _httpClientFactory.CreateClient("AiService");

        // Ensure this URL matches internal Docker service name and port
        var response = await client.PostAsJsonAsync("/api/scan", new { url });

        if (!response.IsSuccessStatusCode)  return null;

        var scanResult = await response.Content.ReadFromJsonAsync<AiScanResultDto>();

        // Store in Redis with 1-hour TTL (3600 seconds)
        if (scanResult != null)
        {
            await _cache.StringSetAsync(url, JsonSerializer.Serialize(scanResult), TimeSpan.FromHours(1));
            if (scanResult.IsPhishing == true)
            {
                await _cache.ExecuteAsync("BF.ADD", "phishing_bloom_filter", url);
            }
        }

        return scanResult;
    }
}
