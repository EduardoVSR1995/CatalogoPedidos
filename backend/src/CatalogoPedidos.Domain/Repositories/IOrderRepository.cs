using CatalogoPedidos.Domain.Entities;

namespace CatalogoPedidos.Domain.Repositories;

public interface IOrderRepository : IRepository<Order>
{
    Task<Order> GetOrderWithItemsAsync(Guid orderId);
    Task<bool> HasOrderWithIdempotencyKeyAsync(string idempotencyKey);
}