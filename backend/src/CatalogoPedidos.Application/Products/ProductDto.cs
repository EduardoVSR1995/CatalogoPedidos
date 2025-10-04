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

public record SearchProductCommand : IRequest<ApiResponse<PaginatedResponse<ProductDto>>>
{
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 10;
    public string? SearchTerm { get; set; }
    public string? SortBy { get; set; }
    public string? SortDirection { get; set; }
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