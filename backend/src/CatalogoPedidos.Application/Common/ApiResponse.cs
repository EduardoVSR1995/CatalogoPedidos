using System.Net;

namespace CatalogoPedidos.Application.Common;

public class ApiResponse<T>
{
    public int Cod_Retorno { get; set; } = 0;
    public string? Mensagem { get; set; }
    public T? Data { get; set; }

    public static ApiResponse<T> Success(T data)
    {
        return new ApiResponse<T>
        {
            Cod_Retorno = 0,
            Data = data
        };
    }

    public static ApiResponse<T> Error(string mensagem, int codRetorno = 1)
    {
        return new ApiResponse<T>
        {
            Cod_Retorno = codRetorno,
            Mensagem = mensagem,
            Data = default
        };
    }
}