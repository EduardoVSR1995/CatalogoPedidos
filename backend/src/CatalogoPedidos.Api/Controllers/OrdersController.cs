using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Application.Orders;
using CatalogoPedidos.Infrastructure.Data;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CatalogoPedidos.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly IIdempotencyService _idempotencyService;

    public OrdersController(IMediator mediator, IIdempotencyService idempotencyService)
    {
        _mediator = mediator;
        _idempotencyService = idempotencyService;
    }

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<OrderDto>>> Create([FromBody] CreateOrderCommand command)
    {
        // Verificar o header de idempotência
        var idempotencyKey = Request.Headers["Idempotency-Key"].ToString();
        if (string.IsNullOrEmpty(idempotencyKey))
        {
            return BadRequest(new { CodRetorno = 1, Mensagem = "O header Idempotency-Key é obrigatório", Data = (object)null });
        }

        // Verificar se a operação já foi processada
        if (await _idempotencyService.IsOperationAlreadyProcessedAsync(idempotencyKey))
        {
            return BadRequest(new { CodRetorno = 1, Mensagem = "Operação já processada", Data = (object)null });
        }

        var result = await _mediator.Send(command);
        
        if (result.CodRetorno == 0)
        {
            await _idempotencyService.MarkOperationAsProcessedAsync(idempotencyKey, "CreateOrder");
            return CreatedAtAction(nameof(Create), result);
        }

        return BadRequest(result);
    }
}