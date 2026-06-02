#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

echo "==> Subindo MongoDB (Docker)"
docker compose up -d mongodb

echo "==> Aguardando MongoDB..."
sleep 3

echo "==> Instalando dependências do frontend"
(cd frontend && npm install)

echo "==> Pronto!"
echo ""
echo "Em terminais separados:"
echo "  ./mvnw spring-boot:run"
echo "  cd frontend && npm run dev"
echo ""
echo "Login padrão: atendente / petshop123"
echo "Admin:        admin / admin123"
