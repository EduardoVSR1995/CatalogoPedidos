using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Domain.Repositories;
using MediatR;
using System.Net;

namespace CatalogoPedidos.Application.Products;

public class UpdateProductCommandHandler : IRequestHandler<UpdateProductCommand, ApiResponse<ProductDto>>
{
    private readonly IProductRepository _productRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateProductCommandHandler(IProductRepository productRepository, IUnitOfWork unitOfWork)
    {
        _productRepository = productRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<ApiResponse<ProductDto>> Handle(UpdateProductCommand request, CancellationToken cancellationToken)
    {
        var product = await _productRepository.GetByIdAsync(request.Id);
        
        if (product == null)
        {
            throw new ApiException("Produto não encontrado", (int)HttpStatusCode.NotFound);
        }

        var existingProductBySku = await _productRepository.GetBySkuAsync(request.Sku);
        if (existingProductBySku != null && existingProductBySku.Id != request.Id)
        {
            throw new ApiException($"Produto com SKU {request.Sku} já existe",(int)HttpStatusCode.Conflict);
        }

        if (request.Price <= 0)
        {
            throw new ApiException("O preço deve ser maior que zero", (int)HttpStatusCode.Conflict);
        }

        if (request.StockQuantity < 0)
        {
            throw new ApiException("A quantidade em estoque não pode ser negativa", (int)HttpStatusCode.Conflict);
        }

        product.Update(request.Name, request.Sku, request.Price, request.StockQuantity);
        
        await _unitOfWork.SaveChangesAsync();

        var productDto = new ProductDto
        {
            Id = product.Id,
            Name = product.Name,
            Sku = product.Sku,
            Price = product.Price,
            StockQuantity = product.StockQuantity,
            CreatedAt = product.CreatedAt
        };

        return ApiResponse<ProductDto>.Success(productDto);
    }
}