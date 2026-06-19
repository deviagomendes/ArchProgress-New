## Context

O ArchProgress inicia como uma aplicação fullstack em Next.js App Router, baseada visualmente no template `next-shadcn-admin-dashboard-baseui`, mas com domínio próprio de SaaS B2B multi-tenant para acompanhamento de projetos/obras. A Fase 1 precisa transformar a base inicial em uma fundação técnica confiável antes de criar módulos funcionais.

As principais restrições são: não criar backend separado, não implementar RLS no MVP, não separar Projeto e Obra, usar Better Auth como autenticação única, usar Prisma com PostgreSQL/Neon, armazenar anexos no Vercel Blob e manter `tenantId` como guardrail obrigatório em entidades de negócio.

## Goals / Non-Goals

**Goals:**

- Organizar a aplicação em camadas claras: `app/`, `features/`, `components/`, `lib/` e `prisma/`.
- Configurar tooling base com TypeScript estrito, aliases, lint/format e padrões de projeto.
- Configurar Prisma para PostgreSQL/Neon com schema inicial de autenticação e domínio.
- Configurar Better Auth para gerenciar usuários, sessões, contas e verificações.
- Criar modelos iniciais de domínio para tenant, membership, client profile, invitation e demais entidades estruturais necessárias ao MVP.
- Criar helpers centrais para banco, autenticação, sessão, tenant, permissões e storage.
- Estabelecer o padrão de repositories/queries por domínio para impedir Prisma direto em UI e actions soltas.
- Preparar validações e testes iniciais que reforcem isolamento multi-tenant por aplicação.

**Non-Goals:**

- Implementar CRUD completo dos módulos de produto.
- Implementar fluxos finais de convite, aceite e reset além da base técnica necessária.
- Implementar portal do cliente completo.
- Implementar RLS, policies no banco ou `SET LOCAL app.tenant_id`.
- Criar backend separado ou API independente fora do Next.js.
- Resolver billing, CRM, financeiro, relatórios, notificações avançadas ou WhatsApp.

## Decisions

### 1. Aplicação fullstack em Next.js App Router

Usar Next.js App Router como única aplicação backend/frontend do MVP. Server Components, Server Actions e Route Handlers serão usados conforme a necessidade de cada módulo.

Alternativa considerada: backend separado. Rejeitada porque aumenta complexidade operacional, duplicação de autenticação e esforço de integração para o MVP.

### 2. Organização por features e bibliotecas centrais

O código de produto será organizado por domínio em `features/<domain>/`, enquanto integrações e primitives compartilhadas ficam em `lib/`.

Estrutura esperada:

- `features/auth/`
- `features/tenants/`
- `features/clients/`
- `features/projects/`
- `features/stages/`
- `features/diary/`
- `features/issues/`
- `features/files/`
- `features/portal/`
- `lib/auth/`
- `lib/db/`
- `lib/tenant/`
- `lib/permissions/`
- `lib/storage/`
- `lib/validations/`

Alternativa considerada: concentrar tudo em `lib/` ou `app/`. Rejeitada por dificultar evolução modular e revisão de guardrails por domínio.

### 3. Better Auth como única camada de autenticação

Better Auth será responsável por usuários, sessões, contas e verificações. A separação entre usuário interno e cliente será feita por `Membership` e `ClientProfile`, não por sistemas paralelos de senha.

Alternativa considerada: criar autenticação própria para clientes. Rejeitada porque duplica credenciais, reset de senha e sessão.

### 4. Prisma centralizado e repositories por domínio

O Prisma Client será inicializado em `lib/db` e usado por repositories/queries de domínio. Componentes React e páginas não devem chamar Prisma diretamente.

Alternativa considerada: usar Prisma diretamente em Server Components. Rejeitada porque facilita bypass de `tenantId`, mistura lógica de negócio com UI e aumenta risco de vazamento cross-tenant.

### 5. Multi-tenancy por aplicação, sem RLS no MVP

Cada tabela de negócio terá `tenantId` obrigatório. O tenant ativo será resolvido no servidor a partir da sessão e do vínculo ativo do usuário. Queries de negócio devem receber um `AppContext` e filtrar por `tenantId`.

Alternativa considerada: RLS desde o MVP. Rejeitada porque adiciona complexidade operacional com Prisma/Neon/Next.js e pode gerar falsa segurança se o contexto de banco não for aplicado de modo consistente.

### 6. Storage encapsulado para Vercel Blob

Uploads e metadados de arquivo serão mediados por helpers em `lib/storage` e por repositories de `features/files`. O servidor deve validar sessão, tenant, projeto, MIME type, tamanho e visibilidade antes de persistir metadados.

Alternativa considerada: upload direto sem camada própria. Rejeitada por dificultar validação de tenant, auditoria e controle de visibilidade.

### 7. Branding inicial sem redesenhar o produto inteiro

Na fundação, o template deve receber marca, nomenclatura, rotas e shell visual inicial do ArchProgress, preservando componentes shadcn/ui e consistência visual. Refinamentos profundos de UX ficam para fases funcionais.

Alternativa considerada: redesenho completo antes da base técnica. Rejeitada porque atrasaria autenticação, banco e guardrails.

## Risks / Trade-offs

- [Risco] Queries Prisma diretas podem surgir fora dos repositories → Mitigação: criar convenção explícita, exemplos por domínio, revisão e teste/grep para usos indevidos.
- [Risco] Sem RLS, o isolamento depende de disciplina da aplicação → Mitigação: `tenantId` obrigatório, `AppContext`, repositories centralizados, testes cross-tenant e proibição de `tenantId` vindo do cliente.
- [Risco] Better Auth pode exigir ajustes de schema conforme versão usada → Mitigação: manter tabelas core de auth alinhadas ao gerador/documentação da lib e manter domínio do produto em tabelas próprias.
- [Risco] Cache do Next.js pode vazar dados autenticados → Mitigação: evitar cache global para dados tenant-scoped e usar padrões explícitos de leitura dinâmica quando houver sessão.
- [Risco] O template pode trazer rotas/componentes genéricos demais → Mitigação: limpar ou adaptar apenas o necessário na Fase 1, preservando base visual e removendo dependências de domínio antigo.

## Migration Plan

1. Preparar ou limpar a base do template, mantendo shadcn/ui, Tailwind e shell visual útil.
2. Configurar TypeScript, aliases, lint, format e arquivos de ambiente de exemplo.
3. Instalar/configurar Prisma e criar `prisma/schema.prisma` com provider PostgreSQL.
4. Integrar Better Auth e alinhar schema/tabelas core de autenticação.
5. Adicionar modelos iniciais de domínio com `tenantId` obrigatório onde aplicável.
6. Criar helpers em `lib/db`, `lib/auth`, `lib/tenant`, `lib/permissions`, `lib/storage` e `lib/validations`.
7. Criar estrutura inicial de `features/` com repositories/queries placeholders quando necessário.
8. Configurar Vercel Blob via env e helpers, sem implementar UI final de upload.
9. Rodar geração Prisma, lint/typecheck e testes iniciais disponíveis.

Rollback: como a mudança é fundacional e inicial, rollback é feito revertendo o change antes de fases dependentes. Após módulos funcionais dependerem da base, mudanças devem ser migradas incrementalmente.

## Open Questions

- Qual versão exata do template será usada como ponto de partida caso o repositório atual ainda não contenha sua base final?
- O ambiente local usará Neon direto desde o início ou um PostgreSQL local compatível para desenvolvimento?
- O envio real de e-mails de convite será integrado nesta fundação ou apenas preparado para fase de auth/multi-tenant?
