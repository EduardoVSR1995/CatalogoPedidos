using System.ComponentModel.DataAnnotations.Schema;

namespace CatalogoPedidos.Domain.Entities;

public enum OrderStatus
{
    Created,
    Paid,
    Cancelled
}

public class Order
{
    public Guid Id { get; private set; }
    public Guid CustomerId { get; private set; }
    public Customer Customer { get; private set; }
    public decimal TotalAmount { get; set; }
    public OrderStatus Status { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public string Idempotency_key { get; private set; }
    public ICollection<OrderItem> Items { get; private set; }
    public IdempotencyKey IdempotencyKey { get; private set; }

    public Order() { }

    public Order(Guid customerId, string idempotency_key)
    {
        Id = Guid.NewGuid();
        CustomerId = customerId;
        Status = OrderStatus.Created;
        CreatedAt = DateTime.UtcNow;
        Items = new List<OrderItem>();
        TotalAmount = 0;
        Idempotency_key = idempotency_key;
    }

    public void AddItem(Product product, int quantity)
    {
        if (product == null)
            throw new ArgumentNullException(nameof(product));

        if (quantity <= 0)
            throw new ArgumentException("Quantity must be greater than zero", nameof(quantity));

        if (product.StockQuantity < quantity)
            throw new InvalidOperationException("Insufficient stock");

        var item = new OrderItem(Id, product.Id, product.Price, quantity);
        Items.Add(item);
        
        CalculateTotalAmount();
    }

    private void CalculateTotalAmount()
    {
        TotalAmount = Items.Sum(item => item.LineTotal);
    }

    public decimal GetTotal()
    {
        return (Items.Sum(item => item.LineTotal));
    }

    public void SetStatus(OrderStatus status)
    {
        Status = status;
    }
}