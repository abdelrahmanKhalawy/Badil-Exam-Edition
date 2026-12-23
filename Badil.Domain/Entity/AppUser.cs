using Badil.Domain.Enum;
using Badil.Domain.Interfaces;
using Microsoft.AspNetCore.Identity;

namespace Badil.Domain.Entity
{
    /// <summary>
    /// Application user representing a factory account (extends ASP.NET Core Identity).
    /// Identity provides Id, Email, UserName, PhoneNumber, and PasswordHash.
    /// </summary>
    public class AppUser : IdentityUser<Guid>, IAuditableEntity
    {
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public UserRole Role { get; set; }
        public bool IsActive { get; set; }

        // Navigation properties
        public Company Company { get; set; } = null!;
        public ICollection<MaterialRequest> MaterialRequests { get; set; } = new List<MaterialRequest>();
        public ICollection<WasteListing> WasteListings { get; set; } = new List<WasteListing>();
        public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
        public ICollection<Message> SentMessages { get; set; } = new List<Message>();
        public ICollection<Message> ReceivedMessages { get; set; } = new List<Message>();
        public ICollection<Transaction> PurchasedTransactions { get; set; } = new List<Transaction>();
        public ICollection<Transaction> SoldTransactions { get; set; } = new List<Transaction>();

        // Audit metadata
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public Guid CreatedBy { get; set; }
        public Guid UpdatedBy { get; set; }

        public void DeactivateAccount() => IsActive = false;

        public void UpdatePassword(string newHash) => PasswordHash = newHash;
    }
}
