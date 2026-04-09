using Backend.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace Backend.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) {}
    
    // Database tables
    public DbSet<User> Users { get; set; }
    public DbSet<ScanRequest> ScanRequests { get; set; }
    public DbSet<ScanResult> ScanResults { get; set; }
    
    // Table Rules
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
    base.OnModelCreating(modelBuilder);
    
    // User Config
    modelBuilder.Entity<User>(entity =>
    {
        // Enum
        entity.Property(e => e.Role)
            .HasConversion<string>();

        // Unique Email
        entity.HasIndex(e => e.Email)
            .IsUnique();

        // Unique Username
        entity.HasIndex(e => e.Username)
            .IsUnique();
    });
    
    // Scan Request Config
    modelBuilder.Entity<ScanRequest>(entity =>
    {
        // Enum
        entity.Property(e => e.Status)
            .HasConversion<string>();
        
        // Cascade delete on user deletion
        entity.HasOne(r => r.User)
            .WithMany()
            .HasForeignKey(r => r.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    });
    
    // Scan Result Config
    modelBuilder.Entity<ScanResult>(entity =>
    {
        // Enum  
        entity.Property(e => e.Engine)
            .HasConversion<string>();
        
        // Cascade delete on request deletion
        entity.HasOne(r => r.ScanRequest)
            .WithMany()
            .HasForeignKey(r => r.ScanRequestId)
            .OnDelete(DeleteBehavior.Cascade);
    });
    }
}