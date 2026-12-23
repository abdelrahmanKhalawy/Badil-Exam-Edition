using Badil.Domain.Enum;

namespace Badil.Domain.Entity
{
    /// <summary>
    /// Document submission requesting company verification by an administrator.
    /// </summary>
    public class VerificationRequest : BaseAuditableEntity
    {
        public Guid CompanyId { get; set; }
        public List<string> DocumentUrls { get; set; } = new();
        public VerificationStatus Status { get; set; }
        public Guid? ReviewedByAdminId { get; set; }

        public Company Company { get; set; } = null!;
    }
}
