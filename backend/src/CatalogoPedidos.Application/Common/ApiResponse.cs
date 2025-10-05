using System.Net;

namespace CatalogoPedidos.Application.Common;

public class ApiResponse<T>
{
    public int CodRetorno { get; set; } = (int)HttpStatusCode.OK;
    public string? Mensagem { get; set; }
    public T? Data { get; set; }

    public static ApiResponse<T> Success(T data)
    {
        return new ApiResponse<T>
        {
            CodRetorno = (int)HttpStatusCode.OK,
            Data = data
        };
    }

    public static ApiResponse<T> Error(string mensagem, int codRetorno = (int)HttpStatusCode.InternalServerError)
    {
        return new ApiResponse<T>
        {
            CodRetorno = codRetorno,
            Mensagem = mensagem,
            Data = default
        };
    }
}