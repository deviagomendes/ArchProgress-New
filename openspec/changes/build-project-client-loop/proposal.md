## Objetivo

Construir a primeira fatia vertical utilizável do ArchProgress: o ciclo Projeto → Cliente → Etapas → Portal. Esta mudança deve transformar a fundação técnica já concluída em uma experiência mínima de produto, onde um escritório consegue cadastrar uma obra/projeto, vincular um cliente, organizar etapas e permitir que o cliente acompanhe o progresso pelo portal.

## Contexto

A fundação técnica do sistema já está estabelecida: autenticação, multi-tenancy, permissões, Prisma, storage e guardrails principais existem. Porém, as features de produto ainda estão majoritariamente em estado de scaffold: páginas do dashboard são placeholders, módulos de clientes/etapas/portal não possuem implementação real e o usuário ainda não consegue completar um fluxo de valor ponta-a-ponta.

O próximo passo deve validar o valor central do ArchProgress: dar transparência ao cliente sobre a execução de projetos/obras sem perder o controle interno do escritório.

## Why

Sem uma fatia vertical de produto, a aplicação permanece tecnicamente preparada, mas não demonstrável nem validável com usuários. Esta mudança cria o menor ciclo funcional que expressa a proposta principal do sistema: acompanhamento interno de projetos com visibilidade controlada para o cliente.

## What Changes

- Adiciona gestão inicial de projetos no dashboard interno: listagem, criação e visualização de detalhes.
- Adiciona gestão inicial de clientes: cadastro/listagem e vínculo entre cliente e projeto.
- Adiciona gestão inicial de etapas do projeto: criação/listagem, status e progresso simples.
- Adiciona portal mínimo do cliente para visualização dos projetos vinculados e suas etapas.
- Usa os guardrails multi-tenant e de autorização existentes em todas as operações de negócio.
- Mantém textos de interface em português do Brasil e código em inglês.
- Não altera a decisão de domínio: projeto e obra continuam sendo uma única entidade.

## Escopo

Esta mudança cobre o primeiro loop utilizável:

1. Usuário interno autenticado acessa o dashboard.
2. Admin cria um projeto/obra.
3. Admin cadastra ou seleciona um cliente.
4. Admin vincula o cliente ao projeto.
5. Usuário interno cria etapas e atualiza status/progresso.
6. Cliente autenticado acessa o portal.
7. Cliente vê somente projetos vinculados ao seu perfil, com informações básicas e etapas.

## Fora de escopo

- Convites completos por e-mail.
- Upload e gestão de arquivos/anexos.
- Diário de obra.
- Pendências/issues.
- Dashboard analítico com métricas agregadas.
- Comentários, notificações ou colaboração em tempo real.
- RLS no banco de dados.
- Backend separado do Next.js.
- Separar Projeto e Obra em entidades diferentes.
- Progresso ponderado por peso de etapa.

## Capabilities

### New Capabilities

- `projects`: criação, listagem e visualização inicial de projetos/obras no contexto do tenant.
- `clients`: cadastro/listagem inicial de clientes e vínculo explícito de clientes a projetos.
- `stages`: criação/listagem de etapas de projeto e controle simples de status/progresso.
- `client-portal`: portal mínimo para clientes visualizarem somente projetos vinculados e suas etapas.

### Modified Capabilities

- Nenhuma capacidade existente terá requisitos alterados nesta mudança. As capacidades `technical-foundation` e `multi-tenant-guardrails` serão usadas como base, sem mudança de contrato.

## Impacto técnico

- Criação de repositories/services/actions por domínio em `src/features/projects`, `src/features/clients`, `src/features/stages` e `src/features/portal`.
- Implementação de páginas reais em rotas do dashboard hoje placeholder.
- Implementação de rotas/páginas iniciais do portal do cliente.
- Uso obrigatório de `resolveInternalContext()` para operações internas e `resolvePortalContext()` para portal.
- Validação de inputs com Zod antes de operações de escrita.
- Queries Prisma centralizadas em repositories/services e sempre filtradas por `tenantId`.
- Testes para isolamento multi-tenant, autorização interna e acesso do cliente somente aos projetos vinculados.

## Impacto de negócio

- Permite demonstrar o valor central do produto pela primeira vez.
- Cria uma base de feedback para validar a experiência de transparência com clientes.
- Ajuda a priorizar módulos futuros com dados reais de uso: diário, pendências, arquivos e dashboard.
- Reduz o risco de construir módulos periféricos antes de validar o loop essencial.

## Impact

- Áreas afetadas: `src/app/(main)/dashboard/*`, futuras rotas de portal, `src/features/projects`, `src/features/clients`, `src/features/stages`, `src/features/portal`, testes unitários/integrados e possivelmente seeds.
- APIs/backend: Server Actions e repositories/services por domínio; não há novo backend separado.
- Banco: usa modelos Prisma existentes; mudanças de schema devem ser evitadas, salvo se surgir uma lacuna indispensável durante a implementação.
- Segurança: todas as operações devem preservar isolamento por tenant e autorização por perfil.

## Riscos e decisões

- **Risco:** tentar construir muitos módulos de uma vez. **Decisão:** limitar a mudança ao loop mínimo Projeto → Cliente → Etapas → Portal.
- **Risco:** portal vazar dados entre clientes ou tenants. **Decisão:** portal deve resolver contexto pelo servidor e filtrar por `ClientProjectAccess` e `tenantId`.
- **Risco:** progresso ficar sofisticado cedo demais. **Decisão:** usar cálculo simples baseado nas etapas; progresso ponderado fica fora do escopo.
- **Risco:** telas virarem CRUD genérico sem valor de produto. **Decisão:** organizar a experiência em torno do detalhe do projeto e da visibilidade do cliente.
