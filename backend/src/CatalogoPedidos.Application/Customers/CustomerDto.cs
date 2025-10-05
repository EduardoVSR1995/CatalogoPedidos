using CatalogoPedidos.Application.Common;
using MediatR;

namespace CatalogoPedidos.Application.Customers;

public record CreateCustomerCommand : IRequest<ApiResponse<CustomerDto>>
{
    public required string Name { get; init; }
    public required string Email { get; init; }
    public required string Document { get; init; }
}

public record UpdateCustomerCommand : IRequest<ApiResponse<CustomerDto>>
{
    public required Guid Id { get; init; }
    public required string Name { get; init; }
    public required string Email { get; init; }
    public required string Document { get; init; }
}

public record SearchCustomerCommand : PaginatedRequest, IRequest<ApiResponse<PaginatedResponse<CustomerDto>>>
{
}

public record CustomerDto
{
    public required Guid Id { get; init; }
    public required string Name { get; init; }
    public required string Email { get; init; }
    public required string Document { get; init; }
    public required DateTime CreatedAt { get; init; }
}