using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CatalogoPedidos.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class db_1 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "catalogopedidos");

            migrationBuilder.AddColumn<string>(
                name: "Idempotency_key",
                schema: "catalogopedidos",
                table: "orders",
                type: "text",
                nullable: false);
            
            migrationBuilder.AddColumn<Guid>(
                name: "OrderId",
                schema: "catalogopedidos",
                table: "idempotency_keys",
                type: "uuid",
                nullable: false);

            migrationBuilder.CreateIndex(
                name: "IX_orders_idempotency_key",
                schema: "catalogopedidos",
                table: "orders",
                column: "Idempotency_key",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "catalogopedidos");

            migrationBuilder.DropIndex(
                name: "IX_orders_idempotency_key",
                schema: "catalogopedidos",
                table: "orders");

            migrationBuilder.DropColumn(
                name: "Idempotency_key",
                schema: "catalogopedidos",
                table: "orders");

            migrationBuilder.DropColumn(
                name: "OrderId",
                schema: "catalogopedidos",
                table: "idempotency_keys");
        }
    }
}
