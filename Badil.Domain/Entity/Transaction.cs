using Badil.Domain.Enum;

namespace Badil.Domain.Entity
{
    /// <summary>
    /// Represents a buyer's purchase request for a specific waste listing and its approval status.
    /// </summary>
    public class Transaction : BaseAuditableEntity
    {
        public Guid ListingId { get; set; }
        public Guid BuyerId { get; set; }
        public Guid SellerId { get; set; }
        public decimal AgreedPrice { get; set; }
        public double Quantity { get; set; }
        public string? Message { get; set; }
        public RequestStatus Status { get; set; } = RequestStatus.Pending;
        public EscrowStatus EscrowState { get; set; }
        public bool IsSampleRequest { get; set; }

        // Navigation properties
        public AppUser Buyer { get; set; } = null!;
        public AppUser Seller { get; set; } = null!;
        public WasteListing Listing { get; set; } = null!;
        public DisputeTicket DisputeTicket { get; set; } = null!;
    }
}
