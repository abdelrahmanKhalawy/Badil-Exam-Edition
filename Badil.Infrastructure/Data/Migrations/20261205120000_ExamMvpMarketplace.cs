using Badil.Infrastructure.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace Badil.Infrastructure.Data.Migrations
{
    [DbContext(typeof(AppDbContext))]
    [Migration("20261205120000_ExamMvpMarketplace")]
    public partial class ExamMvpMarketplace : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Transactions_ListingId",
                table: "Transactions");

            migrationBuilder.AddColumn<string>(
                name: "Message",
                table: "Transactions",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "Quantity",
                table: "Transactions",
                type: "float",
                nullable: false,
                defaultValue: 0.0);

            migrationBuilder.AddColumn<string>(
                name: "Status",
                table: "Transactions",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                defaultValue: "Pending");

            migrationBuilder.CreateIndex(
                name: "IX_Transactions_ListingId",
                table: "Transactions",
                column: "ListingId");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Transactions_ListingId",
                table: "Transactions");

            migrationBuilder.DropColumn(name: "Message", table: "Transactions");
            migrationBuilder.DropColumn(name: "Quantity", table: "Transactions");
            migrationBuilder.DropColumn(name: "Status", table: "Transactions");

            migrationBuilder.CreateIndex(
                name: "IX_Transactions_ListingId",
                table: "Transactions",
                column: "ListingId",
                unique: true);
        }
    }
}
