# Guardrails de Acesso ao Banco de Dados

## Regra Fundamental

**Prisma Client NUNCA deve ser usado diretamente em:**

- Componentes React (Server Components, Client Components)
- Páginas (`app/`)
- Server Actions soltas (fora de `features/<domínio>/actions`)
- Route Handlers (fora de `lib/` ou `features/`)
- Qualquer código no lado do cliente

## Onde Usar Prisma

| Local | Permitido? |
|-------|-----------|
| `src/lib/db/index.ts` (singleton) | ✅ Sim |
| `src/lib/tenant/queries.ts` | ✅ Sim |
| `src/features/<domínio>/queries/` | ✅ Sim |
| `src/features/<domínio>/repository/` | ✅ Sim |
| `src/lib/storage/` (apenas para FileAsset) | ✅ Sim |
| `prisma/seed.ts` | ✅ Sim |
| Componentes React | ❌ Não |
| Server Actions soltas | ❌ Não (use repository) |

## Convenção

1. Toda operação de leitura de dados de negócio recebe `AppContext` e filtra por `tenantId`.
2. Toda operação de escrita passa por um repository em `features/<domínio>/repository/`.
3. O contexto de tenant é sempre resolvido no servidor (`resolveInternalContext()` ou `resolvePortalContext()`).
4. `tenantId` vindo do frontend é ignorado como autoridade.

## Verificação

```bash
# Buscar usos diretos de prisma fora dos locais permitidos
grep -r "prisma\." src/app/ --include="*.ts" --include="*.tsx"
grep -r "prisma\." src/components/ --include="*.ts" --include="*.tsx"
```
