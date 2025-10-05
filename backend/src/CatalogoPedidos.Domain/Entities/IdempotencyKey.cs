using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CatalogoPedidos.Domain.Entities
{
    public class IdempotencyKey
    {
        public string Key { get; set; }
        public string Operation { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? CompletedAt { get; set; }
        public Guid OrderId { get; set; }
        public Order Order { get; set; }
    }
}
