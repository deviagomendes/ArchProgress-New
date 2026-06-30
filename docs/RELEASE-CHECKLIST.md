# Checklist de Release MVP

Fonte de verdade do produto: `docs/ArchProgress-PRD-v1.4.md`.

## Antes do deploy

- Rodar `pnpm verify`.
- Rodar `pnpm prisma:generate`.
- Validar migrações localmente com `pnpm prisma:migrate:dev`.
- Conferir seed opcional com `pnpm prisma:seed` quando o ambiente precisar de dados demonstráveis.
- Validar manualmente o fluxo principal:
  - login interno;
  - criar projeto;
  - criar cliente convidado;
  - aceitar convite;
  - vincular cliente ao projeto;
  - criar etapa;
  - criar diário com visibilidade `CLIENT`;
  - criar arquivo com visibilidade `CLIENT`;
  - criar pendência bloqueante e resolver;
  - acessar o portal do cliente.

## Variáveis de ambiente

- `DATABASE_URL`
- `DIRECT_URL`, quando usado para migrations/Neon
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL`
- `NEXT_PUBLIC_APP_URL`
- `BLOB_READ_WRITE_TOKEN`

## Better Auth

- Conferir URL pública do app em `BETTER_AUTH_URL`.
- Conferir origins/callbacks do ambiente de preview e produção.
- Validar que login com convite redireciona para `/invite/{token}` antes de cair no destino final.

## Banco de dados

- Aplicar migrations em produção com `pnpm prisma:migrate:deploy`.
- Confirmar backfills das migrations:
  - `ProjectStatus.ACTIVE` antigo convertido para `IN_PROGRESS`;
  - convites com status/token hash;
  - `ClientProfile.email` preenchido;
  - vínculos críticos com `tenantId`.
- RLS continua fora do MVP; isolamento é por contexto, repositories, policies e testes.

## Arquivos

- Confirmar `BLOB_READ_WRITE_TOKEN`.
- Uploads continuam públicos no Blob no MVP.
- Listagem/acesso dentro do produto deve respeitar `visibility` e `tenantId`.

## Critérios de demo controlada

- `pnpm verify` verde.
- Admin não acessa dados de outro tenant.
- Membro só opera projetos onde participa.
- Cliente só vê projetos com `ClientProjectAccess`.
- Portal mobile revisado para diário, arquivos e pendências visíveis ao cliente.
