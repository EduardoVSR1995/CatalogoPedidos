using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Application.Orders.Queries;
using CatalogoPedidos.Application.Products;
using CatalogoPedidos.Domain.Repositories;
using MediatR;

namespace CatalogoPedidos.Application.Orders;

public class SearchOrderCommandHandler : IRequestHandler<SearchOrderCommand, ApiResponse<PaginatedResponse<OrderDto>>>
{
    private readonly IOrdersQueries _orderQueries;

    public SearchOrderCommandHandler(IOrdersQueries orderQueries)
    {
        _orderQueries = orderQueries;
    }

    public async Task<ApiResponse<PaginatedResponse<OrderDto>>> Handle(SearchOrderCommand request, CancellationToken cancellationToken)
    {
        ApiResponse<PaginatedResponse<OrderDto>> result = await _orderQueries.GetOrdersPagedAsync(new PaginatedRequest
        {
            Page = request.Page,
            PageSize = request.PageSize,
            SearchTerm = request.SearchTerm,
            SortBy = request.SortBy,
            SortDirection = request.SortDirection
        });

        return result;
    }
}