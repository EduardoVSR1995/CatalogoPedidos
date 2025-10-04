using CatalogoPedidos.Application.Common;
using MediatR;

namespace CatalogoPedidos.Application.Orders;

public record CreateOrderCommand : IRequest<ApiResponse<OrderDto>>
{
    public required Guid CustomerId { get; init; }
    public required ICollection<CreateOrderItemCommand> Items { get; init; }
}

public record CreateOrderItemCommand : IRequest<ApiResponse<OrderItemDto>>
{
    public required Guid ProductId { get; init; }
    public required int Quantity { get; init; }
}

public record OrderDto
{
    public required Guid Id { get; init; }
    public required Guid CustomerId { get; init; }
    public required decimal TotalAmount { get; init; }
    public required string Status { get; init; }
    public required DateTime CreatedAt { get; init; }
    public required ICollection<OrderItemDto> Items { get; init; }
}

public record OrderItemDto
{
    public required Guid Id { get; init; }
    public required Guid ProductId { get; init; }
    public required string ProductName { get; init; }
    public required decimal UnitPrice { get; init; }
    public required int Quantity { get; init; }
    public required decimal LineTotal { get; init; }
}