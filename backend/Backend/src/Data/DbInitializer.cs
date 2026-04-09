using Backend.Data.Entities;
using Backend.Data.Enums;
using Backend.Data.DataHelpers;

namespace Backend.Data;

public static class DbInitializer
{
    public static void Initialize(AppDbContext context)
    {
        Console.WriteLine("Initializing seed data...");
        
        // Every table should be seeded partially.
        
        // Seed users
        SeedUsers(context);
        
        // Can be implemented later...
        
        context.SaveChanges();
        Console.WriteLine("Seed data check completed.");
    }

    private static void SeedUsers(AppDbContext context)
    {
        if (!context.Users.Any(u => u.Email == "admin@sdp.com"))
        {
            Console.WriteLine("--> Seeding Admin User...");
            PasswordHelper.CreatePasswordHash("admin123", out string adminHash, out string adminSalt);

            var adminUser = new User
            {
                Id = Guid.NewGuid(),
                Username = "admin",
                Email = "admin@sdp.com",
                Role = UserRole.Admin,
                PasswordHash = adminHash,
                PasswordSalt = adminSalt,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow,
                FirstName = "Admin",
                LastName = "User"
            };
            context.Users.Add(adminUser);
        }
        
        if (!context.Users.Any(u => u.Email == "mehmet@sdp.com"))
        {
            Console.WriteLine("--> Seeding User: Mehmet...");
            PasswordHelper.CreatePasswordHash("user123", out string userHash, out string userSalt);

            var normalUser = new User
            {
                Id = Guid.NewGuid(),
                Username = "mehmet",
                Email = "mehmet@sdp.com",
                Role = UserRole.User,
                PasswordHash = userHash,
                PasswordSalt = userSalt,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow,
                FirstName = "Mehmet Ali",
                LastName = "Keskin"
            };
            context.Users.Add(normalUser);
        }
    }
    
    /* Example new method
     
    private static void SeedSettings(AppDbContext context)
    {
        if (!context.Settings.Any(s => s.Key == "SiteName"))
        {
            context.Settings.Add(new Setting { Key = "SiteName", Value = "NetFilter" });
        }
    }
    
    */
}