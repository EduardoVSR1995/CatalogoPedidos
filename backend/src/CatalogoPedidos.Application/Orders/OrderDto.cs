using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Application.Customers;
using CatalogoPedidos.Domain.Entities;
using MediatR;

namespace CatalogoPedidos.Application.Orders;

public record CreateOrderCommand : IRequest<ApiResponse<OrderDto>>
{
    public required Guid CustomerId { get; init; }
    public string? IdempotencyKey { get; set; }
    public required ICollection<CreateOrderItemCommand> Items { get; init; }
}

public record CreateOrderItemCommand : IRequest<ApiResponse<OrderItemDto>>
{
    public required Guid ProductId { get; init; }
    public required int Quantity { get; init; }
}
public record UpdateOrderStatusCommand : IRequest<ApiResponse<OrderDto>>
{
    public required Guid Id { get; init; }
    public required OrderStatus Status { get; init; }
}
public record SearchOrderCommand : PaginatedRequest ,IRequest<ApiResponse<PaginatedResponse<OrderDto>>>
{

}

public record OrderDto
{
    public required Guid Id { get; init; }
    public required Guid CustomerId { get; init; }
    public required decimal TotalAmount { get; init; }
    public required string Status { get; init; }
    public required DateTime CreatedAt { get; init; }
    public required string CustomerName { get; init; }
    public CustomerDto? Customer { get; set; }
    public IdempotencyKey? IdempotencyKey { get; set; }
    public required IEnumerable<OrderItemDto> Items { get; init; } = new List<OrderItemDto>();
}

public record OrderItemDto
{
    public required Guid Id { get; init; }
    public required Guid ProductId { get; init; }
    public required string ProductName { get; init; }
    public required decimal UnitPrice { get; init; }
    public required int Quantity { get; init; }
    public required decimal LineTotal { get; init; }
    public required string ProductSku { get; init; }
}