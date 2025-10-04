using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Application.Customers.Queries;
using MediatR;

namespace CatalogoPedidos.Application.Customers;

public class SearchListCustomerCommandHandler : IRequestHandler<SearchCustomerCommand, ApiResponse<PaginatedResponse<CustomerDto>>>
{
    private readonly ICustomersQueries _customerQueries;

    public SearchListCustomerCommandHandler(ICustomersQueries customerQueries)
    {
        _customerQueries = customerQueries;
    }

    public async Task<ApiResponse<PaginatedResponse<CustomerDto>>> Handle(SearchCustomerCommand request, CancellationToken cancellationToken)
    {
        ApiResponse<PaginatedResponse<CustomerDto>> result = await _customerQueries.GetCustomersPagedAsync(new PaginatedRequest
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