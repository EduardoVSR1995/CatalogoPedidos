using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Domain.Entities;
using CatalogoPedidos.Domain.Repositories;
using CatalogoPedidos.Infrastructure.Data;
using MediatR;

namespace CatalogoPedidos.Application.Orders;

public class CreateOrderCommandHandler : IRequestHandler<CreateOrderCommand, ApiResponse<OrderDto>>
{
    private readonly IOrderRepository _orderRepository;
    private readonly ICustomerRepository _customerRepository;
    private readonly IProductRepository _productRepository;
    private readonly IIdempotencyService _idempotencyService;
    private readonly IUnitOfWork _unitOfWork;

    public CreateOrderCommandHandler(
        IOrderRepository orderRepository,
        ICustomerRepository customerRepository,
        IProductRepository productRepository,
        IIdempotencyService idempotencyService,
        IUnitOfWork unitOfWork)
    {
        _orderRepository = orderRepository;
        _customerRepository = customerRepository;
        _productRepository = productRepository;
        _idempotencyService = idempotencyService;
        _unitOfWork = unitOfWork;
    }

    public async Task<ApiResponse<OrderDto>> Handle(CreateOrderCommand request, CancellationToken cancellationToken)
    {
        // Verificar o cliente
        var customer = await _customerRepository.GetByIdAsync(request.CustomerId);
        if (customer == null)
        {
            throw new ApplicationException("Cliente não encontrado", new InvalidOperationException(""));

        }

        var order = new Order(request.CustomerId);
        
        // Processar os itens do pedido
        foreach (var item in request.Items)
        {
            var product = await _productRepository.GetByIdAsync(item.ProductId);
            if (product == null)
            {
                throw new ApplicationException($"Produto {item.ProductId} não encontrado", new InvalidOperationException(""));
            }

            if (product.StockQuantity < item.Quantity)
            {
                throw new ApplicationException($"Estoque insuficiente para o produto {product.Sku}", new InvalidOperationException(""));
            }

            // Adicionar item ao pedido
            order.AddItem(product, item.Quantity);
            
            // Atualizar estoque
            product.UpdateStock(-item.Quantity);
            _productRepository.Update(product);
        }

        await _orderRepository.AddAsync(order);
        var success = await _unitOfWork.SaveChangesAsync();

        if (!success)
        {
            throw new ApplicationException("Erro ao processar o pedido", new InvalidOperationException(""));
        }

        // Buscar o pedido completo com os itens
        var createdOrder = await _orderRepository.GetOrderWithItemsAsync(order.Id);
        
        var orderDto = new OrderDto
        {
            Id = createdOrder.Id,
            CustomerId = createdOrder.CustomerId,
            TotalAmount = createdOrder.TotalAmount,
            Status = createdOrder.Status.ToString(),
            CreatedAt = createdOrder.CreatedAt,
            Items = createdOrder.Items.Select(i => new OrderItemDto
            {
                Id = i.Id,
                ProductId = i.ProductId,
                ProductName = i.Product.Name,
                UnitPrice = i.UnitPrice,
                Quantity = i.Quantity,
                LineTotal = i.LineTotal
            }).ToList()
        };

        return ApiResponse<OrderDto>.Success(orderDto);
    }
}