using CatalogoPedidos.Api.Middleware;
using CatalogoPedidos.Application.Customers.Queries;
using CatalogoPedidos.Application.Orders.Queries;
using CatalogoPedidos.Application.Products.Queries;
using CatalogoPedidos.Domain.Repositories;
using CatalogoPedidos.Infrastructure.Data;
using CatalogoPedidos.Infrastructure.Data.Repositories;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.OpenApi.Models;
using Serilog;
using System.Reflection;
using System.Xml.Linq;
using static System.Net.Mime.MediaTypeNames;

var builder = WebApplication.CreateBuilder(args);

// Configurar Serilog
Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .CreateLogger();

builder.Host.UseSerilog();

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Configurar MediatR
builder.Services.AddMediatR(cfg => {
    cfg.RegisterServicesFromAssembly(typeof(CatalogoPedidos.Application.Products.CreateProductCommand).Assembly);
});

var dbHost = Environment.GetEnvironmentVariable("DB_HOST");
var dbPort = Environment.GetEnvironmentVariable("DB_PORT");
var dbName = Environment.GetEnvironmentVariable("DB_NAME");
var dbUser = Environment.GetEnvironmentVariable("DB_USER");
var dbPass = Environment.GetEnvironmentVariable("DB_PASS");

var connectionString = $"Host={dbHost};Port={dbPort};Database={dbName};Username={dbUser};Password={dbPass};";

if(dbHost == null)
    connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

// Configurar banco de dados
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(connectionString));

// Configurar DI para o serviço de consulta do Dapper
builder.Services.AddScoped<IQueryService>(provider => 
    new DapperQueryService(connectionString));

// Configurar injeção de dependência dos repositórios
builder.Services.AddScoped<IProductRepository, ProductRepository>();
builder.Services.AddScoped<ICustomerRepository, CustomerRepository>();
builder.Services.AddScoped<IOrderRepository, OrderRepository>();
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();
builder.Services.AddScoped<IIdempotencyService, IdempotencyService>();
builder.Services.AddScoped<IProductQueries, ProductQueries>();
builder.Services.AddScoped<ICustomersQueries, CustomersQueries>();
builder.Services.AddScoped<ICustomersQueries, CustomersQueries>();
builder.Services.AddScoped<IOrdersQueries, OrdersQueries> ();

builder.Services.AddSwaggerGen(options =>
{
    var xmlFile = $"*.xml";
    string dirBase = AppContext.BaseDirectory;

    var xmlPath = Path.Combine(dirBase, "CatalogoPedidos.xml");

    string[] files = Directory.GetFiles(dirBase, xmlFile);

    foreach (string file in files)
    {
        options.IncludeXmlComments(file);
    }

    if (files.Length == 0)
    {
        var doc = new XDocument(
            new XElement("doc",
                new XElement("assembly",
                    new XElement("name", Assembly.GetExecutingAssembly().GetName().Name)
                ),
                new XElement("members")
            )
        );
        doc.Save(xmlPath);
        Console.WriteLine($"Arquivo de comentários XML criado em: {dirBase}");
    }

    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Version = "v1",
        Title = "Catalogo Pedidos",
        Description = "Catalogo Pedidos para teste pratico.",
    });
});

builder.Services.AddCors(e =>
{
    e.AddDefaultPolicy(r =>
    {
        r.AllowAnyOrigin()
         .AllowAnyMethod()
         .AllowAnyHeader();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline

app.UseStaticFiles();
app.UseSwagger();
app.UseSwaggerUI(swagger =>
{
    swagger.SwaggerEndpoint(
        "/swagger/v1/swagger.json",
        "Catalogo Pedidos"
        );
});


app.UseCors();
app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();
app.UseMiddleware<GlobalExceptionMiddleware>();

// Criar o banco de dados e aplicar as migrações
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    db.Database.Migrate();
}

app.Run();
