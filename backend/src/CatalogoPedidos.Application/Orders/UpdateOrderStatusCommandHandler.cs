using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Domain.Entities;
using CatalogoPedidos.Domain.Repositories;
using MediatR;
using System.Net;

namespace CatalogoPedidos.Application.Orders;

public class UpdateOrderStatusCommandHandler : IRequestHandler<UpdateOrderStatusCommand, ApiResponse<OrderDto>>
{
    private readonly IOrderRepository _orderRepository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateOrderStatusCommandHandler(IOrderRepository orderRepository, IUnitOfWork unitOfWork)
    {
        _orderRepository = orderRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<ApiResponse<OrderDto>> Handle(UpdateOrderStatusCommand request, CancellationToken cancellationToken)
    {
        var order = await _orderRepository.GetByIdAsync(request.Id);
        
        if (order == null)
        {
            throw new ApiException("Pedido não encontrado", (int)HttpStatusCode.NotFound);
        }

        if (order.Status == OrderStatus.Paid && request.Status != OrderStatus.Paid)
        {
            throw new ApiException("Pedido pago não pode ter seu status alterado", (int)HttpStatusCode.NotAcceptable);
        }

        if (order.Status == OrderStatus.Cancelled && request.Status != OrderStatus.Cancelled)
        {
            throw new ApiException("Pedido cancelado não pode ter seu status alterado", (int)HttpStatusCode.NotAcceptable);
        }

        if (request.Status == OrderStatus.Created)
        {
            throw new ApiException("Não é possível voltar um pedido para o status 'Criado'", (int)HttpStatusCode.NotAcceptable);
        }

        order.SetStatus(request.Status);
        await _unitOfWork.SaveChangesAsync();

        return ApiResponse<OrderDto>.Success(new OrderDto
        {
            Id = order.Id,
            CustomerId = order.CustomerId,
            CustomerName = order.Customer.Name,
            TotalAmount = order.GetTotal(),
            Status = nameof(order.Status),
            CreatedAt = order.CreatedAt,
            Items = order.Items.Select(item => new OrderItemDto
            {
                Id = item.Id,
                ProductId = item.ProductId,
                ProductName = item.Product.Name,
                ProductSku = item.Product.Sku,
                Quantity = item.Quantity,
                UnitPrice = item.UnitPrice,
                LineTotal = item.GetTotal(),
            })
        });
    }
}