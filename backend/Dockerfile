FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 80
EXPOSE 443

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["src/CatalogoPedidos.Api/CatalogoPedidos.Api.csproj", "src/CatalogoPedidos.Api/"]
COPY ["src/CatalogoPedidos.Application/CatalogoPedidos.Application.csproj", "src/CatalogoPedidos.Application/"]
COPY ["src/CatalogoPedidos.Domain/CatalogoPedidos.Domain.csproj", "src/CatalogoPedidos.Domain/"]
COPY ["src/CatalogoPedidos.Infrastructure/CatalogoPedidos.Infrastructure.csproj", "src/CatalogoPedidos.Infrastructure/"]
RUN dotnet restore "src/CatalogoPedidos.Api/CatalogoPedidos.Api.csproj"
COPY . .
WORKDIR "/src/src/CatalogoPedidos.Api"
RUN dotnet build "CatalogoPedidos.Api.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "CatalogoPedidos.Api.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "CatalogoPedidos.Api.dll"]