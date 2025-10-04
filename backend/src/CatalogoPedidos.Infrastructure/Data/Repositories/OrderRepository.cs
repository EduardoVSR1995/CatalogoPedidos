using CatalogoPedidos.Domain.Entities;
using CatalogoPedidos.Domain.Repositories;
using Microsoft.EntityFrameworkCore;

namespace CatalogoPedidos.Infrastructure.Data.Repositories;

public class OrderRepository : IOrderRepository
{
    private readonly ApplicationDbContext _context;

    public OrderRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Order> GetByIdAsync(Guid id)
    {
        return await _context.Orders.FindAsync(id);
    }

    public async Task<IEnumerable<Order>> GetAllAsync()
    {
        return await _context.Orders
            .Include(o => o.Customer)
            .ToListAsync();
    }

    public async Task AddAsync(Order entity)
    {
        await _context.Orders.AddAsync(entity);
    }

    public void Update(Order entity)
    {
        _context.Entry(entity).State = EntityState.Modified;
    }

    public void Delete(Order entity)
    {
        _context.Orders.Remove(entity);
    }

    public async Task<Order> GetOrderWithItemsAsync(Guid orderId)
    {
        return await _context.Orders
            .Include(o => o.Items)
            .ThenInclude(i => i.Product)
            .Include(o => o.Customer)
            .FirstOrDefaultAsync(o => o.Id == orderId);
    }

    public Task<bool> HasOrderWithIdempotencyKeyAsync(string idempotencyKey)
    {
        // This will be implemented with a separate IdempotencyKey table
        throw new NotImplementedException();
    }
}