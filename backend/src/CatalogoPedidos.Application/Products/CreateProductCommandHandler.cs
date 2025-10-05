using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Domain.Entities;
using CatalogoPedidos.Domain.Repositories;
using MediatR;
using System.Net;

namespace CatalogoPedidos.Application.Products;

public class CreateProductCommandHandler : IRequestHandler<CreateProductCommand, ApiResponse<ProductDto>>
{
    private readonly IProductRepository _productRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateProductCommandHandler(IProductRepository productRepository, IUnitOfWork unitOfWork)
    {
        _productRepository = productRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<ApiResponse<ProductDto>> Handle(CreateProductCommand request, CancellationToken cancellationToken)
    {
        var existingProduct = await _productRepository.GetBySkuAsync(request.Sku);
        if (existingProduct != null)
        {
            throw new ApiException($"Produto com SKU {request.Sku} já existe", (int)HttpStatusCode.Conflict);
        }

        var product = new Product(request.Name, request.Sku, request.Price, request.StockQuantity);
        
        await _productRepository.AddAsync(product);
        await _unitOfWork.SaveChangesAsync();

        var productDto = new ProductDto
        {
            Id = product.Id,
            Name = product.Name,
            Sku = product.Sku,
            Price = product.Price,
            StockQuantity = product.StockQuantity,
            IsActive = product.IsActive,
            CreatedAt = product.CreatedAt
        };

        return ApiResponse<ProductDto>.Success(productDto);
    }
}