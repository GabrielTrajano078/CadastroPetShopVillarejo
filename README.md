# CadastroPetShop

MVP de backend para sistema de cadastro e atendimento de petshop, seguindo os requisitos principais:
- cadastro de clientes;
- cadastro de pets vinculados a clientes;
- cadastro de servicos;
- agendamento de servicos;
- registro de atendimentos e consulta de historico por pet;
- autenticacao de usuario.

## Stack
- Java 17
- Spring Boot
- Spring Data MongoDB
- Spring Security (Basic Auth)
- MongoDB (Docker)
- React + TypeScript (frontend em `frontend/`)

## Como subir o banco

```bash
docker compose up -d
```

MongoDB ficara em `localhost:27018` com:
- usuario: `admin`
- senha: `admin`
- database: `petshop`

## Como rodar a API

```bash
./mvnw spring-boot:run
```

## Como rodar o frontend

```bash
cd frontend
npm install
npm run dev
```

## Autenticacao

Foi configurado um usuario padrao:
- usuario: `atendente`
- senha: `petshop123`

Exemplo de chamada:

```bash
curl -u atendente:petshop123 http://localhost:8080/api/clientes
```

## Endpoints principais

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
