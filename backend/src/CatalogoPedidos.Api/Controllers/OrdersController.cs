using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Application.Customers;
using CatalogoPedidos.Application.Orders;
using CatalogoPedidos.Application.Products;
using CatalogoPedidos.Infrastructure.Data;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using System.Net;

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
            throw new ApiException("O header Idempotency-Key é obrigatório", (int)HttpStatusCode.BadRequest);
        }
        command.IdempotencyKey = idempotencyKey;
        // Verificar se a operação já foi processada
        if (await _idempotencyService.IsOperationAlreadyProcessedAsync(idempotencyKey))
        {
            throw new ApiException("Operação já processada", (int)HttpStatusCode.BadRequest);
        }

        var result = await _mediator.Send(command);
        
        await _idempotencyService.MarkOperationAsProcessedAsync(idempotencyKey, "CreateOrder");

        return CreatedAtAction(nameof(Create), result);
    }

    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<PaginatedResponse<ApiResponse<OrderDto>>>> Search([FromQuery] SearchOrderCommand command)
    {
        var result = await _mediator.Send(command);

        return Ok(result);
    }
    [HttpPut]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<PaginatedResponse<ApiResponse<OrderDto>>>> UpdateStatus([FromBody] UpdateOrderStatusCommand command)
    {
        var result = await _mediator.Send(command);

        return Ok(result);
    }
}