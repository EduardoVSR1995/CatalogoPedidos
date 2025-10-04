# Catálogo de Pedidos

Sistema de catálogo e pedidos desenvolvido com Angular 17+ e .NET 8.

## Estrutura do Projeto

- `backend/`: API em .NET 8 com Clean Architecture
  - `src/`: Código fonte da API
    - `CatalogoPedidos.Api`: Camada de API
    - `CatalogoPedidos.Application`: Camada de Aplicação
    - `CatalogoPedidos.Domain`: Camada de Domínio
    - `CatalogoPedidos.Infrastructure`: Camada de Infraestrutura
  - `tests/`: Testes unitários
  - `Dockerfile`: Configuração do container do backend

- `frontend/`: Aplicação Angular 17+
  - `src/`: Código fonte do frontend
  - `e2e/`: Testes end-to-end
  - `Dockerfile`: Configuração do container do frontend

## Requisitos

- Docker e Docker Compose
- .NET 8 SDK (para desenvolvimento)
- Node.js e npm (para desenvolvimento)
- PostgreSQL (executado via Docker)

## Configuração

1. Copie o arquivo `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```

2. Configure as variáveis de ambiente no arquivo `.env`

## Executando o Projeto

1. Construa e inicie os containers:
   ```bash
   docker-compose up --build
   ```

2. Acesse:
   - Frontend: http://localhost:4200
   - Backend API: http://localhost:5000
   - Swagger UI: http://localhost:5000/swagger

## Desenvolvimento

### Backend (.NET 8)
```bash
cd backend
dotnet restore
dotnet run --project src/CatalogoPedidos.Api
```

### Frontend (Angular 17+)
```bash
cd frontend
npm install
npm start
```

## Features

- CRUD de produtos e clientes
- Gestão de pedidos
- Validação de estoque
- Idempotência nas operações
- Interface responsiva e acessível
- Logs estruturados