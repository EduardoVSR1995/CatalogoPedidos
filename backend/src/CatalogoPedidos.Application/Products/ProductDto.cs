using CatalogoPedidos.Application.Common;
using MediatR;

namespace CatalogoPedidos.Application.Products;

public record CreateProductCommand : IRequest<ApiResponse<ProductDto>>
{
    public string Name { get; init; }
    public string Sku { get; init; }
    public decimal Price { get; init; }
    public int StockQuantity { get; init; }
}

public record SearchProductCommand : PaginatedRequest,  IRequest<ApiResponse<PaginatedResponse<ProductDto>>>
{
}

public record ProductDto
{
    public Guid Id { get; init; }
    public string Name { get; init; }
    public string Sku { get; init; }
    public decimal Price { get; init; }
    public int StockQuantity { get; init; }
    public bool IsActive { get; init; }
    public DateTime CreatedAt { get; init; }
}