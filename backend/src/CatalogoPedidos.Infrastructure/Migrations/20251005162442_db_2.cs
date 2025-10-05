using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CatalogoPedidos.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class db_2 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            var customerData = new object[30, 5]; // 30 linhas, 5 colunas
            for (int i = 0; i < 30; i++)
            {
                var id = Guid.NewGuid();
                customerData[i, 0] = id;
                customerData[i, 1] = $"Cliente {i + 1}";
                customerData[i, 2] = $"cliente{i + 1}@exemplo.com";
                customerData[i, 3] = $"CPF{i + 1:D11}";
                customerData[i, 4] = DateTime.UtcNow;
            }

            migrationBuilder.InsertData(
                schema: "catalogopedidos",
                table: "customers",
                columns: new[] { "Id", "Name", "Email", "Document", "created_at" },
                values: customerData
            );

            // === Seed de 100 produtos ===
            var productData = new object[100, 7]; // 100 linhas, 7 colunas
            for (int i = 0; i < 100; i++)
            {
                var id = Guid.NewGuid();
                productData[i, 0] = id;
                productData[i, 1] = $"Produto {i + 1}";
                productData[i, 2] = $"SKU{i + 1:D6}";
                productData[i, 3] = (decimal)(10.0 + (i + 1) * 1.5); // ex: 11.50, 13.00, ...
                productData[i, 4] = (i + 1) * 2; // estoque: 2, 4, 6, ..., 200
                productData[i, 5] = true; // is_active
                productData[i, 6] = DateTime.UtcNow;
            }

            migrationBuilder.InsertData(
                schema: "catalogopedidos",
                table: "products",
                columns: new[] { "Id", "Name", "Sku", "Price", "stock_qty", "is_active", "created_at" },
                values: productData
            );
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("TRUNCATE TABLE catalogopedidos.customers RESTART IDENTITY CASCADE;");
            migrationBuilder.Sql("TRUNCATE TABLE catalogopedidos.products RESTART IDENTITY CASCADE;");
        }
    }
}
