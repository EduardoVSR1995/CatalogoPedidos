using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Infrastructure.Data;
using Dapper;

namespace CatalogoPedidos.Application.Customers.Queries;

public interface ICustomersQueries
{
    Task<ApiResponse<PaginatedResponse<CustomerDto>>> GetCustomersPagedAsync(PaginatedRequest request);
}

public class CustomersQueries : ICustomersQueries
{
    private readonly IQueryService _queryService;

    public CustomersQueries(IQueryService queryService)
    {
        _queryService = queryService;
    }

    public async Task<ApiResponse<PaginatedResponse<CustomerDto>>> GetCustomersPagedAsync(PaginatedRequest request)
    {
        var parameters = new DynamicParameters();
        parameters.Add("@Offset", (request.Page - 1) * request.PageSize);
        parameters.Add("@PageSize", request.PageSize);
        parameters.Add("@SearchTerm", $"%{request.SearchTerm}%");

        var orderBy = GetOrderByClause(request.SortBy, request.SortDirection);

        var sql = $@"
            WITH CountResult AS (
                SELECT COUNT(*) AS TotalCount
                FROM ""catalogopedidos"".""customers"" p
                WHERE (@SearchTerm IS NULL OR p.""Name"" ILIKE @SearchTerm OR p.""Email"" ILIKE @SearchTerm)
            )
            SELECT 
                p.""Id"",
                p.""Name"",
                p.""Email"",
                p.""Document"",
                c.TotalCount
            FROM ""catalogopedidos"".""customers"" p
            CROSS JOIN CountResult c
            WHERE (@SearchTerm IS NULL OR p.""Name"" ILIKE @SearchTerm OR p.""Email"" ILIKE @SearchTerm)
            {orderBy}
            OFFSET @Offset
            LIMIT @PageSize";

        var result = await _queryService.QueryAsync<CustomerDtoWithCount>(sql, parameters);
        var items = result.ToList();

        if (!items.Any())
        {
            return ApiResponse<PaginatedResponse<CustomerDto>>.Success(new PaginatedResponse<CustomerDto>
            {
                Items = new List<CustomerDto>(),
                TotalItems = 0,
                TotalPages = 0,
                CurrentPage = request.Page,
                PageSize = request.PageSize
            });
        }

        var totalItems = items.First().TotalCount;
        var totalPages = (int)Math.Ceiling(totalItems / (double)request.PageSize);

        var response = new PaginatedResponse<CustomerDto>
        {
            Items = items.Select(i => new CustomerDto
            {
                Id = i.Id,
                Name = i.Name,
                Email = i.Email,
                CreatedAt = i.CreatedAt,
                Document = i.Document
            }),
            TotalItems = totalItems,
            TotalPages = totalPages,
            CurrentPage = request.Page,
            PageSize = request.PageSize
        };

        return ApiResponse<PaginatedResponse<CustomerDto>>.Success(response);
    }

    private string GetOrderByClause(string? sortBy, string? sortDirection)
    {
        if (string.IsNullOrEmpty(sortBy))
            return @"ORDER BY p.""Name"" ASC";

        var direction = sortDirection?.ToUpper() == "DESC" ? "DESC" : "ASC";
        var column = sortBy.ToLower() switch
        {
            "name" => @"p.""Name""",
            "sku" => @"p.""Email""",
            _ => @"p.""Name"""
        };

        return $"ORDER BY {column} {direction}";
    }

    private record class CustomerDtoWithCount : CustomerDto
    {
        public int TotalCount { get; set; }
    }
}