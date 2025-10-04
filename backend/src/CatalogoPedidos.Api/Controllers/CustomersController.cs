using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Application.Customers;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CatalogoPedidos.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CustomersController : ControllerBase
{
    private readonly IMediator _mediator;

    public CustomersController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<CustomerDto>>> Create([FromBody] CreateCustomerCommand command)
    {
        var result = await _mediator.Send(command);
        
        if (result.CodRetorno != 0)
        {
            return BadRequest(result);
        }

        return CreatedAtAction(nameof(Create), result);
    }

    [HttpGet]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<PaginatedResponse<ApiResponse<CustomerDto>>>> Search([FromQuery] SearchCustomerCommand command)
    {
        var result = await _mediator.Send(command);
        
        if (result.CodRetorno != 0)
        {
            return BadRequest(result);
        }

        return CreatedAtAction(nameof(Create), result);
    }
}