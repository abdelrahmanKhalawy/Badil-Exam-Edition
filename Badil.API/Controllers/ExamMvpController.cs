using System.Security.Claims;
using Badil.Domain.Entity;
using Badil.Domain.Enum;
using Badil.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Badil.API.Controllers;

/// <summary>
/// Focused REST API for the Badil Exam Edition marketplace workflow.
/// Reuses the core Identity users, <see cref="WasteListing"/>, and <see cref="Transaction"/> tables.
/// </summary>
[ApiController]
[Route("api/mvp")]
public sealed class ExamMvpController : ControllerBase
{
    private static readonly string[] MaterialCategories =
    {
        "Plastic", "Metal", "Paper", "Wood", "Glass", "Textile", "Chemical", "Other"
    };

    private readonly AppDbContext _db;

    public ExamMvpController(AppDbContext db) => _db = db;

    /// <summary>Reads the authenticated user's GUID from the JWT NameIdentifier claim.</summary>
    private Guid? CurrentUserId
    {
        get
        {
            var value = User.FindFirstValue(ClaimTypes.NameIdentifier);
            return Guid.TryParse(value, out var id) ? id : null;
        }
    }

    // -------------------------------------------------------------------------
    // Categories & Public Marketplace Listings
    // -------------------------------------------------------------------------

    /// <summary>Returns the list of supported industrial material categories.</summary>
    [HttpGet("categories")]
    [AllowAnonymous]
    public ActionResult GetCategories() => Ok(MaterialCategories);

    /// <summary>
    /// Lists all currently available waste listings with optional free-text search and category filter.
    /// </summary>
    [HttpGet("listings")]
    [AllowAnonymous]
    public async Task<IActionResult> GetListings([FromQuery] string? search, [FromQuery] string? category)
    {
        var query = _db.WasteListings
            .AsNoTracking()
            .Include(x => x.User)
            .Where(x => x.Status == ListingStatus.Available && x.Quantity > 0);

        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(x => x.MaterialType.Contains(search) || x.Description.Contains(search));
        }

        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            query = ApplyCategoryFilter(query, category);
        }

        var listings = await query
            .OrderByDescending(x => x.CreatedAt)
            .Select(x => new
            {
                id = x.Id,
                sellerId = x.UserId,
                sellerName = x.User.FirstName + " " + x.User.LastName,
                materialType = x.MaterialType,
                quantity = x.Quantity,
                description = x.Description,
                imageUrls = x.ImageUrls,
                suggestedPrice = x.SuggestedPrice,
                status = x.Status.ToString(),
                createdAt = x.CreatedAt
            })
            .ToListAsync();

        return Ok(listings);
    }

    /// <summary>Returns all listings owned by the currently authenticated factory (including Sold).</summary>
    [HttpGet("listings/mine")]
    [Authorize]
    public async Task<IActionResult> GetMyListings()
    {
        if (CurrentUserId is not Guid userId) return Unauthorized();

        var listings = await _db.WasteListings
            .AsNoTracking()
            .Where(x => x.UserId == userId)
            .OrderByDescending(x => x.CreatedAt)
            .Select(x => new
            {
                id = x.Id,
                sellerId = x.UserId,
                sellerName = x.User.FirstName + " " + x.User.LastName,
                materialType = x.MaterialType,
                quantity = x.Quantity,
                description = x.Description,
                imageUrls = x.ImageUrls,
                suggestedPrice = x.SuggestedPrice,
                status = x.Status.ToString(),
                createdAt = x.CreatedAt
            })
            .ToListAsync();

        return Ok(listings);
    }

    /// <summary>Returns a single waste listing by its identifier.</summary>
    [HttpGet("listings/{id:guid}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetListing(Guid id)
    {
        var item = await _db.WasteListings
            .AsNoTracking()
            .Include(x => x.User)
            .Where(x => x.Id == id)
            .Select(x => new
            {
                id = x.Id,
                sellerId = x.UserId,
                sellerName = x.User.FirstName + " " + x.User.LastName,
                materialType = x.MaterialType,
                quantity = x.Quantity,
                description = x.Description,
                imageUrls = x.ImageUrls,
                suggestedPrice = x.SuggestedPrice,
                status = x.Status.ToString(),
                createdAt = x.CreatedAt
            })
            .FirstOrDefaultAsync();

        return item is null ? NotFound(new { message = "Listing not found." }) : Ok(item);
    }

    // -------------------------------------------------------------------------
    // Seller Listing CRUD
    // -------------------------------------------------------------------------

    /// <summary>Publishes a new available material listing for the authenticated factory.</summary>
    [HttpPost("listings")]
    [Authorize]
    public async Task<IActionResult> CreateListing([FromBody] ListingInput input)
    {
        if (CurrentUserId is not Guid userId) return Unauthorized();
        if (ValidateListingInput(input) is { } validationError) return BadRequest(new { message = validationError });

        var materialType = input.MaterialType.Trim();
        var listing = new WasteListing
        {
            UserId = userId,
            MaterialType = materialType,
            AIStandardizedTag = materialType.ToLowerInvariant().Replace(' ', '-'),
            Quantity = input.Quantity,
            Description = input.Description.Trim(),
            ImageUrls = new List<string>(),
            SuggestedPrice = input.SuggestedPrice,
            Status = ListingStatus.Available,
            IsVisuallyValidated = false
        };

        _db.WasteListings.Add(listing);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetListing), new { id = listing.Id }, new { id = listing.Id });
    }

    /// <summary>Updates an existing unsold listing owned by the authenticated factory.</summary>
    [HttpPut("listings/{id:guid}")]
    [Authorize]
    public async Task<IActionResult> UpdateListing(Guid id, [FromBody] ListingInput input)
    {
        if (CurrentUserId is not Guid userId) return Unauthorized();

        var listing = await _db.WasteListings.FirstOrDefaultAsync(x => x.Id == id);
        if (listing is null) return NotFound(new { message = "Listing not found." });
        if (listing.UserId != userId) return Forbid();
        if (listing.Status == ListingStatus.Sold) return Conflict(new { message = "A sold listing cannot be edited." });
        if (ValidateListingInput(input) is { } validationError) return BadRequest(new { message = validationError });

        var materialType = input.MaterialType.Trim();
        listing.MaterialType = materialType;
        listing.AIStandardizedTag = materialType.ToLowerInvariant().Replace(' ', '-');
        listing.Quantity = input.Quantity;
        listing.Description = input.Description.Trim();
        listing.SuggestedPrice = input.SuggestedPrice;
        listing.Status = ListingStatus.Available;

        await _db.SaveChangesAsync();
        return NoContent();
    }

    /// <summary>Deletes a listing owned by the authenticated factory if it has no associated purchase requests.</summary>
    [HttpDelete("listings/{id:guid}")]
    [Authorize]
    public async Task<IActionResult> DeleteListing(Guid id)
    {
        if (CurrentUserId is not Guid userId) return Unauthorized();

        var listing = await _db.WasteListings.FirstOrDefaultAsync(x => x.Id == id);
        if (listing is null) return NotFound(new { message = "Listing not found." });
        if (listing.UserId != userId) return Forbid();

        var hasRequests = await _db.Transactions.AnyAsync(x => x.ListingId == id);
        if (hasRequests)
            return Conflict(new { message = "This listing has requests and cannot be deleted. You can edit its quantity or mark it unavailable." });

        _db.WasteListings.Remove(listing);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    // -------------------------------------------------------------------------
    // Purchase Requests (Buyer Creation & Seller Accept/Reject)
    // -------------------------------------------------------------------------

    /// <summary>
    /// Returns purchase requests for the authenticated factory filtered by <paramref name="scope"/>
    /// (<c>incoming</c>, <c>outgoing</c>, or <c>all</c>).
    /// </summary>
    [HttpGet("requests")]
    [Authorize]
    public async Task<IActionResult> GetRequests([FromQuery] string scope = "all")
    {
        if (CurrentUserId is not Guid userId) return Unauthorized();

        var query = _db.Transactions
            .AsNoTracking()
            .Include(x => x.Listing)
            .Include(x => x.Buyer)
            .Include(x => x.Seller)
            .AsQueryable();

        if (scope.Equals("incoming", StringComparison.OrdinalIgnoreCase))
            query = query.Where(x => x.SellerId == userId);
        else if (scope.Equals("outgoing", StringComparison.OrdinalIgnoreCase))
            query = query.Where(x => x.BuyerId == userId);
        else
            query = query.Where(x => x.BuyerId == userId || x.SellerId == userId);

        var requests = await query
            .OrderByDescending(x => x.CreatedAt)
            .Select(x => new
            {
                id = x.Id,
                listingId = x.ListingId,
                listingTitle = x.Listing.MaterialType,
                buyerId = x.BuyerId,
                buyerName = x.Buyer.FirstName + " " + x.Buyer.LastName,
                sellerId = x.SellerId,
                sellerName = x.Seller.FirstName + " " + x.Seller.LastName,
                quantity = x.Quantity,
                agreedPrice = x.AgreedPrice,
                message = x.Message,
                isSampleRequest = x.IsSampleRequest,
                status = x.Status.ToString(),
                createdAt = x.CreatedAt
            })
            .ToListAsync();

        return Ok(requests);
    }

    /// <summary>Submits a new pending purchase request for an available listing owned by another factory.</summary>
    [HttpPost("requests")]
    [Authorize]
    public async Task<IActionResult> CreateRequest([FromBody] CreateRequestInput input)
    {
        if (CurrentUserId is not Guid buyerId) return Unauthorized();
        if (input.Quantity <= 0) return BadRequest(new { message = "Requested quantity must be greater than zero." });
        if (input.AgreedPrice < 0) return BadRequest(new { message = "Offer price cannot be negative." });
        if (input.Message?.Length > 500) return BadRequest(new { message = "Message cannot exceed 500 characters." });

        var listing = await _db.WasteListings.FirstOrDefaultAsync(x => x.Id == input.ListingId);
        if (listing is null || listing.Status != ListingStatus.Available)
            return NotFound(new { message = "This listing is no longer available." });
        if (listing.UserId == buyerId)
            return BadRequest(new { message = "You cannot request your own listing." });
        if (input.Quantity > listing.Quantity)
            return BadRequest(new { message = "Requested quantity exceeds the available quantity." });

        var transaction = new Transaction
        {
            ListingId = listing.Id,
            BuyerId = buyerId,
            SellerId = listing.UserId,
            Quantity = input.Quantity,
            AgreedPrice = input.AgreedPrice,
            Message = input.Message?.Trim(),
            IsSampleRequest = input.IsSampleRequest,
            Status = RequestStatus.Pending,
            EscrowState = EscrowStatus.AwaitingDeposit
        };

        _db.Transactions.Add(transaction);
        await _db.SaveChangesAsync();

        return Ok(new { id = transaction.Id, status = transaction.Status.ToString() });
    }

    /// <summary>
    /// Allows the seller to Accept or Reject a pending purchase request.
    /// Accepting deducts the requested quantity from the listing and marks it Sold when depleted.
    /// </summary>
    [HttpPatch("requests/{id:guid}/decision")]
    [Authorize]
    public async Task<IActionResult> DecideRequest(Guid id, [FromBody] RequestDecisionInput input)
    {
        if (CurrentUserId is not Guid userId) return Unauthorized();

        var request = await _db.Transactions
            .Include(x => x.Listing)
            .FirstOrDefaultAsync(x => x.Id == id);

        if (request is null) return NotFound(new { message = "Request not found." });
        if (request.SellerId != userId) return Forbid();
        if (request.Status != RequestStatus.Pending)
            return Conflict(new { message = "Only pending requests can be updated." });

        if (string.Equals(input.Decision, "accepted", StringComparison.OrdinalIgnoreCase))
        {
            if (request.Quantity > request.Listing.Quantity)
                return Conflict(new { message = "Not enough quantity remains for this request." });

            request.Status = RequestStatus.Accepted;
            request.Listing.Quantity -= request.Quantity;

            if (request.Listing.Quantity <= 0)
            {
                request.Listing.Quantity = 0;
                request.Listing.Status = ListingStatus.Sold;
            }
        }
        else if (string.Equals(input.Decision, "rejected", StringComparison.OrdinalIgnoreCase))
        {
            request.Status = RequestStatus.Rejected;
        }
        else
        {
            return BadRequest(new { message = "Decision must be Accepted or Rejected." });
        }

        await _db.SaveChangesAsync();
        return Ok(new
        {
            id = request.Id,
            status = request.Status.ToString(),
            remainingQuantity = request.Listing.Quantity
        });
    }

    // -------------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------------

    private static string? ValidateListingInput(ListingInput input)
    {
        if (string.IsNullOrWhiteSpace(input.MaterialType) || string.IsNullOrWhiteSpace(input.Description))
            return "Material type and description are required.";
        if (input.MaterialType.Trim().Length > 150)
            return "Material type cannot exceed 150 characters.";
        if (input.Description.Trim().Length > 1000)
            return "Description cannot exceed 1000 characters.";
        if (input.Quantity <= 0)
            return "Quantity must be greater than zero.";
        if (input.SuggestedPrice < 0)
            return "Price cannot be negative.";

        return null;
    }

    private static IQueryable<WasteListing> ApplyCategoryFilter(IQueryable<WasteListing> query, string category)
    {
        return category.Trim().ToLowerInvariant() switch
        {
            "plastic" => query.Where(x =>
                x.MaterialType.Contains("plastic") ||
                x.MaterialType.Contains("PET") ||
                x.MaterialType.Contains("polymer") ||
                x.Description.Contains("plastic")),
            "metal" => query.Where(x =>
                x.MaterialType.Contains("metal") ||
                x.MaterialType.Contains("aluminum") ||
                x.MaterialType.Contains("steel") ||
                x.MaterialType.Contains("copper") ||
                x.Description.Contains("metal")),
            "paper" => query.Where(x =>
                x.MaterialType.Contains("paper") ||
                x.MaterialType.Contains("cardboard") ||
                x.MaterialType.Contains("corrugated") ||
                x.Description.Contains("cardboard")),
            "wood" => query.Where(x => x.MaterialType.Contains("wood") || x.Description.Contains("wood")),
            "glass" => query.Where(x => x.MaterialType.Contains("glass") || x.Description.Contains("glass")),
            "textile" => query.Where(x =>
                x.MaterialType.Contains("textile") ||
                x.MaterialType.Contains("fabric") ||
                x.Description.Contains("textile")),
            "chemical" => query.Where(x => x.MaterialType.Contains("chemical") || x.Description.Contains("chemical")),
            _ => query.Where(x => x.MaterialType.Contains(category))
        };
    }
}

/// <summary>Request payload for creating or updating a waste material listing.</summary>
public sealed class ListingInput
{
    public string MaterialType { get; set; } = string.Empty;
    public double Quantity { get; set; }
    public string Description { get; set; } = string.Empty;
    public decimal SuggestedPrice { get; set; }
}

/// <summary>Request payload for submitting a purchase request on a listing.</summary>
public sealed class CreateRequestInput
{
    public Guid ListingId { get; set; }
    public double Quantity { get; set; }
    public decimal AgreedPrice { get; set; }
    public string? Message { get; set; }
    public bool IsSampleRequest { get; set; }
}

/// <summary>Request payload for accepting or rejecting a pending purchase request.</summary>
public sealed class RequestDecisionInput
{
    public string Decision { get; set; } = string.Empty;
}
