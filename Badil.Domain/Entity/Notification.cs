using Badil.Domain.Enum;

namespace Badil.Domain.Entity
{
    /// <summary>
    /// User notification record for marketplace events.
    /// </summary>
    public class Notification : BaseAuditableEntity
    {
        public Guid UserId { get; set; }
        public string Content { get; set; } = string.Empty;
        public NotificationType Type { get; set; }
        public bool IsRead { get; set; }

        public AppUser User { get; set; } = null!;
    }
}
