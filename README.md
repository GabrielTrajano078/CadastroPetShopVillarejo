# CadastroPetShop

MVP de backend para sistema de cadastro e atendimento de petshop, seguindo os requisitos principais:
- cadastro de clientes;
- cadastro de pets vinculados a clientes;
- cadastro de servicos;
- agendamento de servicos;
- registro de atendimentos e consulta de historico por pet;
- autenticacao de usuario com JWT.

## Stack
- Java 17
- Spring Boot
- Spring Data MongoDB
- Spring Security (JWT)
- MongoDB (Docker)
- React + TypeScript (frontend em `frontend/`)

## Variaveis de ambiente

Copie o exemplo e ajuste conforme o ambiente:

```bash
cp .env.example .env
```

| Variavel | Descricao |
|----------|-----------|
| `MONGODB_URI` | URI de conexao com o MongoDB |
| `JWT_SECRET` | Segredo para assinar tokens JWT |
| `JWT_EXPIRATION_MS` | Validade do token em milissegundos (padrao: 24h) |
| `VITE_API_URL` | URL base da API no build do frontend (vazio = proxy `/api` no mesmo host) |

## Subir a stack completa (Docker)

MongoDB, API e frontend:

```bash
docker compose up -d --build
```

Servicos expostos:
- Frontend: http://localhost:5173
- API: http://localhost:8080
- MongoDB: `localhost:27018` (usuario `admin`, senha `admin`, database `petshop`)
- Swagger UI: http://localhost:8080/swagger-ui.html

Parar os containers:

```bash
docker compose down
```

## Desenvolvimento local

### Apenas o banco

```bash
docker compose up -d mongodb
```

MongoDB em `localhost:27018` com credenciais acima.

### API

```bash
export MONGODB_URI="mongodb://admin:admin@localhost:27018/petshop?authSource=admin"
export JWT_SECRET="dev-secret"
./mvnw spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

O Vite encaminha `/api/*` para `http://127.0.0.1:8080` (mesma origem, sem CORS no dev).

## Subir tudo em 2 minutos (desenvolvimento)

```bash
# 1. Banco
docker compose up -d mongodb

# 2. API (terminal 1)
export MONGODB_URI="mongodb://admin:admin@localhost:27018/petshop?authSource=admin"
export JWT_SECRET="dev-secret"
./mvnw spring-boot:run

# 3. Frontend (terminal 2)
cd frontend && npm install && npm run dev
```

Acesse http://localhost:5173 e entre com:
- **atendente** / **petshop123**
- **admin** / **admin123** (se seed/demo ativo)

### Troubleshooting

| Sintoma | Causa provável | Solução |
|---------|----------------|---------|
| **502 Bad Gateway** no frontend | API Spring não está na porta 8080 | Rode `./mvnw spring-boot:run` |
| Banner "API indisponível" | Mongo parado ou URI errada | `docker compose up -d mongodb` |
| Login falha | Usuário não existe | Registre via `/api/auth/register` ou ative seed demo |
| Página em branco após build | `VITE_API_URL` incorreto | Deixe vazio no dev (usa proxy `/api`) |

Health check da API: http://localhost:8080/actuator/health

## Autenticacao (JWT)

Registre um usuario e faca login para obter um token Bearer.

### Registrar

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"atendente","password":"petshop123"}'
```

### Login

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"atendente","password":"petshop123"}'
```

Resposta esperada (exemplo):

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Chamadas autenticadas

```bash
curl http://localhost:8080/api/clientes \
  -H "Authorization: Bearer SEU_TOKEN_JWT"
```

No frontend, use a tela de login/cadastro; com `VITE_API_URL` vazio, as requisicoes vao para `/api` (proxy do Vite ou nginx no Docker).

## Endpoints principais

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/clientes`
- `GET /api/clientes`
- `DELETE /api/clientes/{id}`
- `POST /api/pets`
- `GET /api/pets`
- `POST /api/servicos`
- `GET /api/servicos`
- `POST /api/agendamentos`
- `GET /api/agendamentos`
- `POST /api/atendimentos`
- `GET /api/pets/{petId}/historico`
- `GET /api/pacotes`
- `POST /api/pacotes`
- `GET /api/relatorios/export.pdf`
- `POST /api/notificacoes/lembrete/{agendamentoId}` (gera link WhatsApp)

Documentacao interativa: http://localhost:8080/swagger-ui.html

## Exemplo de payloads

### Criar cliente
```json
{
  "nome": "Maria Souza",
  "cpf": "12345678900",
  "telefone": "85999998888",
  "endereco": "Rua das Flores, 123"
}
```

### Criar pet
```json
{
  "nome": "Rex",
  "especie": "Cachorro",
  "raca": "Vira-lata",
  "idade": 4,
  "clienteId": "ID_DO_CLIENTE"
}
```

### Criar servico
```json
{
  "nome": "Banho",
  "descricao": "Banho completo",
  "preco": 65.0
}
```

### Criar agendamento
```json
{
  "petId": "ID_DO_PET",
  "servicoId": "ID_DO_SERVICO",
  "dataHora": "2026-05-10T14:30:00"
}
```

### Registrar atendimento
```json
{
  "petId": "ID_DO_PET",
  "servicoId": "ID_DO_SERVICO",
  "observacao": "Pet tranquilo durante o banho"
}
```

## CI

Em cada push, o workflow em `.github/workflows/ci.yml` executa:
- `./mvnw test` (backend)
- `npm ci`, `npm test`, `npm run build` (frontend)

Testes E2E (Playwright) localmente: suba API + frontend e rode `cd frontend && npm run test:e2e`.
