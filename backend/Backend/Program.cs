using System.Text;
using Backend.Data;
using Backend.Endpoints;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Backend.Exceptions;
using Backend.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using StackExchange.Redis;

var builder = WebApplication.CreateBuilder(args);

// Getting environment values as variables
var dbHost = MissingEnvironmentVariableException.GetEnvironmentVariableOrThrowException("DB_HOST");
var dbName = MissingEnvironmentVariableException.GetEnvironmentVariableOrThrowException("DB_NAME");
var dbUser = MissingEnvironmentVariableException.GetEnvironmentVariableOrThrowException("DB_USER");
var dbPass = MissingEnvironmentVariableException.GetEnvironmentVariableOrThrowException("DB_PASS");
var dbPort = MissingEnvironmentVariableException.GetEnvironmentVariableOrThrowException("DB_PORT");
var jwtKey = MissingEnvironmentVariableException.GetEnvironmentVariableOrThrowException("JWT_KEY");
var aiServiceBaseUrl = builder.Configuration["AIService:BaseUrl"] ?? builder.Configuration["AI_SERVICE_BASE_URL"];
if (string.IsNullOrWhiteSpace(aiServiceBaseUrl))
{
    throw new MissingEnvironmentVariableException("AI service base URL is not configured. Set AIService:BaseUrl or AI_SERVICE_BASE_URL.");
}

// Prepare database connection builder.
var connectionBuilder = new NpgsqlConnectionStringBuilder
{
    Host = dbHost,
    Database = dbName,
    Username = dbUser,
    Password = dbPass,
    Port = int.Parse(dbPort),
    // TrustServerCertificate = true (SSL certificate error in prod can be turned on)
};

// Service Registration
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "NetFilter Backend", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. \r\n\r\n Enter 'Bearer' [space] and then your token.",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement()
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" },
                Scheme = "oauth2",
                Name = "Bearer",
                In = ParameterLocation.Header,
            },
            new List<string>()
        }
    });
});

// Add DB Context
builder.Services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionBuilder.ConnectionString));

// Token Service
builder.Services.AddScoped<ITokenService, TokenService>();

// Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ValidateIssuer = false,
            ValidateAudience = false,
            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

// CORS Configuration
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend",
        policy => policy
            .WithOrigins(
                "http://localhost:3000",          // Local Frontend
                "http://localhost:5173",          // Vite Default Port
                "https://netfilter.tech",         // Prod Domain
                "https://www.netfilter.tech",     // Prod Domain (www)
                "https://api.netfilter.tech"      // Swagger UI
            )
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials());
});

// Redis
var redisHost = MissingEnvironmentVariableException.GetEnvironmentVariableOrThrowException("REDIS_HOST");
var redisPortValue = builder.Configuration["REDIS_PORT"];
var redisPort = string.IsNullOrWhiteSpace(redisPortValue) ? 6379 : int.Parse(redisPortValue);
var redisConfig = ConfigurationOptions.Parse($"{redisHost}:{redisPort}");
redisConfig.AbortOnConnectFail = false;

builder.Services.AddSingleton<IConnectionMultiplexer>(sp => 
    ConnectionMultiplexer.Connect(redisConfig));

builder.Services.AddScoped<IScanService, ScanService>();

builder.Services.AddHttpClient("AiService", client =>
{
    client.BaseAddress = new Uri(aiServiceBaseUrl.TrimEnd('/'));
    client.Timeout = TimeSpan.FromSeconds(15);
});

var app = builder.Build();

// Swagger Configuration
app.UseSwagger();
app.UseSwaggerUI(); // Will be disabled later for prod
app.UseCors("AllowFrontend");

// Database auto migration and seed
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<AppDbContext>();
        context.Database.Migrate(); // Migration
        
        // If development then seed the database
        if (app.Environment.IsDevelopment())
        {
            DbInitializer.Initialize(context);
        }
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "An error occurred while migrating or seeding the database.");
    }
}

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapAuthEndpoints();
app.MapScanEndpoints();
app.MapHealthEndpoints();

app.Run();
