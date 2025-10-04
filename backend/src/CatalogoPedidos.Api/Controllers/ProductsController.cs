using CatalogoPedidos.Application.Common;
using CatalogoPedidos.Application.Products;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CatalogoPedidos.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly IMediator _mediator;

    public ProductsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ApiResponse<ProductDto>>> Create([FromBody] CreateProductCommand command)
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
    public async Task<ActionResult<ApiResponse<PaginatedResponse<ProductDto>>>> Search([FromQuery] SearchProductCommand command)
    {
        var result = await _mediator.Send(command);
        
        if (result.CodRetorno != 0)
        {
            return BadRequest(result);
        }

        return CreatedAtAction(nameof(Create), result);
    }
}