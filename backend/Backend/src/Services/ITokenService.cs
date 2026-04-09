using Backend.Data.Entities;

namespace Backend.Services;

public interface ITokenService
{
    string GenerateToken(User user); 
}