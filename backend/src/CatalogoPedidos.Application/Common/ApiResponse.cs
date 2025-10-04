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

    public static ApiResponse<T> Error(string mensagem, int codRetorno)
    {
        return new ApiResponse<T>
        {
            CodRetorno = codRetorno,
            Mensagem = mensagem,
            Data = default
        };
    }
}