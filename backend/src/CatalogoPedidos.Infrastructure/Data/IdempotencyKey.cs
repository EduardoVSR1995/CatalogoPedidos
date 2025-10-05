namespace CatalogoPedidos.Infrastructure.Data;

public interface IIdempotencyService
{
    Task<bool> IsOperationAlreadyProcessedAsync(string key);
    Task MarkOperationAsProcessedAsync(string key, string operation);
}