namespace CatalogoPedidos.Infrastructure.Data;

public class IdempotencyKey
{
    public string Key { get; set; }
    public string Operation { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
}

public interface IIdempotencyService
{
    Task<bool> IsOperationAlreadyProcessedAsync(string key);
    Task MarkOperationAsProcessedAsync(string key, string operation);
}