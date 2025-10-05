-- 1. Cria o usuário (role) 'api'
CREATE ROLE api LOGIN PASSWORD 'api_password';

-- 2. Cria o banco de dados (certifique-se de que o usuário não seja dono se quiser separar funções)
CREATE DATABASE catalogopedidos OWNER postgres;

-- 3. Conecte-se ao banco 'catalogopedidos' e crie o schema com autorização para 'api'
\c catalogopedidos;

CREATE SCHEMA IF NOT EXISTS catalogopedidos AUTHORIZATION api;

-- 4. Garanta permissões ao usuário 'api' no schema
GRANT USAGE ON SCHEMA catalogopedidos TO api;
GRANT CREATE ON SCHEMA catalogopedidos TO api;

-- 5. Garanta permissões de manipulação de tabelas (inclusive para futuras tabelas)
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES ON ALL TABLES IN SCHEMA catalogopedidos TO api;

-- 6. Garanta que futuras tabelas criadas no schema tenham permissões para 'api'
ALTER DEFAULT PRIVILEGES IN SCHEMA catalogopedidos
    GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES ON TABLES TO api;

-- Opcional: Se quiser que o usuário também possa criar tabelas no schema 'public'
GRANT CREATE ON SCHEMA public TO api;