# Catálogo de Pedidos

Sistema de gerenciamento de pedidos com catálogo de produtos, desenvolvido utilizando Angular e .NET, seguindo as melhores práticas de desenvolvimento e arquitetura limpa.

## 🚀 Tecnologias

### Backend
- .NET 9
- Entity Framework Core
- MediatR
- Clean Architecture
- PostgresSQL
- Docker

### Frontend
- Angular 20
- Angular Material UI
- RxJS
- Docker

## 📋 Pré-requisitos

- Docker e Docker Compose
- Git

## 🔧 Instalação e Execução

1. Clone o repositório:
```bash
git clone https://github.com/EduardoVSR1995/CatalogoPedidos.git
cd CatalogoPedidos
```
## Lembre Se de adicionar o .env exatamente igual ao .env.example
2. Execute o projeto com Docker Compose: 
```bash
docker-compose up -d
```

O projeto estará disponível em:
- Frontend: http://localhost:4000
- Backend API: http://localhost:5000
- Swagger UI: http://localhost:5000/swagger

## 🏗️ Arquitetura

### Backend

A API segue os princípios da Clean Architecture, dividida em camadas:

- **Api**: Controllers e configurações da API
- **Application**: Casos de uso, DTOs e lógica de negócio
- **Domain**: Entidades e interfaces dos repositórios
- **Infrastructure**: Implementações concretas (banco de dados, serviços externos)

#### Padrões Utilizados
- CQRS com MediatR
- Repository Pattern
- Unit of Work
- Middleware para tratamento global de exceções
- Validações customizadas
- Paginação

### Frontend

O frontend utiliza a arquitetura por componentes do Angular com:

- Componentes standalone
- Lazy loading de módulos
- Interceptors para tratamento de erros
- Serviços para comunicação com API
- Gerenciamento de estado local
- Reutilização de componentes
- Validações de formulários

## 📱 Funcionalidades

### Gestão de Produtos
- Listagem paginada com busca e ordenação
- Cadastro de novos produtos
- Edição de produtos existentes
- Controle de estoque

### Gestão de Clientes
- Listagem paginada com busca e ordenação
- Cadastro de novos clientes
- Edição de clientes existentes
- Validação de documentos e e-mail duplicados

### Gestão de Pedidos
- Criação de pedidos com múltiplos itens
- Busca de produtos e clientes por autocomplete
- Validação de estoque na criação
- Listagem paginada de pedidos
- Gerenciamento de status (Criado → Pago/Cancelado)
- Regras de negócio para mudança de status

## 🔒 Regras de Negócio

### Produtos
- SKU deve ser único
- Preço deve ser maior que zero
- Quantidade em estoque não pode ser negativa

### Clientes
- E-mail deve ser único
- Documento deve ser único
- Nome é obrigatório

### Pedidos
- Validação de estoque na criação
- Pedido pago não pode ser alterado ou cancelado
- Pedido cancelado não pode ser alterado
- Não é possível voltar ao status "Criado"

## 🎯 Metodologias e Práticas

- Clean Architecture
- Domain-Driven Design (DDD)
- SOLID Principles
- CQRS Pattern
- Repository Pattern
- Code First Database Migrations
- Error Handling Centralizado
- Logging e Monitoramento

## 🛠️ Desenvolvimento

Para desenvolver localmente:

1. Backend:
```bash
cd backend
dotnet restore
dotnet watch run
```

2. Frontend:
```bash
cd frontend
npm install
npm start
```

## 📦 Estrutura de Containers

O projeto utiliza três containers Docker:
- **PostgresSQL**: Banco de dados
- **Backend**: API .NET
- **Frontend**: Aplicação Angular

## 🤝 Contribuindo

1. Fork o projeto
2. Crie sua branch de feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT - veja o arquivo [LICENSE.md](LICENSE.md) para detalhes