using CatalogoPedidos.Domain.Entities;
using CatalogoPedidos.Domain.Repositories;
using Microsoft.EntityFrameworkCore;

namespace CatalogoPedidos.Infrastructure.Data.Repositories;

public class ProductRepository : IProductRepository
{
    private readonly ApplicationDbContext _context;

    public ProductRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Product> GetByIdAsync(Guid id)
    {
        return await _context.Products.FindAsync(id);
    }

    public async Task<IEnumerable<Product>> GetAllAsync()
    {
        return await _context.Products.ToListAsync();
    }

    public async Task AddAsync(Product entity)
    {
        await _context.Products.AddAsync(entity);
    }

    public void Update(Product entity)
    {
        _context.Entry(entity).State = EntityState.Modified;
    }

    public void Delete(Product entity)
    {
        _context.Products.Remove(entity);
    }

    public async Task<Product> GetBySkuAsync(string sku)
    {
        return await _context.Products.FirstOrDefaultAsync(p => p.Sku == sku);
    }
}