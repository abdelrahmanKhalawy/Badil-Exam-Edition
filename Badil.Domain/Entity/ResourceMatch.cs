namespace Badil.Domain.Entity
{
    /// <summary>
    /// Compatibility match pairing a material request with an available waste listing.
    /// </summary>
    public class ResourceMatch : BaseAuditableEntity
    {
        public Guid ListingId { get; set; }
        public Guid RequestId { get; set; }
        public double SemanticCompatibilityScore { get; set; }
        public double DistanceKm { get; set; }

        public MaterialRequest Request { get; set; } = null!;
        public WasteListing Listing { get; set; } = null!;
    }
}
