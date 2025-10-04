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
    public decimal TotalAmount { get; private set; }
    public OrderStatus Status { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public ICollection<OrderItem> Items { get; private set; }

    private Order() { }

    public Order(Guid customerId)
    {
        Id = Guid.NewGuid();
        CustomerId = customerId;
        Status = OrderStatus.Created;
        CreatedAt = DateTime.UtcNow;
        Items = new List<OrderItem>();
        TotalAmount = 0;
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

    public void SetStatus(OrderStatus status)
    {
        Status = status;
    }
}