using Microsoft.EntityFrameworkCore.Migrations;

namespace CatalogoPedidos.Infrastructure.Migrations.ApplicationDbMigration
{
    /// <inheritdoc />
    public partial class db_0 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "products",
                schema: "catalogopedidos",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                              .Annotation("Npgsql:ValueGenerationStrategy",
                                          Npgsql.EntityFrameworkCore.PostgreSQL.Metadata.NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Sku = table.Column<string>(type: "text", nullable: false),
                    Price = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    StockQuantity = table.Column<int>(name: "stock_qty", type: "integer", nullable: false),
                    IsActive = table.Column<bool>(name: "is_active", type: "boolean", nullable: false),
                    CreatedAt = table.Column<DateTime>(name: "created_at", type: "timestamp without time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_products", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_products_Sku",
                schema: "catalogopedidos",
                table: "products",
                column: "Sku",
                unique: true);

            migrationBuilder.CreateTable(
                name: "customers",
                schema: "catalogopedidos",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                              .Annotation("Npgsql:ValueGenerationStrategy",
                                          Npgsql.EntityFrameworkCore.PostgreSQL.Metadata.NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "text", nullable: false),
                    Email = table.Column<string>(type: "text", nullable: false),
                    Document = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(name: "created_at", type: "timestamp without time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_customers", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_customers_Email",
                schema: "catalogopedidos",
                table: "customers",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_customers_Document",
                schema: "catalogopedidos",
                table: "customers",
                column: "Document",
                unique: true);

            migrationBuilder.CreateTable(
                name: "orders",
                schema: "catalogopedidos",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                              .Annotation("Npgsql:ValueGenerationStrategy",
                                          Npgsql.EntityFrameworkCore.PostgreSQL.Metadata.NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    CustomerId = table.Column<int>(type: "integer", nullable: false),
                    TotalAmount = table.Column<decimal>(name: "total_amount", type: "decimal(18,2)", nullable: false),
                    Status = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(name: "created_at", type: "timestamp without time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_orders", x => x.Id);
                    table.ForeignKey(
                        name: "FK_orders_customers_CustomerId",
                        column: x => x.CustomerId,
                        principalSchema: "catalogopedidos",
                        principalTable: "customers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_orders_CustomerId",
                schema: "catalogopedidos",
                table: "orders",
                column: "CustomerId");

            migrationBuilder.CreateTable(
                name: "order_items",
                schema: "catalogopedidos",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                              .Annotation("Npgsql:ValueGenerationStrategy",
                                          Npgsql.EntityFrameworkCore.PostgreSQL.Metadata.NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    OrderId = table.Column<int>(type: "integer", nullable: false),
                    ProductId = table.Column<int>(type: "integer", nullable: false),
                    UnitPrice = table.Column<decimal>(name: "unit_price", type: "decimal(18,2)", nullable: false),
                    LineTotal = table.Column<decimal>(name: "line_total", type: "decimal(18,2)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_order_items", x => x.Id);
                    table.ForeignKey(
                        name: "FK_order_items_orders_OrderId",
                        column: x => x.OrderId,
                        principalSchema: "catalogopedidos",
                        principalTable: "orders",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_order_items_products_ProductId",
                        column: x => x.ProductId,
                        principalSchema: "catalogopedidos",
                        principalTable: "products",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_order_items_OrderId",
                schema: "catalogopedidos",
                table: "order_items",
                column: "OrderId");

            migrationBuilder.CreateIndex(
                name: "IX_order_items_ProductId",
                schema: "catalogopedidos",
                table: "order_items",
                column: "ProductId");

            migrationBuilder.CreateTable(
                name: "idempotency_keys",
                schema: "catalogopedidos",
                columns: table => new
                {
                    Key = table.Column<string>(type: "text", nullable: false),
                    Operation = table.Column<string>(type: "text", nullable: false),
                    CreatedAt = table.Column<DateTime>(name: "created_at", type: "timestamp without time zone", nullable: false),
                    CompletedAt = table.Column<DateTime>(name: "completed_at", type: "timestamp without time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_idempotency_keys", x => x.Key);
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "idempotency_keys", schema: "catalogopedidos");
            migrationBuilder.DropTable(name: "order_items", schema: "catalogopedidos");
            migrationBuilder.DropTable(name: "orders", schema: "catalogopedidos");
            migrationBuilder.DropTable(name: "products", schema: "catalogopedidos");
            migrationBuilder.DropTable(name: "customers", schema: "catalogopedidos");
        }
    }
}
