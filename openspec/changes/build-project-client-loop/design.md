## Context

O ArchProgress já possui a fundação técnica para autenticação, multi-tenancy, permissões, Prisma e storage. O domínio central também já está modelado no Prisma com entidades como `Project`, `ClientProfile`, `ClientProjectAccess`, `Stage` e `Membership`.

O estado atual, porém, ainda não entrega o ciclo principal de produto. As páginas do dashboard para clientes, etapas, diário e pendências são placeholders, e os módulos em `src/features/*` ainda não possuem implementação suficiente para um fluxo real. Esta mudança deve usar a fundação existente para entregar a primeira experiência ponta-a-ponta.

Stakeholders principais:

- Escritório interno: precisa cadastrar e acompanhar projetos/obras.
- Cliente: precisa visualizar o andamento dos projetos aos quais foi vinculado.
- Sistema: precisa preservar isolamento por tenant e acesso por perfil sem depender de RLS no MVP.

## Goals / Non-Goals

**Goals:**

- Entregar um fluxo mínimo utilizável: projeto, cliente, vínculo, etapas e portal.
- Manter acesso a dados centralizado em repositories/services por domínio.
- Garantir que todo acesso interno use contexto interno resolvido no servidor.
- Garantir que todo acesso do portal use contexto de cliente resolvido no servidor.
- Implementar telas reais, limpas e responsivas para o loop principal.
- Criar testes que cubram isolamento multi-tenant, autorização de papéis e acesso do cliente por vínculo explícito.

**Non-Goals:**

- Implementar convites completos por e-mail.
- Implementar diário de obra, pendências ou arquivos.
- Criar dashboard analítico avançado.
- Criar backend separado, RLS ou autenticação paralela para clientes.
- Fazer progresso ponderado por peso de etapa.
- Resolver todos os fluxos administrativos futuros de usuários internos.

## Decisions

### 1. Implementar por fatia vertical, não por camada isolada

A mudança será organizada em torno do loop de produto:

```text
Projeto → Cliente → Vínculo → Etapas → Portal
```

Racional: construir apenas CRUDs isolados atrasaria a validação do valor central. A fatia vertical permite verificar se o sistema realmente entrega transparência para o cliente.

Alternativa considerada: implementar primeiro todos os CRUDs internos. Rejeitada porque geraria mais superfície antes de validar o portal e o vínculo com o cliente.

### 2. Usar models Prisma existentes sempre que possível

A implementação deve partir dos models já existentes em `prisma/schema.prisma`: `Project`, `ClientProfile`, `ClientProjectAccess` e `Stage`.

Racional: a mudança anterior estabeleceu a fundação e o domínio já prevê este loop. Alterações de schema só devem ocorrer se for encontrada uma lacuna bloqueante.

Alternativa considerada: redesenhar models para a primeira experiência. Rejeitada para evitar retrabalho e manter a continuidade da fundação.

### 3. Separar acesso interno e acesso do portal por contexto

Operações administrativas devem usar `resolveInternalContext()` e exigir `Membership` ativa. Operações do portal devem usar `resolvePortalContext()` e exigir `ClientProfile` ativo.

Racional: o usuário do Better Auth é comum, mas o domínio de acesso é diferente. Essa separação evita que clientes acessem áreas administrativas ou que usuários internos leiam dados fora do tenant.

Alternativa considerada: usar um helper genérico de sessão para tudo. Rejeitada porque enfraquece a fronteira entre admin e portal.

### 4. Portal deve consultar projetos por `ClientProjectAccess`

O portal não deve listar projetos por `tenantId` apenas. Deve filtrar por vínculo explícito entre `ClientProfile` e `Project`.

Racional: cliente só pode ver projetos aos quais foi vinculado. `tenantId` é necessário, mas não suficiente.

Alternativa considerada: permitir que cliente veja todos os projetos do tenant. Rejeitada por violar privacidade e regra de negócio.

### 5. Progresso inicial será simples e derivado de etapas

No MVP desta fatia, o progresso do projeto deve ser calculado a partir das etapas com uma regra simples. A forma preferida é média dos campos de progresso das etapas, quando disponíveis, ou derivação por status se o schema atual assim favorecer.

Racional: progresso ponderado aumenta complexidade antes da validação. O objetivo agora é tornar o andamento visível e compreensível.

Alternativa considerada: progresso ponderado por peso da etapa. Rejeitada para esta mudança e mantida como evolução futura.

### 6. Server Actions para mutações e repositories/services para dados

Mutações de criação e atualização devem ser expostas por Server Actions validadas com Zod. Queries e writes Prisma ficam em repositories/services por domínio.

Racional: combina bem com Next.js App Router e mantém regra de negócio fora de componentes React.

Alternativa considerada: Route Handlers para todas as operações internas. Rejeitada como padrão principal nesta mudança por adicionar cerimônia sem necessidade no MVP.

### 7. UI interna densa; portal mais visual e simples

O dashboard interno pode priorizar tabelas, formulários e ações rápidas. O portal deve ser mais simples, visual e orientado a leitura: cards de projeto, status, progresso e etapas.

Racional: escritórios precisam operar; clientes precisam entender. São experiências com densidades diferentes.

Alternativa considerada: reutilizar a mesma UI para admin e cliente. Rejeitada porque enfraquece a experiência do portal.

## Risks / Trade-offs

- **Vazamento de dados entre tenants ou clientes** → Mitigar com repositories que exigem `tenantId`, testes de isolamento e filtro obrigatório por `ClientProjectAccess` no portal.
- **Escopo crescer para diário, arquivos e issues** → Mitigar mantendo essas features explicitamente fora do escopo desta mudança.
- **CRUD genérico demais para validar valor** → Mitigar estruturando telas em torno do detalhe do projeto e da visão do cliente.
- **UX do portal ficar pobre por reaproveitamento excessivo do admin** → Mitigar criando componentes de apresentação específicos para portal, ainda usando shadcn/ui como base.
- **Cálculo de progresso não representar todos os casos reais** → Aceitar como trade-off do MVP; manter regra simples e testável.

## Migration Plan

Não há migração de dados planejada. A mudança deve usar o schema existente.

Plano de implantação:

1. Implementar repositories/services e ações por domínio.
2. Implementar telas internas de projetos, clientes e etapas.
3. Implementar portal mínimo do cliente.
4. Adicionar testes de autorização e isolamento.
5. Validar lint, types e testes.

Rollback: como a mudança adiciona funcionalidades novas e não remove comportamento existente, rollback pode ser feito revertendo os commits da mudança. Se alguma migração de schema se tornar necessária, ela deve ter plano de rollback próprio antes da implementação.

## Open Questions

- O portal mínimo deve usar uma rota pública com slug/tenant ou apenas rotas autenticadas por sessão do cliente?
- O cliente será criado já com usuário Better Auth nesta fatia ou apenas como `ClientProfile` vinculado a um usuário existente/semeado?
- Qual regra exata do schema atual para progresso de etapa: campo numérico direto, derivação por status, ou ambos?
- A listagem de projetos para colaboradores não-admin deve filtrar por `ProjectMember` já nesta mudança ou somente admins serão considerados no fluxo inicial?
