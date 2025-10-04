using CatalogoPedidos.Domain.Entities;
using CatalogoPedidos.Domain.Repositories;
using Microsoft.EntityFrameworkCore;

namespace CatalogoPedidos.Infrastructure.Data.Repositories;

public class CustomerRepository : ICustomerRepository
{
    private readonly ApplicationDbContext _context;

    public CustomerRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Customer> GetByIdAsync(Guid id)
    {
        return await _context.Customers.FindAsync(id);
    }

    public async Task<IEnumerable<Customer>> GetAllAsync()
    {
        return await _context.Customers.ToListAsync();
    }

    public async Task AddAsync(Customer entity)
    {
        await _context.Customers.AddAsync(entity);
    }

    public void Update(Customer entity)
    {
        _context.Entry(entity).State = EntityState.Modified;
    }

    public void Delete(Customer entity)
    {
        _context.Customers.Remove(entity);
    }

    public async Task<Customer> GetByEmailAsync(string email)
    {
        return await _context.Customers.FirstOrDefaultAsync(c => c.Email == email);
    }

    public async Task<Customer> GetByDocumentAsync(string document)
    {
        return await _context.Customers.FirstOrDefaultAsync(c => c.Document == document);
    }
}