using CatalogoPedidos.Domain.Entities;

namespace CatalogoPedidos.Domain.Repositories;

public interface IProductRepository : IRepository<Product>
{
    Task<Product> GetBySkuAsync(string sku);
}