using System.Data;
using Dapper;
using Npgsql;

namespace CatalogoPedidos.Infrastructure.Data;

public interface IQueryService
{
    Task<IEnumerable<T>> QueryAsync<T>(string sql, object param = null);
    Task QuerySplitAsync<T1, T2, T3, T4, T5, TReturn>(
            string sql,
            Func<T1, T2, T3, T4, T5, TReturn> map,
            object param = null,
            string split = "Id"
            );
    Task<T> QueryFirstOrDefaultAsync<T>(string sql, object param = null);
    Task<int> ExecuteAsync(string sql, object param = null);
}

public class DapperQueryService : IQueryService
{
    private readonly string _connectionString;

    public DapperQueryService(string connectionString)
    {
        _connectionString = connectionString;
    }

    private IDbConnection CreateConnection()
    {
        return new NpgsqlConnection(_connectionString);
    }

    public async Task<IEnumerable<T>> QueryAsync<T>(string sql, object param = null)
    {
        using var connection = CreateConnection();
        return await connection.QueryAsync<T>(sql, param);
    }

    public async Task<T> QueryFirstOrDefaultAsync<T>(string sql, object param = null)
    {
        using var connection = CreateConnection();
        return await connection.QueryFirstOrDefaultAsync<T>(sql, param);
    }

    public async Task<int> ExecuteAsync(string sql, object param = null)
    {
        using var connection = CreateConnection();
        return await connection.ExecuteAsync(sql, param);
    }
    public async Task QuerySplitAsync<T1, T2, T3, T4, T5, TReturn>(
        string sql,
        Func<T1, T2, T3, T4, T5, TReturn> map,
        object param = null,
        string split = "Id"
        )
    {
        using var connection = CreateConnection();

        await connection.QueryAsync(
            sql: sql,
            map: map,
            param: param,
            splitOn: split
        );
    }
}