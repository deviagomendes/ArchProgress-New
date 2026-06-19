# ArchProgress — Product Requirements Document (PRD)

**Versão:** 1.4 — MVP  
**Data:** Junho 2026  
**Stack:** Next.js · TypeScript · Tailwind CSS · shadcn/ui · Base UI · Better Auth · Prisma · Neon DB · Vercel Blob  
**Base inicial de UI:** `arhamkhnz/next-shadcn-admin-dashboard-baseui`  
**Modelo:** SaaS B2B multi-tenant para acompanhamento de projetos e obras

> **Nota de versão:** esta versão substitui a arquitetura anterior baseada em Bun, Elysia, oRPC, TanStack Router e Drizzle por uma arquitetura fullstack em **Next.js**, usando o template `next-shadcn-admin-dashboard-baseui` como estrutura inicial, **Better Auth** para autenticação, **Prisma** como ORM, **Neon DB** como PostgreSQL serverless e **Vercel Blob** para imagens/anexos. A partir da v1.4, o MVP **não implementa RLS no banco**; o isolamento multi-tenant será garantido por guardrails obrigatórias na aplicação, repositories Prisma centralizados, validações de permissão e testes automatizados contra vazamento cross-tenant.

---

## Sumário

1. [Visão Geral](#1-visão-geral)
2. [Problema que o Produto Resolve](#2-problema-que-o-produto-resolve)
3. [Proposta de Valor](#3-proposta-de-valor)
4. [Decisões de Produto e Negócio](#4-decisões-de-produto-e-negócio)
5. [Modelo SaaS e Multi-Tenancy](#5-modelo-saas-e-multi-tenancy)
6. [Perfis de Acesso](#6-perfis-de-acesso)
7. [Fluxos de Onboarding e Convite](#7-fluxos-de-onboarding-e-convite)
8. [Módulos do Sistema](#8-módulos-do-sistema)
9. [Portal do Cliente](#9-portal-do-cliente)
10. [Modelo de Dados](#10-modelo-de-dados)
11. [Autenticação com Better Auth](#11-autenticação-com-better-auth)
12. [Arquitetura Técnica](#12-arquitetura-técnica)
13. [Estrutura do Projeto](#13-estrutura-do-projeto)
14. [Rotas da Aplicação](#14-rotas-da-aplicação)
15. [API e Server Actions](#15-api-e-server-actions)
16. [Regras de Negócio](#16-regras-de-negócio)
17. [Arquivos, Imagens e Anexos](#17-arquivos-imagens-e-anexos)
18. [Segurança e Isolamento de Dados](#18-segurança-e-isolamento-de-dados)
19. [Requisitos Não-Funcionais](#19-requisitos-não-funcionais)
20. [Escopo do MVP](#20-escopo-do-mvp)
21. [Sequência de Desenvolvimento Recomendada](#21-sequência-de-desenvolvimento-recomendada)
22. [Pontos de Atenção Corrigidos Nesta Versão](#22-pontos-de-atenção-corrigidos-nesta-versão)

---

## 1. Visão Geral

O **ArchProgress** é uma plataforma SaaS para escritórios de arquitetura e engenharia acompanharem a execução de projetos e obras com mais clareza, organização e transparência para o cliente.

A plataforma centraliza o acompanhamento de projeto, etapas, diário de obra, pendências, arquivos, imagens e status de execução. O cliente acompanha tudo em um **Portal do Cliente** separado, visual e simples, reduzindo dependência de WhatsApp, ligações e atualizações manuais.

O produto parte de uma decisão importante: **Projeto e Obra são tratados como uma única entidade operacional**. Não existe um módulo separado de “obra” nem uma ação de “converter projeto em obra”. Ao cadastrar um projeto, ele já pode conter briefing, anexos, etapas, progresso, equipe, pendências e diário.

### Posicionamento

| Item | Definição |
|---|---|
| Categoria | SaaS B2B — Gestão de execução e acompanhamento de obras |
| Público-alvo | Arquitetos, escritórios de arquitetura, engenharia e pequenas construtoras |
| Versão | MVP 1.3 |
| Momento de uso | Após a venda/contratação, quando o projeto precisa ser acompanhado até a entrega |
| Diferencial | Portal do cliente + timeline de execução + comunicação centralizada |

### O que o produto NÃO é no MVP

- Não é CRM.
- Não é ERP financeiro.
- Não é sistema de orçamento completo.
- Não é sistema de contratos/propostas.
- Não é ferramenta genérica de gerenciamento de tarefas.
- Não substitui ferramentas técnicas como AutoCAD, Revit, SketchUp ou BIM.

---

## 2. Problema que o Produto Resolve

A maior dor de muitos escritórios não está apenas em vender o projeto, mas em manter a execução organizada e o cliente informado.

Problemas recorrentes:

- Projeto sem controle real de andamento.
- Cliente pedindo atualização por WhatsApp.
- Fotos e arquivos espalhados em conversas.
- Falta de histórico sobre decisões, problemas e visitas.
- Equipe sem clareza sobre etapas e pendências.
- Dificuldade em mostrar profissionalismo durante a execução.
- Retrabalho por comunicação descentralizada.
- Ausência de portal simples para o cliente visualizar progresso.

---

## 3. Proposta de Valor

A transformação central do ArchProgress é:

```txt
Projeto como “caixa preta” → Projeto como timeline controlada, visível e rastreável
```

Benefícios principais:

- Mais clareza para a equipe interna.
- Mais confiança para o cliente.
- Menos follow-up manual via WhatsApp.
- Histórico organizado de execução.
- Padronização de etapas e atualizações.
- Mais percepção de profissionalismo para o escritório.

Fluxo principal:

```txt
Projeto cadastrado
  → briefing e arquivos anexados
  → etapas estruturadas
  → equipe registra progresso, diário e pendências
  → cliente acompanha pelo portal
```

---

## 4. Decisões de Produto e Negócio

### 4.1 Projeto e obra são uma única entidade

O sistema não terá uma tabela ou módulo separado chamado `obras` no MVP. A entidade `Project` representa tanto o projeto quanto sua execução.

Justificativa:

- Escritórios pequenos/médios não querem duplicar cadastro.
- “Converter projeto em obra” adiciona uma etapa artificial.
- O mesmo registro precisa conter briefing, execução, anexos, timeline e progresso.
- O cliente entende melhor quando tudo está em uma linha de acompanhamento.

### 4.2 O produto começa após a venda

O ArchProgress não resolve prospecção, funil comercial, emissão de proposta ou contrato. Ele começa quando já existe um cliente/projeto a ser executado ou acompanhado.

### 4.3 Cliente é leitor no MVP

No MVP, o cliente acessa o portal para acompanhar. Ele não edita, aprova, comenta ou envia arquivos. Essas ações ficam para fases futuras.

### 4.4 Convite obrigatório

Clientes e colaboradores entram por convite. Não haverá cadastro público aberto no MVP.

### 4.5 Multi-tenant desde o início

Mesmo no MVP, o produto será construído como SaaS multi-tenant. Cada escritório é um tenant isolado, com seus próprios usuários, clientes, projetos e arquivos.

---

## 5. Modelo SaaS e Multi-Tenancy

Cada escritório cadastrado no ArchProgress é um **tenant**.

```txt
Tenant A — Escritório Silva
├── Usuários internos
├── Clientes
├── Projetos
├── Etapas
├── Diário
├── Pendências
└── Arquivos

Tenant B — Studio Forma
├── Usuários internos
├── Clientes
├── Projetos
├── Etapas
├── Diário
├── Pendências
└── Arquivos
```

### 5.1 Regra universal de tenant

Toda entidade de negócio deve possuir `tenantId` obrigatório.

Entidades afetadas:

- `Membership`
- `ClientProfile`
- `Project`
- `ProjectMember`
- `ClientProjectAccess`
- `Stage`
- `StageChecklistItem`
- `DiaryEntry`
- `FileAsset`
- `Issue`
- `AuditLog`

### 5.2 Identificação do tenant

No MVP, o tenant será resolvido a partir da sessão autenticada.

Estratégias previstas:

1. **MVP:** usuário logado possui vínculo ativo com um tenant via `Membership`.
2. **Futuro:** subdomínio por escritório, como `studioforma.archprogress.com`.
3. **Futuro:** seleção de tenant para usuários que participam de mais de um escritório.

O cliente nunca envia `tenantId` no body da request como fonte de verdade. O backend sempre deriva o tenant a partir da sessão.

### 5.3 Isolamento por aplicação no MVP

No MVP, o isolamento multi-tenant será feito na camada de aplicação, usando `tenantId` obrigatório nas entidades de negócio e em todas as queries Prisma.

Como será usado Prisma, todo acesso a dados deve passar por helpers/repositories que aplicam obrigatoriamente `tenantId` no `where` das consultas.

Exemplo conceitual:

```ts
await prisma.project.findMany({
  where: {
    tenantId: ctx.tenantId,
  },
})
```

### 5.4 Decisão: sem RLS no MVP

O MVP **não implementará Row Level Security (RLS)** no PostgreSQL/Neon.

Motivo: com Next.js App Router + Prisma + Neon, aplicar RLS corretamente exigiria garantir contexto de sessão do banco em todas as operações, normalmente via transações e variáveis como `SET LOCAL app.tenant_id`. Isso adiciona complexidade cedo demais e pode gerar falsa sensação de segurança se alguma query ficar fora do padrão.

Decisão do MVP:

- Não criar policies RLS no banco.
- Não depender de `SET LOCAL app.tenant_id`.
- Não usar `tenantId` vindo do frontend como fonte de verdade.
- Aplicar isolamento multi-tenant por sessão, repositories Prisma e testes.
- Manter o schema compatível com uma possível adoção futura de RLS, preservando `tenantId` obrigatório em todas as tabelas de negócio.

### 5.5 Guardrails obrigatórias de multi-tenancy

Para compensar a ausência de RLS no MVP, estas guardrails são obrigatórias:

1. **`tenantId` obrigatório em toda tabela de negócio.** Tabelas core do Better Auth podem seguir o schema próprio da lib, mas as tabelas do domínio do ArchProgress devem carregar `tenantId`.
2. **`tenantId` nunca vem do cliente.** O backend resolve o tenant pela sessão autenticada e pelo vínculo ativo em `Membership` ou `ClientProfile`.
3. **Prisma não deve ser usado diretamente em componentes ou actions soltas.** O acesso ao banco deve passar por repositories/queries centralizadas por domínio.
4. **Toda função de repository recebe contexto de tenant.** Exemplo: `ctx.tenantId`, `ctx.userId`, `ctx.role` e, quando aplicável, `ctx.clientProfileId`.
5. **Toda query de entidade de negócio filtra por `tenantId`.** Isso vale para `findMany`, `findFirst`, `update`, `delete`, agregações e relações aninhadas.
6. **Rotas administrativas exigem `Membership` ativa.** Admin vê tudo do tenant; member vê apenas projetos onde participa.
7. **Rotas do portal exigem `ClientProfile` ativo.** Cliente só vê projetos vinculados em `ClientProjectAccess`.
8. **Server Components e Server Actions usam funções centralizadas.** Não deve haver query Prisma espalhada na UI.
9. **Testes cross-tenant são obrigatórios.** O CI deve cobrir tentativas de leitura, escrita, upload e acesso indevido entre tenants.
10. **Cache do Next.js deve ser tratado com cuidado.** Dados de tenant não podem usar cache global compartilhado sem chave por tenant/usuário.

---

## 6. Perfis de Acesso

### 6.1 Owner/Admin do escritório

Permissões:

- Acessa todo o painel administrativo do tenant.
- Gerencia usuários internos.
- Cadastra clientes.
- Cria, edita e exclui projetos.
- Vincula clientes a projetos.
- Vincula membros internos a projetos.
- Gerencia etapas, diário, pendências e arquivos.
- Pode revogar acessos.

### 6.2 Usuário interno / colaborador

Permissões:

- Acessa apenas projetos onde é membro.
- Visualiza detalhes dos projetos vinculados.
- Atualiza etapas.
- Cria entradas no diário.
- Faz upload de fotos/arquivos.
- Cria e atualiza pendências.

Restrições:

- Não cria/exclui projetos.
- Não gerencia usuários.
- Não gerencia tenants.
- Não acessa projetos fora da sua participação.

### 6.3 Cliente

Permissões:

- Acessa apenas o Portal do Cliente.
- Visualiza projetos vinculados explicitamente ao seu perfil.
- Visualiza etapas, progresso, arquivos liberados, diário público e pendências públicas.

Restrições:

- Não acessa painel administrativo.
- Não edita dados no MVP.
- Não visualiza registros internos.
- Não visualiza dados de outros clientes.

---

## 7. Fluxos de Onboarding e Convite

### 7.1 Criação do primeiro escritório

Fluxo do MVP:

```txt
1. Usuário cria conta ou aceita convite inicial.
2. Sistema cria um Tenant.
3. Sistema cria Membership do usuário como owner/admin.
4. Usuário entra no dashboard administrativo.
```

No MVP privado, a criação do primeiro tenant pode ser feita manualmente pelo mantenedor do sistema.

### 7.2 Convite de usuário interno

```txt
1. Admin acessa Configurações > Usuários.
2. Preenche nome, e-mail e role.
3. Sistema cria convite com token único e TTL.
4. Usuário recebe link por e-mail.
5. Usuário define senha ou entra pelo fluxo do Better Auth.
6. Sistema cria Membership no tenant.
7. Usuário passa a acessar o painel interno.
```

Status do convite:

- `pending`
- `accepted`
- `expired`
- `revoked`

### 7.3 Convite de cliente

```txt
1. Admin cadastra cliente.
2. Admin vincula cliente a um ou mais projetos.
3. Sistema cria convite com token único e TTL.
4. Cliente recebe link por e-mail.
5. Cliente define acesso.
6. Cliente é redirecionado ao Portal do Cliente.
```

Regras:

- Cliente só entra por convite.
- Cliente não tem rota de cadastro público.
- Cliente não consegue acessar `/dashboard`, `/projects` ou qualquer rota administrativa.
- A conta do cliente deve ser marcada com tipo/perfil `client`.

---

## 8. Módulos do Sistema

### 8.1 Autenticação

Autenticação gerenciada pelo Better Auth.

Funcionalidades do MVP:

- Login por e-mail/senha.
- Sessão autenticada.
- Proteção de rotas por role.
- Convite com token único.
- Reset de senha por e-mail.
- Revogação de acesso.

Estratégia recomendada:

- Usar uma base de autenticação Better Auth.
- Representar permissões por `Membership` e `ClientProfile`.
- Evitar duplicar senha/hash manualmente em tabelas próprias de clientes.

### 8.2 Clientes

Dados principais:

- Nome
- E-mail
- Telefone
- Status
- Projetos vinculados
- Histórico de acesso ao portal

Operações:

- Criar cliente.
- Editar cliente.
- Enviar/reenviar convite.
- Revogar acesso.
- Vincular/desvincular projetos.

### 8.3 Projetos

Entidade central do sistema.

Campos principais:

- Nome
- Cliente principal
- Tipo
- Status
- Progresso calculado
- Descrição/briefing
- Endereço
- Datas planejadas e reais
- Responsável principal
- Equipe vinculada
- Arquivos/anexos

Status:

- `draft`
- `in_progress`
- `paused`
- `completed`
- `cancelled`

Regras:

- Apenas admin cria/exclui projeto.
- Admin pode editar tudo.
- Usuário interno só edita projetos onde é membro.
- Projeto pode ter um cliente principal e múltiplos clientes com acesso via `ClientProjectAccess`.

### 8.4 Etapas

Campos:

- Nome
- Status
- Progresso manual
- Ordem
- Responsável
- Datas planejadas/reais
- Checklist
- Motivo de bloqueio
- Observações

Status:

- `not_started`
- `in_progress`
- `completed`
- `blocked`

Regras:

- Progresso vai de 0 a 100.
- Se status for `completed`, progresso deve ser 100.
- Se progresso for 100, status pode ser sugerido como `completed`.
- Se status for `blocked`, deve haver motivo ou pendência bloqueante.

### 8.5 Diário de obra

Campos:

- Projeto
- Etapa opcional
- Autor
- Texto
- Fotos/anexos
- Visibilidade
- Tag
- Data de criação

Visibilidade:

- `internal`
- `portal`

Tags:

- `progress`
- `problem`
- `decision`
- `change`
- `visit`
- `general`

Regras:

- Entrada `internal` não aparece no portal.
- Entrada `portal` aparece para clientes vinculados ao projeto.
- Autor e admin podem editar/excluir.

### 8.6 Pendências

Campos:

- Projeto
- Etapa opcional
- Título
- Descrição
- Prioridade
- Status
- Responsável
- Prazo
- Bloqueante ou não
- Visibilidade

Prioridades:

- `low`
- `medium`
- `high`
- `critical`

Status:

- `open`
- `in_progress`
- `resolved`
- `cancelled`

Regras:

- Pendência bloqueante vinculada a uma etapa pode marcar a etapa como `blocked`.
- Resolver/cancelar todas as pendências bloqueantes de uma etapa permite destravar a etapa manualmente.
- Pendências internas não aparecem no portal.

### 8.7 Arquivos e anexos

Armazenamento em Vercel Blob.

Tipos no MVP:

- JPG
- PNG
- WEBP
- PDF

Limites:

- Tamanho máximo padrão: 20 MB por arquivo.
- Limite configurável via env.
- Validação obrigatória de MIME type e tamanho no servidor.

Categorias:

- `project_document`
- `diary_photo`
- `reference_image`
- `other`

Regras:

- Arquivo sempre pertence a um tenant.
- Arquivo pode pertencer a um projeto.
- Arquivo pode opcionalmente estar vinculado a uma entrada de diário.
- Cliente só vê arquivos marcados como `portal` ou ligados a entradas públicas.

### 8.8 Dashboard interno

Admin visualiza:

- Total de projetos ativos.
- Projetos atrasados.
- Projetos concluídos no mês.
- Pendências críticas/altas.
- Últimas entradas do diário.
- Projetos por status.

Usuário interno visualiza:

- Projetos onde é membro.
- Etapas sob sua responsabilidade.
- Pendências atribuídas.
- Últimas atualizações dos seus projetos.

---

## 9. Portal do Cliente

O Portal do Cliente é o principal diferencial do produto.

### 9.1 O que o cliente vê

- Lista de projetos vinculados.
- Status geral do projeto.
- Percentual de conclusão.
- Timeline de etapas.
- Fotos e registros públicos do diário.
- Pendências públicas.
- Previsão de conclusão.
- Arquivos liberados para visualização.

### 9.2 O que o cliente não vê

- Diário interno.
- Pendências internas.
- Observações técnicas internas.
- Outros clientes.
- Outros projetos não vinculados.
- Usuários internos além de informações básicas, como nome do responsável.
- Rotas administrativas.

### 9.3 Experiência

- Interface limpa e responsiva.
- Foco em leitura.
- Pensada para mobile.
- Sem excesso de dados técnicos.
- Linguagem simples para o cliente final.

---

## 10. Modelo de Dados

> Observação: os nomes abaixo seguem convenção Prisma em PascalCase para modelos e camelCase para campos.

### 10.1 Tenant

```prisma
model Tenant {
  id        String   @id @default(cuid())
  name      String
  slug      String   @unique
  status    TenantStatus @default(active)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### 10.2 User / Auth

O modelo exato de autenticação deve seguir o schema gerado pelo Better Auth para Prisma.

Campos de negócio complementares devem ser feitos por relações próprias, evitando alterar sem necessidade as tabelas core do Better Auth.

### 10.3 Membership

Representa o vínculo de um usuário interno com um tenant.

Campos:

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | PK |
| `tenantId` | string | FK Tenant |
| `userId` | string | FK User/Better Auth |
| `role` | enum | `owner`, `admin`, `member` |
| `status` | enum | `active`, `revoked`, `pending` |
| `createdAt` | datetime |  |
| `updatedAt` | datetime |  |

### 10.4 ClientProfile

Representa um cliente dentro de um tenant.

Campos:

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | PK |
| `tenantId` | string | FK Tenant |
| `userId` | string | FK User/Better Auth, nullable enquanto convite pendente |
| `name` | string | Nome do cliente |
| `email` | string | E-mail do cliente |
| `phone` | string? | Telefone opcional |
| `status` | enum | `pending`, `active`, `revoked` |
| `createdAt` | datetime |  |
| `updatedAt` | datetime |  |

Regra: `email` deve ser único por tenant.

### 10.5 Invitation

Convites para usuários internos e clientes.

Campos:

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | PK |
| `tenantId` | string | FK Tenant |
| `email` | string | Destinatário |
| `type` | enum | `internal`, `client` |
| `role` | enum? | Role interna quando aplicável |
| `tokenHash` | string | Hash do token, nunca token puro |
| `status` | enum | `pending`, `accepted`, `expired`, `revoked` |
| `expiresAt` | datetime | Expiração |
| `acceptedAt` | datetime? | Aceite |
| `createdAt` | datetime |  |

### 10.6 Project

Campos:

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | PK |
| `tenantId` | string | FK Tenant |
| `clientId` | string? | Cliente principal opcional |
| `ownerId` | string? | Usuário interno responsável |
| `name` | string | Nome do projeto |
| `type` | enum | Tipo do projeto |
| `status` | enum | `draft`, `in_progress`, `paused`, `completed`, `cancelled` |
| `progress` | int | 0–100 calculado |
| `description` | text? | Briefing |
| `address` | string? | Endereço |
| `startDatePlanned` | date? | Início previsto |
| `startDateActual` | date? | Início real |
| `endDatePlanned` | date? | Fim previsto |
| `endDateActual` | date? | Fim real |
| `createdAt` | datetime |  |
| `updatedAt` | datetime |  |

### 10.7 ProjectMember

Campos:

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | PK |
| `tenantId` | string | FK Tenant |
| `projectId` | string | FK Project |
| `userId` | string | FK User |
| `createdAt` | datetime |  |

### 10.8 ClientProjectAccess

Campos:

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | PK |
| `tenantId` | string | FK Tenant |
| `clientProfileId` | string | FK ClientProfile |
| `projectId` | string | FK Project |
| `createdAt` | datetime |  |

### 10.9 Stage

Campos:

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | PK |
| `tenantId` | string | FK Tenant |
| `projectId` | string | FK Project |
| `ownerId` | string? | Responsável |
| `name` | string | Nome da etapa |
| `status` | enum | `not_started`, `in_progress`, `completed`, `blocked` |
| `progress` | int | 0–100 |
| `order` | int | Ordem |
| `blockReason` | text? | Motivo de bloqueio |
| `notes` | text? | Observações |
| `startDatePlanned` | date? |  |
| `startDateActual` | date? |  |
| `endDatePlanned` | date? |  |
| `endDateActual` | date? |  |
| `createdAt` | datetime |  |
| `updatedAt` | datetime |  |

### 10.10 StageChecklistItem

Campos:

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | PK |
| `tenantId` | string | FK Tenant |
| `stageId` | string | FK Stage |
| `label` | string | Item |
| `completed` | boolean |  |
| `order` | int | Ordem |
| `createdAt` | datetime |  |

### 10.11 DiaryEntry

Campos:

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | PK |
| `tenantId` | string | FK Tenant |
| `projectId` | string | FK Project |
| `stageId` | string? | FK Stage |
| `authorId` | string | FK User |
| `content` | text | Registro |
| `visibility` | enum | `internal`, `portal` |
| `tag` | enum | `progress`, `problem`, `decision`, `change`, `visit`, `general` |
| `createdAt` | datetime |  |
| `updatedAt` | datetime |  |

### 10.12 Issue

Campos:

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | PK |
| `tenantId` | string | FK Tenant |
| `projectId` | string | FK Project |
| `stageId` | string? | FK Stage |
| `title` | string | Título |
| `description` | text? | Descrição |
| `priority` | enum | `low`, `medium`, `high`, `critical` |
| `status` | enum | `open`, `in_progress`, `resolved`, `cancelled` |
| `isBlocking` | boolean | Trava etapa |
| `visibility` | enum | `internal`, `portal` |
| `assigneeId` | string? | Responsável |
| `dueDate` | date? | Prazo |
| `resolvedAt` | datetime? | Resolução |
| `createdById` | string | Criador |
| `createdAt` | datetime |  |
| `updatedAt` | datetime |  |

### 10.13 FileAsset

Campos:

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string | PK |
| `tenantId` | string | FK Tenant |
| `projectId` | string? | FK Project |
| `diaryEntryId` | string? | FK DiaryEntry |
| `uploadedById` | string? | FK User |
| `blobUrl` | string | URL pública/privada do Vercel Blob |
| `blobPathname` | string | Path/chave do arquivo |
| `filename` | string | Nome original |
| `mimeType` | string | Tipo MIME |
| `sizeBytes` | int | Tamanho |
| `category` | enum | Categoria |
| `visibility` | enum | `internal`, `portal` |
| `createdAt` | datetime |  |

---

## 11. Autenticação com Better Auth

### 11.1 Estratégia

O Better Auth será responsável pelo core de autenticação:

- Usuário.
- Sessão.
- Conta.
- Verificações.
- Fluxos de login e reset.

A lógica de produto será representada por tabelas próprias:

- `Tenant`
- `Membership`
- `ClientProfile`
- `Invitation`

### 11.2 Cliente não deve ter senha em tabela própria

O PRD anterior previa `clients.password_hash`. Nesta versão, isso é removido da modelagem de negócio.

Motivo:

- Better Auth já gerencia credenciais.
- Evita dois sistemas de senha.
- Evita inconsistência entre sessão de usuário interno e cliente.
- Facilita reset de senha e gerenciamento de sessão.

### 11.3 Separação de acesso

A separação entre cliente e usuário interno não precisa ser feita por duas tabelas de autenticação totalmente independentes.

A separação correta no MVP será feita por:

- `Membership` para usuários internos.
- `ClientProfile` para clientes.
- Middlewares diferentes para rotas administrativas e portal.
- Checagem de autorização em cada rota.

### 11.4 Middleware conceitual

```ts
requireAuth()
requireInternalUser(ctx)
requireClientUser(ctx)
requireTenant(ctx)
requireProjectAccess(ctx, projectId)
```

---

## 12. Arquitetura Técnica

### 12.1 Visão geral

```txt
Next.js App Router
├── Route Groups
│   ├── (auth)
│   ├── (dashboard)
│   └── (portal)
│
├── Server Components
├── Server Actions
├── Route Handlers
├── Better Auth
├── Prisma Client
├── Neon DB
└── Vercel Blob
```

### 12.2 Camadas

```txt
app/
  rotas, páginas, layouts, server components

features/
  módulos de produto por domínio

components/
  componentes reutilizáveis

lib/
  auth, db, validations, permissions, blob, utils

prisma/
  schema e migrations
```

### 12.3 Banco de dados

- PostgreSQL hospedado no Neon DB.
- Prisma como ORM.
- Prisma Migrate para versionamento de schema.
- Neon connection pooling para ambiente serverless quando aplicável.
- Variáveis separadas para conexão pooled e direct URL quando necessário.

Variáveis previstas:

```env
DATABASE_URL="postgresql://..."        # pooled/runtime
DIRECT_DATABASE_URL="postgresql://..." # migrations/se necessário
BETTER_AUTH_SECRET="..."
BETTER_AUTH_URL="..."
BLOB_READ_WRITE_TOKEN="..."
```

### 12.4 Hospedagem

- Vercel para aplicação Next.js.
- Neon DB para banco.
- Vercel Blob para arquivos.

---

## 13. Estrutura do Projeto

A estrutura deve partir do template `next-shadcn-admin-dashboard-baseui`, preservando sua base visual, sidebar, tema e componentes, mas reorganizando o domínio do ArchProgress.

Estrutura recomendada:

```txt
archprogress/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   ├── invite/[token]/
│   │   └── reset-password/
│   │
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── dashboard/
│   │   ├── clients/
│   │   ├── projects/
│   │   │   ├── page.tsx
│   │   │   ├── new/
│   │   │   └── [id]/
│   │   │       ├── page.tsx
│   │   │       ├── stages/
│   │   │       ├── diary/
│   │   │       ├── issues/
│   │   │       └── files/
│   │   └── settings/
│   │       ├── users/
│   │       └── profile/
│   │
│   ├── (portal)/
│   │   └── portal/
│   │       ├── login/
│   │       ├── invite/[token]/
│   │       ├── page.tsx
│   │       └── projects/[id]/
│   │
│   └── api/
│       ├── auth/[...all]/route.ts
│       ├── upload/route.ts
│       └── webhooks/
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── data-table/
│   └── charts/
│
├── features/
│   ├── auth/
│   ├── tenants/
│   ├── clients/
│   ├── projects/
│   ├── stages/
│   ├── diary/
│   ├── issues/
│   ├── files/
│   └── portal/
│
├── lib/
│   ├── auth.ts
│   ├── db.ts
│   ├── permissions.ts
│   ├── tenant.ts
│   ├── blob.ts
│   ├── validators.ts
│   └── utils.ts
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── public/
├── package.json
└── next.config.ts
```

---

## 14. Rotas da Aplicação

### 14.1 Autenticação

| Rota | Descrição |
|---|---|
| `/login` | Login interno |
| `/invite/[token]` | Aceitar convite interno |
| `/reset-password` | Redefinir senha |
| `/portal/login` | Login do cliente |
| `/portal/invite/[token]` | Aceitar convite de cliente |

### 14.2 Administrativo

| Rota | Descrição | Acesso |
|---|---|---|
| `/dashboard` | Dashboard interno | admin, member |
| `/clients` | Lista de clientes | admin |
| `/clients/new` | Novo cliente | admin |
| `/clients/[id]` | Detalhe do cliente | admin |
| `/projects` | Lista de projetos | admin, member |
| `/projects/new` | Novo projeto | admin |
| `/projects/[id]` | Visão geral | admin, member do projeto |
| `/projects/[id]/stages` | Etapas | admin, member do projeto |
| `/projects/[id]/diary` | Diário | admin, member do projeto |
| `/projects/[id]/issues` | Pendências | admin, member do projeto |
| `/projects/[id]/files` | Arquivos | admin, member do projeto |
| `/settings/users` | Usuários internos | admin |
| `/settings/profile` | Perfil | admin, member |

### 14.3 Portal do Cliente

| Rota | Descrição |
|---|---|
| `/portal` | Dashboard do cliente |
| `/portal/projects/[id]` | Acompanhamento do projeto |

---

## 15. API e Server Actions

A aplicação será fullstack em Next.js. A camada de escrita pode ser implementada com Server Actions e/ou Route Handlers, mantendo validação com Zod e checagem de permissão no servidor.

### 15.1 Actions por módulo

```txt
features/clients/actions.ts
features/projects/actions.ts
features/stages/actions.ts
features/diary/actions.ts
features/issues/actions.ts
features/files/actions.ts
features/portal/queries.ts
```

### 15.2 Padrão obrigatório para actions

Toda action deve:

1. Validar sessão.
2. Resolver tenant.
3. Validar input com Zod.
4. Checar permissão.
5. Executar Prisma com `tenantId` no filtro.
6. Registrar audit log quando aplicável.
7. Retornar resposta tipada.

### 15.3 Queries de leitura

Leituras em Server Components devem usar funções de query centralizadas, nunca Prisma espalhado diretamente nos componentes.

Exemplo:

```txt
features/projects/queries.ts
features/portal/queries.ts
```

---

## 16. Regras de Negócio

### 16.1 Progresso do projeto

- O progresso do projeto é calculado a partir das etapas.
- No MVP, usar média simples das etapas.
- Se não houver etapas, progresso do projeto deve ser `0`.
- Etapas bloqueadas entram no cálculo normalmente pelo progresso atual.
- Quando todas as etapas estiverem em `100`, o sistema sugere conclusão, mas a conclusão final é manual.

### 16.2 Status do projeto

- `draft`: briefing cadastrado, execução ainda não começou.
- `in_progress`: execução iniciada.
- `paused`: execução suspensa temporariamente.
- `completed`: concluído com confirmação manual.
- `cancelled`: projeto cancelado.

Transições:

- `draft` → `in_progress`: quando primeira etapa recebe progresso maior que 0 ou quando admin inicia manualmente.
- `in_progress` → `paused`: manual.
- `paused` → `in_progress`: manual.
- `in_progress` → `completed`: apenas se todas as etapas estiverem completas e houver confirmação manual.
- Qualquer status operacional → `cancelled`: admin.

### 16.3 Status das etapas

- `not_started`: progresso 0.
- `in_progress`: progresso entre 1 e 99.
- `completed`: progresso 100.
- `blocked`: etapa travada por motivo manual ou pendência bloqueante.

Regras:

- `completed` exige progresso 100.
- `blocked` exige motivo ou pendência bloqueante.
- Uma etapa bloqueada não deve ser marcada como concluída sem resolver o bloqueio.

### 16.4 Portal do cliente

- Cliente só vê projetos em `ClientProjectAccess`.
- Cliente vê todas as etapas do projeto, mas em linguagem simplificada.
- Cliente só vê diário com `visibility = portal`.
- Cliente só vê pendências com `visibility = portal`.
- Cliente só vê arquivos com `visibility = portal` ou anexos de registros públicos.

### 16.5 Convites

- TTL padrão: 72 horas.
- Token deve ser salvo como hash.
- Token só pode ser usado uma vez.
- Convites expirados precisam ser reenviados.
- Convites revogados não podem ser reutilizados.

### 16.6 Exclusão e histórico

- Usuário interno não é excluído fisicamente; acesso é revogado.
- Cliente não é excluído fisicamente no MVP; acesso é revogado.
- Projeto pode ser excluído apenas por admin, mas recomenda-se soft delete ou status `cancelled` para preservar histórico.
- Entradas de diário e pendências devem preservar autoria mesmo após revogação do usuário.

---

## 17. Arquivos, Imagens e Anexos

### 17.1 Armazenamento

Todos os arquivos do MVP serão armazenados no Vercel Blob.

Usos:

- Fotos do diário.
- Plantas em PDF.
- Renders.
- Imagens de referência.
- Anexos gerais do projeto.

### 17.2 Fluxo de upload

```txt
1. Usuário seleciona arquivo.
2. Frontend envia para endpoint/action de upload.
3. Servidor valida sessão, tenant, projeto, tamanho e MIME type.
4. Servidor envia arquivo ao Vercel Blob.
5. Servidor salva metadados em FileAsset.
6. UI exibe arquivo na área correta.
```

### 17.3 Regras de segurança

- Upload sempre autenticado.
- Validar permissão no projeto antes do upload.
- Não confiar no MIME type enviado pelo cliente.
- Salvar `tenantId`, `projectId`, `uploadedById`, `blobPathname` e `visibility`.
- Para arquivos privados/sensíveis, preferir acesso mediado pelo servidor ou URLs controladas.

### 17.4 Organização sugerida no Blob

```txt
tenants/{tenantId}/projects/{projectId}/documents/{fileId}-{filename}
tenants/{tenantId}/projects/{projectId}/diary/{entryId}/{fileId}-{filename}
```

---

## 18. Segurança e Isolamento de Dados

### 18.1 Decisão de segurança do MVP

O MVP não usará RLS. A segurança multi-tenant será implementada na aplicação por meio de sessão, permissões, repositories centralizados e filtros obrigatórios por `tenantId`.

Essa decisão reduz complexidade inicial, mas exige disciplina forte no código. Por isso, o projeto deve tratar as guardrails abaixo como requisitos de produto e engenharia, não como boas práticas opcionais.

### 18.2 Regras obrigatórias

- Nunca aceitar `tenantId` do cliente como autoridade.
- Resolver `tenantId` exclusivamente no servidor, a partir da sessão e do vínculo ativo do usuário.
- Toda tabela de negócio deve possuir `tenantId` obrigatório.
- Toda query de negócio deve filtrar por `tenantId`.
- Toda action deve validar sessão, tenant, role e permissão antes de consultar ou alterar dados.
- Cliente não acessa rotas administrativas.
- Usuário interno não acessa portal como cliente automaticamente.
- Arquivos devem respeitar tenant, projeto e visibilidade.
- Rotas de upload devem validar tenant/projeto antes de enviar arquivo para o Vercel Blob.
- Dados de tenant não podem ser armazenados em cache global sem segmentação por usuário/tenant.

### 18.3 Padrão obrigatório de acesso ao Prisma

Prisma Client não deve ser usado livremente dentro de páginas, componentes ou Server Actions. O acesso ao banco deve ser encapsulado em arquivos por domínio:

```txt
features/projects/project.repository.ts
features/projects/project.queries.ts
features/clients/client.repository.ts
features/portal/portal.queries.ts
features/files/file.repository.ts
```

Assinatura recomendada:

```ts
type AppContext = {
  userId: string
  tenantId: string
  role: 'owner' | 'admin' | 'member' | 'client'
  membershipId?: string
  clientProfileId?: string
}
```

Exemplo de query interna:

```ts
export async function getProjectForInternalUser(ctx: AppContext, projectId: string) {
  return prisma.project.findFirst({
    where: {
      id: projectId,
      tenantId: ctx.tenantId,
      OR: [
        { memberships: { some: { userId: ctx.userId } } },
        { tenant: { members: { some: { userId: ctx.userId, role: { in: ['owner', 'admin'] } } } } },
      ],
    },
  })
}
```

Exemplo de query do portal:

```ts
export async function getProjectForClient(ctx: AppContext, projectId: string) {
  return prisma.project.findFirst({
    where: {
      id: projectId,
      tenantId: ctx.tenantId,
      clientAccess: {
        some: {
          clientProfileId: ctx.clientProfileId,
          tenantId: ctx.tenantId,
        },
      },
    },
  })
}
```

### 18.4 Padrão obrigatório para Server Actions

Toda Server Action deve seguir esta ordem:

1. Validar sessão com Better Auth.
2. Resolver contexto (`userId`, `tenantId`, role e perfil).
3. Validar input com Zod.
4. Checar permissão do usuário para a ação.
5. Chamar repository/serviço do domínio.
6. Garantir filtro por `tenantId` na query.
7. Registrar auditoria quando aplicável.
8. Retornar resposta tipada.

Exemplo conceitual:

```ts
export async function updateProjectAction(input: unknown) {
  const ctx = await requireInternalContext()
  const data = updateProjectSchema.parse(input)

  await assertCanUpdateProject(ctx, data.projectId)

  return projectRepository.update(ctx, data.projectId, data)
}
```

### 18.5 Testes obrigatórios de isolamento

Criar testes automatizados para garantir que:

- Usuário do Tenant A não lê projeto do Tenant B.
- Usuário do Tenant A não atualiza projeto do Tenant B.
- Admin de um tenant não acessa clientes de outro tenant.
- Member não acessa projeto onde não é membro.
- Cliente não vê projeto sem vínculo em `ClientProjectAccess`.
- Cliente não vê diário interno.
- Cliente não vê pendência interna.
- Cliente não vê arquivo interno.
- Upload não é permitido em projeto de outro tenant.
- Server Action falha quando recebe `tenantId` falso no payload.
- Cache não retorna dados de outro tenant após troca de sessão.

### 18.6 Guardrails de schema e índices

Todas as tabelas de negócio devem ter:

- `tenantId` obrigatório.
- Índice individual em `tenantId` quando houver listagem por tenant.
- Índices compostos para os acessos principais, como:
  - `(tenantId, projectId)`
  - `(tenantId, clientProfileId)`
  - `(tenantId, userId)`
  - `(tenantId, status)`
  - `(tenantId, createdAt)`
- Uniques sempre escopados por tenant quando fizer sentido, por exemplo:
  - `@@unique([tenantId, email])` em `ClientProfile`
  - `@@unique([tenantId, userId])` em `Membership`
  - `@@unique([tenantId, slug])` se houver slug por tenant

### 18.7 Auditoria

Registrar em `AuditLog` ações críticas:

- Convite enviado.
- Convite aceito.
- Acesso revogado.
- Projeto criado/excluído/cancelado.
- Arquivo enviado/removido.
- Visibilidade alterada para portal.
- Cliente vinculado/desvinculado de projeto.
- Usuário adicionado/removido de projeto.

### 18.8 Hardening futuro

RLS pode ser reavaliado em fase futura quando houver maior maturidade do produto, clientes reais ativos, necessidade de defesa em profundidade ou equipe maior trabalhando no código.

A adoção futura de RLS não deve exigir remodelagem profunda se o MVP respeitar `tenantId` obrigatório, repositories centralizados e testes de isolamento.

---

## 19. Requisitos Não-Funcionais

### 19.1 Performance

- Listagens paginadas.
- Dashboard com queries agregadas otimizadas.
- Índices em `tenantId`, `projectId`, `createdAt`, `status`.
- Evitar N+1 em listagens.
- Usar cache do Next.js com cuidado para não vazar dados entre tenants.

### 19.2 Segurança

- Sessão via Better Auth.
- Variáveis sensíveis no ambiente da Vercel.
- Hash de tokens de convite.
- Validação Zod no servidor.
- Checagem de permissão em todas as actions.
- Rate limit em login, convite e upload quando possível.

### 19.3 Responsividade

- Admin otimizado para desktop/tablet.
- Portal otimizado para mobile.
- Diário de obra usável em campo pelo celular.

### 19.4 PWA

- PWA desejável, mas não bloqueante para o primeiro MVP funcional.
- Foco inicial em responsividade e uso mobile no navegador.
- Instalação/offline pode entrar no polimento.

### 19.5 Observabilidade

- Logs de erro no servidor.
- Registro de ações críticas.
- Monitoramento básico de falhas em produção.

---

## 20. Escopo do MVP

### Incluído

- Base visual com `next-shadcn-admin-dashboard-baseui`.
- Next.js App Router.
- Better Auth.
- Prisma.
- Neon DB.
- Vercel Blob.
- Multi-tenancy por `Tenant` e `Membership`.
- Login interno.
- Login do cliente.
- Convites.
- CRUD de clientes.
- CRUD de projetos unificados.
- Etapas com progresso/checklist.
- Diário com fotos.
- Pendências.
- Arquivos/anexos.
- Portal do cliente.
- Dashboard básico.
- Controle de visibilidade interno/portal.

### Fora do MVP

| Feature | Motivo |
|---|---|
| CRM/funil de vendas | Fora do posicionamento inicial |
| Financeiro/contratos | Complexidade e mudança de escopo |
| Aprovação formal pelo cliente | Fase 2 |
| Comentários no portal | Fase 2 |
| Notificações avançadas | Fase 2 |
| WhatsApp | Fase 3 |
| IA operacional | Fase 3 |
| Relatórios PDF | Fase 2 |
| Billing/planos pagos | Fase 2, após validação do MVP |
| RLS no PostgreSQL | Fora do MVP; pode ser reavaliado como hardening futuro |

---

## 21. Sequência de Desenvolvimento Recomendada

### Fase 1 — Fundação técnica

1. Clonar e limpar template `next-shadcn-admin-dashboard-baseui`.
2. Ajustar branding do ArchProgress.
3. Configurar TypeScript, ESLint, Prettier e aliases.
4. Configurar Prisma.
5. Configurar Neon DB.
6. Criar schema inicial.
7. Configurar Better Auth.
8. Configurar Vercel Blob.
9. Criar helpers de sessão, tenant e permissões.

### Fase 2 — Multi-tenant e auth

10. Criar `Tenant`, `Membership`, `ClientProfile`, `Invitation`.
11. Criar fluxo de login interno.
12. Criar fluxo de convite interno.
13. Criar proteção do dashboard.
14. Criar seeds/dev setup.

### Fase 3 — Core administrativo

15. CRUD de clientes.
16. CRUD de projetos.
17. Vincular clientes a projetos.
18. Vincular membros a projetos.
19. Criar dashboard básico.

### Fase 4 — Execução

20. Criar etapas.
21. Criar checklist.
22. Criar cálculo de progresso.
23. Criar diário de obra.
24. Criar upload de fotos/anexos.
25. Criar pendências.

### Fase 5 — Portal do Cliente

26. Login/convite do cliente.
27. Dashboard do cliente.
28. Página de acompanhamento do projeto.
29. Filtro de visibilidade no portal.
30. Testes de isolamento cross-tenant.

### Fase 6 — Polimento

31. Ajustar responsividade.
32. Melhorar loading/empty states.
33. Melhorar tabelas e filtros.
34. Criar audit log.
35. Revisar repositories para garantir ausência de Prisma direto fora das camadas permitidas.
36. Preparar deploy na Vercel.

---

## 22. Pontos de Atenção Corrigidos Nesta Versão

### 22.1 Stack antiga incompatível com a nova direção

O PRD anterior usava Bun, Elysia, oRPC, TanStack Router e Drizzle. Isso foi substituído por Next.js fullstack, Prisma, Better Auth, Neon DB e Vercel Blob.

### 22.2 RLS removido do MVP para reduzir complexidade inicial

A versão anterior colocava RLS como pilar obrigatório do MVP com `SET LOCAL app.tenant_id` por transação. Com Next.js, Prisma e Neon, isso adicionaria complexidade cedo demais e poderia gerar falsa sensação de segurança se alguma query ficasse fora da transação/contexto correto.

Nesta versão, o MVP não implementa RLS. O isolamento será feito por guardrails de aplicação: `tenantId` obrigatório nas tabelas de negócio, repositories Prisma centralizados, contexto de tenant resolvido pela sessão, checagem de permissão em toda action e testes automatizados de vazamento cross-tenant.

### 22.3 Cliente com `password_hash` próprio conflita com Better Auth

A versão anterior previa senha diretamente na tabela `clients`. Isso foi removido. Better Auth deve gerenciar credenciais, enquanto `ClientProfile` representa o papel de cliente no produto.

### 22.4 “Toda tabela tem tenantId” precisava de exceção conceitual

Tabelas core do Better Auth podem não seguir a mesma modelagem de negócio. Por isso, a regra foi ajustada: toda tabela de negócio tem `tenantId`; auth core fica sob responsabilidade do Better Auth e é vinculada por relações de produto.

### 22.5 Média simples de progresso pode ser limitada

A média simples foi mantida no MVP por simplicidade, mas pode ser injusta se uma etapa pequena tiver o mesmo peso de uma etapa grande. Para fase futura, considerar `weight` nas etapas.

### 22.6 Exclusão física pode prejudicar histórico

O PRD anterior permitia exclusão de projetos e etapas por admin. Esta versão recomenda `cancelled` ou soft delete para preservar rastreabilidade, especialmente em histórico de obra.

### 22.7 Guardrails de segurança viraram requisito de MVP

Como o MVP não terá RLS, a proteção contra vazamento entre tenants depende da disciplina da aplicação. Por isso, esta versão transforma repositories centralizados, testes cross-tenant, contexto de tenant derivado da sessão e proibição de `tenantId` vindo do frontend em requisitos obrigatórios.

---

*ArchProgress PRD v1.4 — atualizado em Junho 2026.*
