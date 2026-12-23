using Badil.Domain.Entity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;


namespace Badil.Infrastructure.Data.Configurations
{
    public class TransactionConfiguration : BaseAuditableEntityConfiguration<Transaction>
    {
        public override void Configure(EntityTypeBuilder<Transaction> builder)
        {
            base.Configure(builder);

            builder.Property(t => t.AgreedPrice)
                .HasColumnType("decimal(18,2)")
                .IsRequired();

            builder.Property(t => t.EscrowState)
                .HasConversion<string>()
                .HasMaxLength(50)
                .IsRequired();

            builder.Property(t => t.Quantity)
                .IsRequired();

            builder.Property(t => t.Message)
                .HasMaxLength(500);

            builder.Property(t => t.Status)
                .HasConversion<string>()
                .HasMaxLength(50)
                .HasDefaultValue(Badil.Domain.Enum.RequestStatus.Pending)
                .IsRequired();

            builder.Property(t => t.IsSampleRequest)
                .HasDefaultValue(false);

            // A listing can receive multiple purchase requests.
            builder.HasOne(t => t.Listing)
               .WithMany(w => w.Transactions)
               .HasForeignKey(t => t.ListingId)
               .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(t => t.Buyer)
               .WithMany(u => u.PurchasedTransactions)
               .HasForeignKey(t => t.BuyerId)
               .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(t => t.Seller)
                .WithMany(u => u.SoldTransactions)
                .HasForeignKey(t => t.SellerId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasIndex(t => t.ListingId);
            builder.HasIndex(t => t.BuyerId);
            builder.HasIndex(t => t.SellerId);
        }
    }
}
