using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Backend.Data.Entities;
using Backend.Exceptions;
using Microsoft.IdentityModel.Tokens;

namespace Backend.Services;

public class TokenService : ITokenService
{
    private readonly IConfiguration _config;
    private readonly SymmetricSecurityKey _key; // Key Secret

    public TokenService(IConfiguration config)
    {
        // Get JWT Secret from .env
        _config = config;
        var secretKey = _config["JWT_KEY"] ?? throw new MissingEnvironmentVariableException("JWT_KEY");
        _key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
    }

    public string GenerateToken(User user)
    {
        // Token claims
        var claims = new List<Claim>
        {
            new Claim(JwtRegisteredClaimNames.NameId, user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.UniqueName, user.Username),
            new Claim(ClaimTypes.Role, user.Role.ToString()) 
        };

        // Sign the token
        var credentials = new SigningCredentials(_key, SecurityAlgorithms.HmacSha512Signature);

        // Token description
        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Expires = DateTime.UtcNow.AddDays(7), // Token lsat 7 days. (will be changed it is 7 days for just development)
            SigningCredentials = credentials,
            Issuer = "SDP_Backend",
            Audience = "SDP_Clients"
        };

        var tokenHandler = new JwtSecurityTokenHandler();
        var token = tokenHandler.CreateToken(tokenDescriptor);

        return tokenHandler.WriteToken(token);
    }
}