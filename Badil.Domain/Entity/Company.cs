namespace Badil.Domain.Entity
{
    /// <summary>
    /// Factory / company profile associated with an application user.
    /// </summary>
    public class Company : BaseAuditableEntity
    {
        public Guid UserId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Sector { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public GeoLocation Location { get; set; } = null!;
        public bool IsVerified { get; set; }
        public string TaxRegistrationNumber { get; set; } = string.Empty;
        public string CommercialRegisterNumber { get; set; } = string.Empty;

        // Navigation properties
        public AppUser Owner { get; set; } = null!;
        public ICollection<VerificationRequest> VerificationRequests { get; set; } = new List<VerificationRequest>();

        public void UpdateLocation(GeoLocation newLocation) => Location = newLocation;

        public void MarkAsVerified() => IsVerified = true;
    }
}
