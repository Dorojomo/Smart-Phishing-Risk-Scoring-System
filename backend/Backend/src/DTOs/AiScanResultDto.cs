using System.Text.Json.Serialization;

namespace Backend.src.DTOs;

public class AiScanResultDto
{
    [JsonPropertyName("isPhishing")]
    public bool IsPhishing { get; set; }

    [JsonPropertyName("riskScore")]
    public double Score { get; set; }

    [JsonPropertyName("target")]
    public string? Target { get; set; }

    [JsonPropertyName("error")]
    public string? Error { get; set; }
}
