using Backend.Data.Enums;

namespace Backend.src.DTOs;

public class ScanResponseDto
{
    public Guid RequestId { get; set; }
    public string Url { get; set; } = string.Empty;
    public ScanStatus Status { get; set; }

    public bool? IsPhishing { get; set; }

    // This is what the Frontend/DB uses (0-100)
    public int? RiskScore { get; set; }

    public string? Details { get; set; }
    public DateTime CreatedAt { get; set; }
}
