using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Application.Products.Queries;
using CatalogoPedidos.Domain.Entities;
using CatalogoPedidos.Domain.Repositories;
using MediatR;
using System.Globalization;

namespace CatalogoPedidos.Application.Products;

public class SearchListProductCommandHandler : IRequestHandler<SearchProductCommand, ApiResponse<PaginatedResponse<ProductDto>>>
{
    private readonly IProductQueries _productQueries;

    public SearchListProductCommandHandler(IProductQueries productQueries)
    {
        _productQueries = productQueries;
    }

    public async Task<ApiResponse<PaginatedResponse<ProductDto>>> Handle(SearchProductCommand request, CancellationToken cancellationToken)
    {
        ApiResponse<PaginatedResponse<ProductDto>> result = await _productQueries.GetProductsPagedAsync(new PaginatedRequest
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