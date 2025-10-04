using CatalogoPedidos.Domain.Entities;

namespace CatalogoPedidos.Domain.Repositories;

public interface ICustomerRepository : IRepository<Customer>
{
    Task<Customer> GetByEmailAsync(string email);
    Task<Customer> GetByDocumentAsync(string document);
}