using System.Text;
using System.Text.Json.Serialization;
using Badil.Application;
using Badil.Domain.Entity;
using Badil.Infrastructure;
using Badil.Infrastructure.Data;
using Badil.Infrastructure.Seeding;
using FluentValidation.AspNetCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

namespace Badil.API
{
    public class Program
    {
        public static async Task Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // -----------------------------------------------------------------
            // 1. Controllers, FluentValidation, and JSON serialization
            // -----------------------------------------------------------------
            builder.Services.AddControllers()
                .AddJsonOptions(options =>
                {
                    options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
                });

            // Automatic request validation using validators registered in Badil.Application.
            builder.Services.AddFluentValidationAutoValidation();

            // -----------------------------------------------------------------
            // 2. Swagger / OpenAPI (with JWT Bearer authentication support)
            // -----------------------------------------------------------------
            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen(options =>
            {
                options.SwaggerDoc("v1", new OpenApiInfo
                {
                    Title = "Badil API",
                    Version = "v1",
                    Description = "Industrial materials exchange marketplace API (Exam Edition)."
                });

                options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
                {
                    Name = "Authorization",
                    Type = SecuritySchemeType.Http,
                    Scheme = "bearer",
                    BearerFormat = "JWT",
                    In = ParameterLocation.Header,
                    Description = "Enter your JWT token (without the 'Bearer ' prefix)."
                });

                options.AddSecurityRequirement(new OpenApiSecurityRequirement
                {
                    {
                        new OpenApiSecurityScheme
                        {
                            Reference = new OpenApiReference
                            {
                                Type = ReferenceType.SecurityScheme,
                                Id = "Bearer"
                            }
                        },
                        Array.Empty<string>()
                    }
                });
            });

            // -----------------------------------------------------------------
            // 3. CORS (supports local Vite dev server + Vercel deployments)
            // -----------------------------------------------------------------
            var configuredOrigins = builder.Configuration
                .GetSection("Cors:AllowedOrigins")
                .Get<string[]>() ?? new[]
                {
                    "http://localhost:3000",
                    "http://localhost:5173",
                    "http://localhost:4200"
                };

            var allowedOriginSet = new HashSet<string>(
                configuredOrigins.Select(origin => origin.Trim().TrimEnd('/')),
                StringComparer.OrdinalIgnoreCase);

            var allowVercelDomains = builder.Configuration.GetValue("Cors:AllowVercelDomains", true);

            builder.Services.AddCors(options =>
            {
                options.AddPolicy("AllowFrontend", policy =>
                    policy.SetIsOriginAllowed(origin =>
                    {
                        var normalized = origin.TrimEnd('/');
                        if (allowedOriginSet.Contains(normalized))
                            return true;

                        if (allowVercelDomains
                            && Uri.TryCreate(normalized, UriKind.Absolute, out var uri)
                            && uri.Scheme == Uri.UriSchemeHttps
                            && uri.Host.EndsWith(".vercel.app", StringComparison.OrdinalIgnoreCase))
                        {
                            return true;
                        }

                        return false;
                    })
                    .AllowAnyHeader()
                    .AllowAnyMethod()
                    .AllowCredentials());
            });

            // -----------------------------------------------------------------
            // 4. Database (SQL Server for Windows LocalDB / MonsterASP, or SQLite)
            // -----------------------------------------------------------------
            // SQLite is detected from a "Data Source=..." connection string without "Server=".
            var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");

            var useSqlite = connectionString.Contains("Data Source", StringComparison.OrdinalIgnoreCase)
                && !connectionString.Contains("Server=", StringComparison.OrdinalIgnoreCase);

            builder.Services.AddDbContext<AppDbContext>(options =>
            {
                if (useSqlite)
                    options.UseSqlite(connectionString);
                else
                    options.UseSqlServer(connectionString);
            });

            // -----------------------------------------------------------------
            // 5. Application & Infrastructure Dependency Injection
            // -----------------------------------------------------------------
            builder.Services.AddInfrastructureServices();
            builder.Services.AddApplicationServices();

            // -----------------------------------------------------------------
            // 6. ASP.NET Core Identity & JWT Bearer Authentication
            // -----------------------------------------------------------------
            builder.Services.AddIdentity<AppUser, IdentityRole<Guid>>(options =>
            {
                options.Password.RequireDigit = true;
                options.Password.RequiredLength = 8;
                options.Password.RequireNonAlphanumeric = false;
                options.User.RequireUniqueEmail = true;
            })
                .AddEntityFrameworkStores<AppDbContext>()
                .AddDefaultTokenProviders();

            var jwtSettings = builder.Configuration.GetSection("Jwt");
            var jwtKey = jwtSettings["Key"]
                ?? throw new InvalidOperationException("JWT signing key ('Jwt:Key') is not configured.");
            var keyBytes = Encoding.ASCII.GetBytes(jwtKey);

            builder.Services.AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
            })
            .AddJwtBearer(options =>
            {
                options.RequireHttpsMetadata = false;
                options.SaveToken = true;
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(keyBytes),
                    ValidateIssuer = true,
                    ValidIssuer = jwtSettings["Issuer"],
                    ValidateAudience = true,
                    ValidAudience = jwtSettings["Audience"],
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.Zero
                };
            });

            builder.Services.AddHealthChecks();

            var app = builder.Build();

            // -----------------------------------------------------------------
            // 7. Startup Database Migration & Demo Seeding
            // -----------------------------------------------------------------
            // Fails fast if the database is unreachable rather than serving broken endpoints.
            using (var scope = app.Services.CreateScope())
            {
                var services = scope.ServiceProvider;
                var context = services.GetRequiredService<AppDbContext>();
                var userManager = services.GetRequiredService<UserManager<AppUser>>();

                if (useSqlite)
                    await context.Database.EnsureCreatedAsync();
                else
                    await context.Database.MigrateAsync();

                await AppDbSeeder.SeedAsync(context, userManager);
            }

            // -----------------------------------------------------------------
            // 8. HTTP Middleware Pipeline
            // -----------------------------------------------------------------
            var swaggerEnabled = app.Configuration.GetValue("Swagger:Enabled", app.Environment.IsDevelopment());
            if (swaggerEnabled)
            {
                app.UseSwagger();
                app.UseSwaggerUI();
            }

            app.UseStaticFiles();
            app.UseCors("AllowFrontend");

            // Avoid HTTPS redirect warnings when running locally with the HTTP-only profile.
            if (!app.Environment.IsDevelopment())
            {
                app.UseHttpsRedirection();
            }

            app.UseAuthentication();
            app.UseAuthorization();

            app.MapControllers();
            app.MapHealthChecks("/health");

            app.Run();
        }
    }
}
