using System.ComponentModel.DataAnnotations;
using Backend.Data.Enums;
namespace Backend.Data.Entities

{
    public class ScanRequest
    {
        // General info of request
        public Guid Id { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        // Context of request
        [Required]
        [MaxLength(100)]
        public string Url { get; set; } = string.Empty;
        
        [Required]
        public ScanStatus Status { get; set; } = ScanStatus.Pending;
        
        // Relation with user and request
        [Required]
        public Guid UserId { get; set; }
        
        [Required]
        public User User { get; set; }
    }
}
