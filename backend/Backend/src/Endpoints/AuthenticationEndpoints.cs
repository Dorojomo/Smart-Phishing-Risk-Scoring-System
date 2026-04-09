using System.Security.Cryptography;
using System.Text;
using Backend.Data;
using Backend.Data.DataHelpers;
using Backend.Data.Entities;
using Backend.Data.Enums;
using Backend.DTOs;
using Backend.Services;
using Microsoft.EntityFrameworkCore;

namespace Backend.Endpoints;

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("api/auth"); //Group all authentication endpoints

        // Register Endpoint
        group.MapPost("/register", async (RegisterDto registerDto, AppDbContext context, ITokenService tokenService) =>
        {
            // Validations
            if (await context.Users.AnyAsync(u => u.Username.ToLower() == registerDto.Username.ToLower()))
            {
                return Results.BadRequest("Username is already taken");
            }

            if (await context.Users.AnyAsync(u => u.Email.ToLower() == registerDto.Email.ToLower()))
            {
                return Results.BadRequest("Email is already taken");
            }

            PasswordHelper.CreatePasswordHash(registerDto.Password, out string passwordHash, out string passwordSalt);
            
            var user = new User
            {
                Id = Guid.NewGuid(),
                Username = registerDto.Username,
                FirstName = registerDto.FirstName,
                LastName = registerDto.LastName,
                Email = registerDto.Email,
                Role = UserRole.User,
                PasswordHash = passwordHash,
                PasswordSalt = passwordSalt,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            context.Users.Add(user);
            await context.SaveChangesAsync();

            // Generate token and return
            var response = new AuthenticationResponseDto()
            {
                Username = user.Username,
                Email = user.Email,
                Token = tokenService.GenerateToken(user),
                Role = user.Role.ToString()
            };

            return Results.Ok(response);
        });

        // Login Endpoint
        group.MapPost("/login", async (LoginDto loginDto, AppDbContext context, ITokenService tokenService) =>
        {
            // Get username or email
            var userCred = loginDto.Email ?? loginDto.Username ?? throw new Exception("Email or Username is required");
            var user = new User();
            
            // Find User
            if (userCred.Contains('@')) // by email
            {
                 user = await context.Users
                    .SingleOrDefaultAsync(u => u.Email.ToLower() == userCred.ToLower());
                 if (user == null)
                 {
                     return Results.Unauthorized(); // If no user exist return unauthorized anyway
                 }
            }
            else // by username
            {
                 user = await context.Users
                    .SingleOrDefaultAsync(u => u.Username.ToLower() == userCred.ToLower());
                 if (user == null)
                 {
                     return Results.Unauthorized(); // If no user exist return unauthorized anyway
                 }
            }
            
            // Password Check
            using var hmac = new HMACSHA512(Convert.FromBase64String(user.PasswordSalt));
            var computedHash = hmac.ComputeHash(Encoding.UTF8.GetBytes(loginDto.Password));
            var computedHashString = Convert.ToBase64String(computedHash);

            if (computedHashString != user.PasswordHash)
            {
                return Results.Unauthorized();
            }

            // Success
            var response = new AuthenticationResponseDto()
            {
                Username = user.Username,
                Email = user.Email,
                Token = tokenService.GenerateToken(user),
                Role = user.Role.ToString()
            };

            return Results.Ok(response);
        });
    }
}