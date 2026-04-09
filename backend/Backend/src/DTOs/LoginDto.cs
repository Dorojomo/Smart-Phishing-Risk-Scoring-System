using System.ComponentModel.DataAnnotations;

namespace Backend.DTOs;
public class LoginDto
{
    
    public string? Username { get; set; } = string.Empty;
    
    
    [EmailAddress] 
    public string? Email { get; set; } = string.Empty;

    [Required]
    [MinLength(6, ErrorMessage = "Password must be at least 6 characters long.")]
    public string Password { get; set; } = string.Empty;
    
}