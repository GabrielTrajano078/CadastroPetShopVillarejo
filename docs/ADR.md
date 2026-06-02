# Architecture Decision Records (ADR)

## ADR-001 — MongoDB como banco principal

**Contexto:** MVP de cadastro com relacionamentos simples (cliente → pets → agendamentos).

**Decisão:** MongoDB com Spring Data.

**Motivo:** Modelo flexível, setup rápido com Docker, adequado para protótipo acadêmico e evolução de schema.

## ADR-002 — Autenticação JWT stateless

**Decisão:** Spring Security + JWT sem sessão servidor.

**Motivo:** API REST consumida por SPA; escalável e padrão de mercado.

## ADR-003 — Monólito modular

**Decisão:** Um deploy Spring Boot com camadas Controller → Service → Repository.

**Motivo:** Simplicidade operacional para MVP; evita complexidade de microserviços prematura.

## ADR-004 — Soft delete em serviços

**Decisão:** Campo `ativo=false` em vez de remoção física.

**Motivo:** Preservar histórico de atendimentos vinculados a serviços antigos.
