using System.ComponentModel.DataAnnotations;
using Backend.Data.Enums;

namespace Backend.Data.Entities
{
    public class ScanResult
    {
        // General info
        public Guid Id { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Scan Outcome details
        [Required]
        public bool IsPhishing { get; set; }
        
        [Required]
        [Range(0, 100)] 
        public int RiskScore { get; set; }

        [Required]
        public ScanEngine Engine { get; set; } = ScanEngine.Unknown;

        [MaxLength(1000)] 
        public string Details { get; set; } = string.Empty;

        // Relation with request
        [Required]
        public Guid ScanRequestId { get; set; }
        
        [Required]
        public ScanRequest ScanRequest { get; set; } = null!;
    }
}