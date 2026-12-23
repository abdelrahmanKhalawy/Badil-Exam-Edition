using Badil.Domain.Enum;

namespace Badil.Domain.Entity
{
    /// <summary>
    /// Represents a reusable industrial by-product listed by a factory on the marketplace.
    /// </summary>
    public class WasteListing : BaseAuditableEntity
    {
        public Guid UserId { get; set; }
        public string MaterialType { get; set; } = string.Empty;
        public string AIStandardizedTag { get; set; } = string.Empty;
        public double Quantity { get; set; }
        public string Description { get; set; } = string.Empty;
        public List<string> ImageUrls { get; set; } = new();
        public decimal SuggestedPrice { get; set; }
        public ListingStatus Status { get; set; }
        public bool IsVisuallyValidated { get; set; }

        // Navigation properties
        public AppUser User { get; set; } = null!;
        public ICollection<ResourceMatch> ResourceMatches { get; set; } = new List<ResourceMatch>();
        public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();

        public void MarkAsSold() => Status = ListingStatus.Sold;
    }
}
