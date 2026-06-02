# Apresentação Final — Pet Shop Villarejo MVP

> Roteiro para slides (~20 min). Ajuste nomes da equipe, turma e data na capa.

---

## Slide 1 — Capa

**Cadastro Pet Shop Villarejo**  
Sistema de gestão para pet shop  

**Disciplina:** Arquitetura de Sistemas  
**Equipe:** [Nomes dos integrantes]  
**Professor:** Lucas Bezerra  
**Data:** [Data da apresentação]

---

## Slide 2 — Objetivos do projeto

**Problema:** pet shops precisam centralizar cadastro de clientes, pets, serviços, agenda e histórico de atendimentos.

**Objetivos:**
- Cadastrar **clientes (tutores)** e **pets** vinculados
- Gerenciar **serviços** e **pacotes promocionais**
- **Agendar** serviços com validação de conflito (pet e profissional)
- Registrar **atendimentos** com pagamento e desconto
- Consultar **histórico** e **ficha do pet**
- Oferecer **dashboard**, relatórios (CSV/PDF) e autenticação segura (JWT)
- Entregar MVP **funcionando** em ambiente local e Docker

---

## Slide 3 — Arquitetura física

```
┌─────────────┐     HTTP      ┌──────────────────┐     MongoDB Wire    ┌─────────────┐
│  Navegador  │ ────────────► │  Frontend React  │                     │             │
│  (usuário)  │               │  Vite :5173      │                     │  MongoDB    │
└─────────────┘               └────────┬─────────┘                     │  :27018     │
                                       │ proxy /api                      │             │
                                       ▼                                 │             │
                              ┌──────────────────┐ ◄──────────────────► └─────────────┘
                              │  Backend Spring  │
                              │  Boot :8080      │
                              └──────────────────┘
```

**Componentes:**
| Componente | Tecnologia | Porta |
|----------|------------|-------|
| Frontend SPA | React + TypeScript + Vite | 5173 |
| API REST | Java 17 + Spring Boot 3.5 | 8080 |
| Banco | MongoDB (Docker) | 27018 |

**Deploy:** `docker compose up` sobe MongoDB + API + frontend (nginx).

---

## Slide 4 — Arquitetura lógica

**Estilo:** monólito modular em camadas (backend) + SPA (frontend).

```
Frontend (React)
  Pages → Components → Context (Auth, Theme, Navigation)
         → api/client.ts → REST /api/*

Backend (Spring Boot)
  Controller → Service → Repository → MongoDB
  Security (JWT Filter) → DTOs ↔ Models
```

**Principais módulos de negócio:**
- Autenticação (`AuthController`, JWT)
- Clientes / Pets / Serviços / Pacotes
- Agendamentos + Atendimentos
- Relatórios + Notificações (WhatsApp link)
- Upload de fotos

---

## Slide 5 — Modelos de domínio (exemplos)

**Cliente:** nome, CPF, telefone, endereço  
**Pet:** nome, espécie, raça, idade, clienteId, observações clínicas  
**Serviço:** nome, descrição, preço, ativo  
**Pacote:** nome, servicoIds[], preço promocional  
**Agendamento:** petId, servicoId, dataHora, status, profissional  
**Atendimento:** petId, servicoId, observação, formaPagamento, desconto, pacoteId  
**Usuário:** username, senha (BCrypt), role (ADMIN | ATENDENTE)

**Relacionamentos:**
- Cliente **1:N** Pets  
- Pet **1:N** Agendamentos / Atendimentos  
- Pacote **N:N** Serviços (por IDs)

---

## Slide 6 — Sobre a arquitetura escolhida

**Por que monólito modular + SPA?**
- MVP acadêmico: entrega rápida, deploy simples, fácil demonstração
- Separação clara: UI no React, regras de negócio na API
- MongoDB: schema flexível, Docker em um comando, bom para protótipo

**Decisões documentadas (ADR):**
- MongoDB como banco principal
- JWT stateless (sem sessão no servidor)
- Soft delete em serviços (`ativo=false`)
- Evitar microserviços prematuros

**Trade-offs assumidos:**
- (+) Simplicidade operacional  
- (−) Escala horizontal exige evolução futura (cache, filas, etc.)

---

## Slide 7 — Demonstração da aplicação (roteiro ao vivo ~5 min)

1. **Login** — `atendente` / `petshop123`
2. **Dashboard** — métricas, export CSV/PDF
3. **Cadastro rápido** — wizard cliente + pet
4. **Agenda** — criar agendamento, calendário, lembrete WhatsApp
5. **Atendimento** — registrar com pacote/desconto
6. **Ficha do pet** — timeline agendamentos + atendimentos
7. **Pacotes** — combo banho + tosa com preço fixo
8. *(Opcional)* Tema escuro, sidebar recolhível, banner se API cair

---

## Slide 8 — Padrões de projeto aplicados

| Padrão | Onde |
|--------|------|
| **MVC / Camadas** | Controller → Service → Repository |
| **DTO** | Request/Response separados dos `@Document` |
| **Repository** | Spring Data MongoDB |
| **Filter Chain** | `JwtAuthFilter`, rate limit no login |
| **Provider (React Context)** | Auth, Theme, Navigation, Flash, ApiHealth |
| **Custom Hook** | `usePagedResource`, atalhos de teclado |
| **Strategy (validação)** | CPF, telefone, conflito de agenda |
| **Soft Delete** | Serviços e pacotes (`ativo=false`) |
| **Exception Handler global** | `ApiExceptionHandler` — erros JSON padronizados |

---

## Slide 9 — Banco de dados (MongoDB)

**Collections:**
- `clientes`, `pets`, `servicos`, `pacotes`
- `agendamentos`, `atendimentos`, `usuarios`

**Índices / regras:**
- Índice único: `{ petId, dataHora }` em agendamentos
- Validação de CPF e telefone no service layer
- Paginação server-side (`PageResponse`: content, totalPages, page, size)
- Busca textual com regex (`busca` query param)

**Auditoria:** campos `criadoPor`, `atualizadoPor` via `AuditableDocument`.

---

## Slide 10 — Qualidade, segurança e CI

- **JWT** + roles (`ADMIN` exclui registros sensíveis)
- **BCrypt** para senhas
- **Rate limit** no login (10 tentativas/min)
- **Testes:** JUnit (services), Vitest, Playwright (E2E login/navegação)
- **CI GitHub Actions:** `mvn test` + build frontend
- **Actuator** `/actuator/health` para monitoramento

---

## Slide 11 — Conclusão

- MVP completo e **funcionando** end-to-end
- Arquitetura **simples, documentada e extensível**
- Próximos passos: e-mail real, paginação em todas telas auxiliares, multi-unidade

**Repositório:** [URL do GitHub]  
**Obrigado! Perguntas?**

---

## Distribuição de tempo (~20 min)

| Bloco | Tempo |
|-------|-------|
| Contexto + objetivos | 3 min |
| Arquitetura física/lógica + modelos | 5 min |
| Padrões + banco | 4 min |
| **Demo ao vivo** | 6 min |
| Conclusão + perguntas | 2 min |
