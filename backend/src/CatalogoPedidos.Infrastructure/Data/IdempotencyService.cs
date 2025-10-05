using CatalogoPedidos.Domain.Entities;

namespace CatalogoPedidos.Infrastructure.Data;

public class IdempotencyService : IIdempotencyService
{
    private readonly ApplicationDbContext _context;

    public IdempotencyService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<bool> IsOperationAlreadyProcessedAsync(string key)
    {
        var entry = await _context.Set<IdempotencyKey>()
            .FindAsync(key);
        
        return entry?.CompletedAt != null;
    }

    public async Task MarkOperationAsProcessedAsync(string key, string operation)
    {
        var entry = await _context.Set<IdempotencyKey>().FindAsync(key);
        
        if (entry == null)
        {
            entry = new IdempotencyKey
            {
                Key = key,
                Operation = operation,
                CreatedAt = DateTime.UtcNow,
                CompletedAt = DateTime.UtcNow
            };
            await _context.Set<IdempotencyKey>().AddAsync(entry);
        }
        else
        {
            entry.CompletedAt = DateTime.UtcNow;
            _context.Set<IdempotencyKey>().Update(entry);
        }
        
        await _context.SaveChangesAsync();
    }
}