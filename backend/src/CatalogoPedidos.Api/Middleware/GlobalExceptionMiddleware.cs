using CatalogoPedidos.Application.Common;
using Microsoft.AspNetCore.Diagnostics;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace CatalogoPedidos.Api.Middleware
{
    public class GlobalExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<GlobalExceptionMiddleware> _logger;

        public GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                context.Response.ContentType = "application/json";
                context.Response.StatusCode = ex switch
                {
                    ApiException => ((ApiException)ex).StatusCode,
                    ApplicationException => StatusCodes.Status400BadRequest,
                    KeyNotFoundException => StatusCodes.Status404NotFound,
                    _ => StatusCodes.Status500InternalServerError
                };

                string mensagemCompleta = ex.Message;

                if (ex.InnerException != null)
                {
                    mensagemCompleta += $" {ex.InnerException.Message}";
                }

                var response = ApiResponse<object>.Error(
                    codRetorno: context.Response.StatusCode,
                    mensagem: mensagemCompleta
                );

                var jsonResponse = JsonSerializer.Serialize(response, new JsonSerializerOptions
                {
                    PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
                    WriteIndented = true
                });

                await context.Response.WriteAsync(Regex.Unescape(jsonResponse));
            }
        }
    }
}
