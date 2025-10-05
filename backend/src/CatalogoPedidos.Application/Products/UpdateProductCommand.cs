using CatalogoPedidos.Application.Common;
using MediatR;

namespace CatalogoPedidos.Application.Products;

public record UpdateProductCommand : IRequest<ApiResponse<ProductDto>>
{
    public required Guid Id { get; init; }
    public required string Name { get; init; }
    public required string Sku { get; init; }
    public required decimal Price { get; init; }
    public required int StockQuantity { get; init; }
}