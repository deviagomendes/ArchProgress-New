## Objetivo

Estabelecer a fundação técnica inicial do ArchProgress conforme a Fase 1 do PRD v1.4, preparando a aplicação Next.js para evoluir com autenticação, multi-tenancy, persistência, uploads e guardrails de segurança desde o início.

## Contexto

O ArchProgress será um SaaS B2B multi-tenant para escritórios de arquitetura e engenharia acompanharem projetos/obras como uma entidade operacional única. Antes de implementar módulos de produto como clientes, projetos, etapas, diário, pendências e portal do cliente, o código precisa ter uma base confiável com stack, estrutura de pastas, schema inicial, autenticação, storage e padrões de acesso a dados.

## Escopo

- Preparar a base Next.js App Router com TypeScript, Tailwind CSS, shadcn/ui e a identidade visual inicial do ArchProgress.
- Configurar ferramentas de qualidade: TypeScript estrito, ESLint, Prettier e aliases.
- Configurar Prisma com PostgreSQL/Neon e schema inicial de domínio.
- Configurar Better Auth como base única de autenticação.
- Configurar Vercel Blob como base para arquivos, imagens e anexos.
- Criar helpers centrais de sessão, tenant, permissões e acesso ao banco.
- Definir a estrutura modular inicial em `app/`, `features/`, `lib/`, `components/` e `prisma/`.

## Fora de escopo

- CRUD completo de clientes, projetos, etapas, diário, pendências e arquivos.
- Fluxos finais de convite interno ou convite de cliente.
- Portal do cliente completo.
- Dashboard operacional com métricas reais.
- Billing, CRM, financeiro, relatórios PDF, WhatsApp ou IA operacional.
- Row Level Security no PostgreSQL.
- Backend separado da aplicação Next.js.
- Separar Projeto e Obra em entidades diferentes.

## Why

A Fase 1 reduz risco técnico antes do desenvolvimento funcional, garantindo que autenticação, banco, storage, estrutura do projeto e isolamento multi-tenant tenham pontos centrais e testáveis. Essa base é necessária agora para evitar Prisma espalhado pela UI, `tenantId` vindo do cliente, acoplamento indevido com o template e retrabalho nas próximas fases.

## What Changes

- A aplicação passa a ter estrutura inicial alinhada ao PRD v1.4 e à stack definida.
- O branding inicial deixa de ser genérico do template e passa a representar o ArchProgress.
- Prisma é configurado com modelos iniciais de autenticação/domínio e preparação para migrações no Neon DB.
- Better Auth é configurado para gerenciar usuários, sessões, contas e verificações.
- Vercel Blob é configurado por meio de helpers de storage com validações iniciais.
- Helpers de contexto autenticado, tenant e permissões são criados para impedir que regras multi-tenant fiquem espalhadas.
- O acesso a dados de negócio passa a ter convenção de repositories/queries por domínio, filtrando por `tenantId`.

## Capabilities

### New Capabilities

- `technical-foundation`: Base técnica da aplicação, incluindo stack Next.js, organização modular, tooling, Prisma, Better Auth, Vercel Blob e helpers centrais.
- `multi-tenant-guardrails`: Regras e pontos centrais para resolver tenant no servidor, exigir contexto de aplicação e evitar vazamento cross-tenant no MVP sem RLS.

### Modified Capabilities

- Nenhuma. Não existem specs OpenSpec anteriores para modificar.

## Impact

- Código afetado: `app/`, `components/`, `features/`, `lib/`, `prisma/`, arquivos de configuração e variáveis de ambiente de exemplo.
- Dependências afetadas: Next.js, TypeScript, Tailwind CSS, shadcn/ui, Better Auth, Prisma, Neon/PostgreSQL, Vercel Blob e Zod.
- Sistemas afetados: autenticação, banco de dados, armazenamento de arquivos, resolução de sessão/tenant e convenções de acesso a dados.

## Impacto técnico

- Cria a base para Server Components, Server Actions e Route Handlers operarem com contexto autenticado seguro.
- Centraliza Prisma, autenticação, tenant, permissões e storage para reduzir duplicação e risco de bypass.
- Mantém compatibilidade com futura adoção de RLS sem adicioná-la ao MVP.
- Prepara o projeto para testes de isolamento cross-tenant nas fases seguintes.

## Impacto de negócio

- Permite iniciar o MVP sobre uma base alinhada ao posicionamento SaaS multi-tenant do produto.
- Reduz risco de vazamento de dados entre escritórios desde as primeiras features.
- Acelera as fases seguintes ao padronizar autenticação, permissões, banco e storage antes dos módulos funcionais.

## Riscos e decisões

- Decisão: não implementar RLS no MVP; o isolamento será feito por aplicação, repositories, contexto de tenant e testes.
- Decisão: não criar backend separado; a aplicação será fullstack em Next.js.
- Decisão: Better Auth será a única base de autenticação para usuários internos e clientes.
- Risco: queries Prisma diretas podem burlar filtros de tenant; mitigação por convenção de repositories, revisão e testes.
- Risco: cache do Next.js pode vazar dados se usado de forma global; mitigação por padrões seguros para dados autenticados e tenant-scoped.
