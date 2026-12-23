namespace Badil.Domain.Entity
{
    /// <summary>
    /// Sourcing request describing a material type and quantity needed by a factory.
    /// </summary>
    public class MaterialRequest : BaseAuditableEntity
    {
        public Guid UserId { get; set; }
        public string MaterialType { get; set; } = string.Empty;
        public double TargetQuantity { get; set; }
        public double LocationPreferenceRadiusKm { get; set; }

        public AppUser User { get; set; } = null!;
        public ICollection<ResourceMatch>? ResourceMatches { get; set; } = new List<ResourceMatch>();
    }
}
