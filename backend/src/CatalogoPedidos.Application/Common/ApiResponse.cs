namespace CatalogoPedidos.Application.Common;

public class ApiResponse<T>
{
    public int CodRetorno { get; set; }
    public string? Mensagem { get; set; }
    public T? Data { get; set; }

    public static ApiResponse<T> Success(T data)
    {
        return new ApiResponse<T>
        {
            CodRetorno = 0,
            Data = data
        };
    }

    public static ApiResponse<T> Error(string mensagem)
    {
        return new ApiResponse<T>
        {
            CodRetorno = 1,
            Mensagem = mensagem,
            Data = default
        };
    }
}