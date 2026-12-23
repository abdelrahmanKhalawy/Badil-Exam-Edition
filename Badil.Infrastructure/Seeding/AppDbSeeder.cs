using Badil.Domain.Entity;
using Badil.Domain.Enum;
using Badil.Infrastructure.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Badil.Infrastructure.Seeding;

/// <summary>
/// Idempotent database seeder that creates the two demo factory accounts
/// and two starter industrial material listings on first startup.
/// </summary>
public static class AppDbSeeder
{
    public static async Task SeedAsync(AppDbContext context, UserManager<AppUser> userManager)
    {
        var factoryOne = await EnsureFactoryAsync(userManager, "factory1@example.com", "Ali", "Ahmed");
        var factoryTwo = await EnsureFactoryAsync(userManager, "factory2@example.com", "Sara", "Kamal");

        if (!await context.WasteListings.AnyAsync(x => x.MaterialType == "Recycled PET Flakes"))
        {
            context.WasteListings.Add(new WasteListing
            {
                UserId = factoryTwo.Id,
                MaterialType = "Recycled PET Flakes",
                AIStandardizedTag = "recycled-pet",
                Description = "Washed and shredded PET flakes suitable for recycled plastic manufacturing.",
                Quantity = 750,
                SuggestedPrice = 35,
                Status = ListingStatus.Available,
                IsVisuallyValidated = false,
                ImageUrls = new List<string>()
            });
        }

        if (!await context.WasteListings.AnyAsync(x => x.MaterialType == "Corrugated Cardboard"))
        {
            context.WasteListings.Add(new WasteListing
            {
                UserId = factoryOne.Id,
                MaterialType = "Corrugated Cardboard",
                AIStandardizedTag = "corrugated-cardboard",
                Description = "Clean, dry cardboard waste collected from packaging operations.",
                Quantity = 1200,
                SuggestedPrice = 8,
                Status = ListingStatus.Available,
                IsVisuallyValidated = false,
                ImageUrls = new List<string>()
            });
        }

        await context.SaveChangesAsync();
    }

    /// <summary>Finds an existing demo factory user by email or creates it with the default demo password.</summary>
    private static async Task<AppUser> EnsureFactoryAsync(
        UserManager<AppUser> userManager,
        string email,
        string firstName,
        string lastName)
    {
        var existing = await userManager.FindByEmailAsync(email);
        if (existing is not null) return existing;

        var user = new AppUser
        {
            UserName = email,
            Email = email,
            EmailConfirmed = true,
            FirstName = firstName,
            LastName = lastName,
            Role = UserRole.User,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        var result = await userManager.CreateAsync(user, "Factory@123");
        if (!result.Succeeded)
        {
            var errors = string.Join("; ", result.Errors.Select(x => x.Description));
            throw new InvalidOperationException($"Could not seed demo account {email}: {errors}");
        }

        return user;
    }
}
