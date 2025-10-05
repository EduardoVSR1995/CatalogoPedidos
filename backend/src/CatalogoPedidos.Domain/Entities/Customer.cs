namespace CatalogoPedidos.Domain.Entities;

public class Customer
{
    public Guid Id { get; private set; }
    public string Name { get; private set; }
    public string Email { get; private set; }
    public string Document { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public ICollection<Order> Orders { get; private set; }

    private Customer() { }

    public Customer(string name, string email, string document)
    {
        Id = Guid.NewGuid();
        Name = name;
        Email = email;
        Document = document;
        CreatedAt = DateTime.UtcNow;
        Orders = new List<Order>();
    }

    public void Update(string name, string email, string document)
    {
        Name = name;
        Email = email;
        Document = document;
    }
}