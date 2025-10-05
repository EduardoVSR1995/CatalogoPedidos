using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Application.Customers;
using CatalogoPedidos.Domain.Entities;
using CatalogoPedidos.Infrastructure.Data;
using Dapper;

namespace CatalogoPedidos.Application.Orders.Queries;

public interface IOrdersQueries
{
    Task<ApiResponse<PaginatedResponse<OrderDto>>> GetOrdersPagedAsync(PaginatedRequest request);
}

public class OrdersQueries : IOrdersQueries
{
    private readonly IQueryService _queryService;

    public OrdersQueries(IQueryService queryService)
    {
        _queryService = queryService;
    }

    public async Task<ApiResponse<PaginatedResponse<OrderDto>>> GetOrdersPagedAsync(PaginatedRequest request)
    {
        var parameters = new DynamicParameters();
        parameters.Add("@Offset", (request.Page - 1) * request.PageSize);
        parameters.Add("@PageSize", request.PageSize);
        parameters.Add("@SearchTerm", $"%{request.SearchTerm}%");

        var orderBy = GetOrderByClause(request.SortBy, request.SortDirection);

        var sql = $@"
            WITH CountResult AS (
                    SELECT COUNT(*) AS TotalCount
                    FROM ""catalogopedidos"".""orders"" o
                    INNER JOIN ""catalogopedidos"".""customers"" c ON c.""Id"" = o.""CustomerId""
                    WHERE
                        (@SearchTerm IS NULL OR
                         c.""Name"" ILIKE @SearchTerm OR
                         CAST(o.""Id"" AS TEXT) ILIKE @SearchTerm)
                )
                SELECT
                    o.*,
                    o.total_amount TotalAmount,
                    o.created_at CreatedAt,
                    CountResult.TotalCount,
                    null AS ""orderorder_items"",
                    oi.*,
                    null AS ""idempotency_keys"",
                    ik.*,
                    null AS ""customers"",
                    c.*,
                    null AS ""products"",
                    pr.*
                FROM ""catalogopedidos"".""orders"" o
                INNER JOIN ""catalogopedidos"".""order_items"" oi ON o.""Id"" = oi.""OrderId""
                INNER JOIN ""catalogopedidos"".""products"" pr ON pr.""Id"" = oi.""ProductId""
                INNER JOIN ""catalogopedidos"".""idempotency_keys"" ik ON ik.""Key"" = o.""Idempotency_key""
                INNER JOIN ""catalogopedidos"".""customers"" c ON c.""Id"" = o.""CustomerId""
                CROSS JOIN CountResult
                WHERE
                        (@SearchTerm IS NULL OR
                         c.""Name"" ILIKE @SearchTerm OR
                         CAST(o.""Id"" AS TEXT) ILIKE @SearchTerm)
                {orderBy}
                OFFSET @Offset
                LIMIT @PageSize ";

        Dictionary<Guid, OrderDto> dictionary = new();
        int total = 0;

        await _queryService.QuerySplitAsync<OrderDtoWithCount, OrderItem, IdempotencyKey, Customer, Product, Order>(
            sql: sql,
            param: parameters,
            map: (order, orderItem, idempotencyKey, customer, product) =>
            {
                if (dictionary.TryGetValue(order.Id, out var existingOrder))
                {
                    if (orderItem is not null && !existingOrder.Items.Any(i => i.Id == orderItem.Id))
                        existingOrder.Items.Append(new OrderItemDto
                        {
                            Id = orderItem.Id,
                            ProductId = orderItem.ProductId,
                            ProductName = product.Name,
                            UnitPrice = orderItem.UnitPrice,
                            Quantity = orderItem.Quantity,
                            LineTotal = orderItem.LineTotal,
                            ProductSku = product.Sku,
                        });

                    if (existingOrder.Customer is null && customer is not null)
                        existingOrder.Customer = new CustomerDto {
                            Id = customer.Id,
                            Name = customer.Name,
                            Email = customer.Email,
                            Document = customer.Document,
                            CreatedAt = customer.CreatedAt,
                        };

                    if (existingOrder.IdempotencyKey is null && idempotencyKey is not null)
                        existingOrder.IdempotencyKey = idempotencyKey;
                }
                else
                {
                    dictionary.TryAdd(order.Id, new OrderDto
                    {
                        Id = order.Id,
                        CustomerId = order.CustomerId,
                        TotalAmount = order.TotalAmount,
                        Status = ((int)order.Status).ToString(),
                        CreatedAt = order.CreatedAt,
                        CustomerName = customer.Name,
                        Customer = new CustomerDto
                        {
                            Id = customer.Id,
                            Name = customer.Name,
                            Email = customer.Email,
                            Document = customer.Document,
                            CreatedAt = customer.CreatedAt,

                        },
                        IdempotencyKey = idempotencyKey,
                        Items = new List<OrderItemDto>()
                        {
                            new OrderItemDto {
                                Id = orderItem.Id,
                                ProductId = orderItem.ProductId,
                                ProductName = product.Name,
                                UnitPrice = orderItem.UnitPrice,
                                Quantity = orderItem.Quantity,
                                LineTotal = orderItem.LineTotal,
                                ProductSku = product.Sku
                            }
                        },
                    });
                }
                total = order.TotalCount;
                return order;
            },
            split: "orderorder_items,idempotency_keys,customers,products");

        var items = dictionary.Values.ToList();

        if (!items.Any())
        {
            return ApiResponse<PaginatedResponse<OrderDto>>.Success(new PaginatedResponse<OrderDto>
            {
                Items = new List<OrderDto>(),
                TotalItems = 0,
                TotalPages = 0,
                CurrentPage = request.Page,
                PageSize = request.PageSize
            });
        }

        var totalItems = total;
        var totalPages = (int)Math.Ceiling(totalItems / (double)request.PageSize);

        var response = new PaginatedResponse<OrderDto>
        {
            Items = items,
            TotalItems = totalItems,
            TotalPages = totalPages,
            CurrentPage = request.Page,
            PageSize = request.PageSize
        };

        return ApiResponse<PaginatedResponse<OrderDto>>.Success(response);
    }

    private string GetOrderByClause(string? sortBy, string? sortDirection)
    {
        if (string.IsNullOrEmpty(sortBy))
            return @"ORDER BY c.""Name"" ASC";

        var direction = sortDirection?.ToUpper() == "DESC" ? "DESC" : "ASC";
        var column = sortBy.ToLower() switch
        {
            "name" => @"c.""Name""",
            "status" => @"o.""Status""",
            "price" => @"pr.""Price""",
            "stockquantity" => "pr.stock_qty",
            _ => @"c.""Name"""
        };

        return $"ORDER BY {column} {direction}";
    }

    private class OrderDtoWithCount : Order
    {
        public int TotalCount { get; set; }
    }
}