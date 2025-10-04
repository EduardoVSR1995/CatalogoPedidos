using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Infrastructure.Data;
using Dapper;

namespace CatalogoPedidos.Application.Products.Queries;

public interface IProductQueries
{
    Task<ApiResponse<PaginatedResponse<ProductDto>>> GetProductsPagedAsync(PaginatedRequest request);
}

public class ProductQueries : IProductQueries
{
    private readonly IQueryService _queryService;

    public ProductQueries(IQueryService queryService)
    {
        _queryService = queryService;
    }

    public async Task<ApiResponse<PaginatedResponse<ProductDto>>> GetProductsPagedAsync(PaginatedRequest request)
    {
        var parameters = new DynamicParameters();
        parameters.Add("@Offset", (request.Page - 1) * request.PageSize);
        parameters.Add("@PageSize", request.PageSize);
        parameters.Add("@SearchTerm", $"%{request.SearchTerm}%");

        var orderBy = GetOrderByClause(request.SortBy, request.SortDirection);

        var sql = $@"
            WITH CountResult AS (
                SELECT COUNT(*) AS TotalCount
                FROM products p
                WHERE (@SearchTerm IS NULL OR p.name ILIKE @SearchTerm OR p.sku ILIKE @SearchTerm)
                    AND p.is_active = true
            )
            SELECT 
                p.id,
                p.name,
                p.sku,
                p.price,
                p.stock_qty as StockQuantity,
                p.is_active as IsActive,
                p.created_at as CreatedAt,
                c.TotalCount
            FROM products p
            CROSS JOIN CountResult c
            WHERE (@SearchTerm IS NULL OR p.name ILIKE @SearchTerm OR p.sku ILIKE @SearchTerm)
                AND p.is_active = true
            {orderBy}
            OFFSET @Offset
            LIMIT @PageSize";

        var result = await _queryService.QueryAsync<ProductDtoWithCount>(sql, parameters);
        var items = result.ToList();

        if (!items.Any())
        {
            return ApiResponse<PaginatedResponse<ProductDto>>.Success(new PaginatedResponse<ProductDto>
            {
                Items = new List<ProductDto>(),
                TotalItems = 0,
                TotalPages = 0,
                CurrentPage = request.Page,
                PageSize = request.PageSize
            });
        }

        var totalItems = items.First().TotalCount;
        var totalPages = (int)Math.Ceiling(totalItems / (double)request.PageSize);

        var response = new PaginatedResponse<ProductDto>
        {
            Items = items.Select(i => new ProductDto
            {
                Id = i.Id,
                Name = i.Name,
                Sku = i.Sku,
                Price = i.Price,
                StockQuantity = i.StockQuantity,
                IsActive = i.IsActive,
                CreatedAt = i.CreatedAt
            }),
            TotalItems = totalItems,
            TotalPages = totalPages,
            CurrentPage = request.Page,
            PageSize = request.PageSize
        };

        return ApiResponse<PaginatedResponse<ProductDto>>.Success(response);
    }

    private string GetOrderByClause(string? sortBy, string? sortDirection)
    {
        if (string.IsNullOrEmpty(sortBy))
            return "ORDER BY p.name ASC";

        var direction = sortDirection?.ToUpper() == "DESC" ? "DESC" : "ASC";
        var column = sortBy.ToLower() switch
        {
            "name" => "p.name",
            "sku" => "p.sku",
            "price" => "p.price",
            "stockquantity" => "p.stock_qty",
            _ => "p.name"
        };

        return $"ORDER BY {column} {direction}";
    }

    private record class ProductDtoWithCount : ProductDto
    {
        public int TotalCount { get; set; }
    }
}