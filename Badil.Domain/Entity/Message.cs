namespace Badil.Domain.Entity
{
    /// <summary>
    /// Direct message exchanged between two platform users.
    /// </summary>
    public class Message : BaseAuditableEntity
    {
        public Guid SenderId { get; set; }
        public Guid ReceiverId { get; set; }
        public string Content { get; set; } = string.Empty;
        public bool IsRead { get; set; }

        public AppUser Sender { get; set; } = null!;
        public AppUser Receiver { get; set; } = null!;
    }
}
