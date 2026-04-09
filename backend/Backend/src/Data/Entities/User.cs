using System.ComponentModel.DataAnnotations;
using Backend.Data.Enums;

namespace Backend.Data.Entities
{
    public class User
    {
        // General info
        public Guid Id { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Identity info
        [Required]
        [MaxLength(50)]     
        public string Username { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(100)]
        public string Email { get; set; } = string.Empty;
        
        [Required]
        [MaxLength(50)]
        public string FirstName { get; set; } = string.Empty;
        
        [Required]
        [MaxLength(50)]
        public string LastName { get; set; } = string.Empty;

        // Security credentials
        [Required]
        public string PasswordHash { get; set; } = string.Empty;

        [Required]
        public string PasswordSalt { get; set; } = string.Empty;

        // Permissions
        [Required]
        public UserRole Role { get; set; } = UserRole.User;
    }
}