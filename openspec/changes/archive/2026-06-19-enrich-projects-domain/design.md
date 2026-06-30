## Context

Atualmente, o modelo `Project` no ArchProgress é extremamente simplificado, contendo apenas metadados básicos como nome, descrição, status, endereço como uma string simples opcional, latitude, longitude, e datas gerais. Esta estrutura limita a capacidade da plataforma de gerar diários de obras detalhados, emitir relatórios financeiros básicos de custos, filtrar projetos por área ou tipo de construção, ou integrar mapas e relatórios com dados de endereço estruturados. O objetivo deste design é enriquecer a modelagem do domínio de projetos mantendo a simplicidade necessária para o MVP, porém com suporte a recursos robustos de negócios e isolamento multi-tenant completo.

## Goals / Non-Goals

**Goals:**
- Estruturar o endereço dos projetos em uma entidade `Address` dedicada e isolada por tenant.
- Enriquecer o modelo `Project` com código interno, tipo de projeto, orçamento estimado, custo real, moeda e área total do projeto.
- Substituir a data genérica `endDate` por `expectedEndDate` (previsão) e `actualEndDate` (conclusão real).
- Implementar Server Actions e transações no banco de dados para criar/atualizar projetos e seus endereços garantindo consistência atômica.
- Atualizar a UI do formulário de criação/edição e o card de listagem com formatações regionalizadas para o Brasil (pt-BR).
- Migrar com segurança os dados existentes da string `address` e data `endDate` do modelo antigo.

**Non-Goals:**
- Integração em tempo real com APIs de geocodificação ou consulta de CEP (como ViaCEP ou Google Maps) nesta etapa.
- Gestão de fluxo de caixa detalhado, pagamentos, contratos ou cronograma físico-financeiro granular.
- Criação de tabelas secundárias para múltiplos orçamentos (`ProjectBudget`).
- Implementação de Row Level Security (RLS) no PostgreSQL.

## Decisions

### 1. Atualizações no Schema Prisma
- **Adição do enum `ProjectType`**:
  ```prisma
  enum ProjectType {
    RESIDENTIAL
    COMMERCIAL
    INDUSTRIAL
    RENOVATION
    INTERIOR_DESIGN
    OTHER
  }
  ```
- **Modelo `Address`**:
  Criado como modelo isolado por tenant contendo `tenantId`, `postalCode`, `street`, `number`, `complement`, `neighborhood`, `city`, `state`, `country` (default "BR") e `formattedAddress`.
- **Modificações em `Project`**:
  - Remoção de `address String?`.
  - Adição de `code String?` (código de obra opcional, validado por tenant).
  - Adição de `projectType ProjectType?`.
  - Adição de `estimatedBudget Decimal? @db.Decimal(12, 2)`.
  - Adição de `actualCost Decimal? @db.Decimal(12, 2)`.
  - Adição de `currency String @default("BRL")`.
  - Adição de `areaM2 Decimal? @db.Decimal(10, 2)`.
  - Remoção de `endDate` e adição de `expectedEndDate DateTime?` e `actualEndDate DateTime?`.
  - Adição de `addressId String?` e relação `address Address? @relation(fields: [addressId], references: [id], onDelete: SetNull)`.
- **Índices**:
  Criação de índices no Prisma para melhoria de performance e buscas em `Project` por `tenantId`, `status`, `addressId`, `projectType` e `code`.

### 2. Transações e Isolamento de Tenant no Repository
- Ao criar ou atualizar um projeto que inclua campos de endereço, as alterações devem ser executadas em uma transação do Prisma (`prisma.$transaction`).
- Se todos os campos do endereço forem omitidos ou vazios, o `addressId` do projeto será setado como `null` e, caso o projeto possuísse um endereço anterior, ele será removido do banco.
- O repository irá garantir que o `tenantId` associado ao `Address` criado/atualizado seja exatamente igual ao `tenantId` do `Project` e do contexto autenticado no servidor (`ctx.tenantId`).
- Validação cross-tenant: Qualquer tentativa de vincular um `addressId` pertencente a outro tenant será impedida restringindo a busca do endereço por ID e `tenantId` antes de salvar.

### 3. Validação do Zod e Coerção de Dados
- Estender os schemas `createProjectSchema` e `updateProjectSchema` para incluir os novos campos.
- Como o Next.js Server Actions passa dados via `FormData` e `Object.fromEntries`, campos numéricos/decimais vêm como String. O Zod precisará utilizar `.coerce.number()` ou `.preprocess()` para converter strings vazias em `undefined` ou `null`, e números em seus respectivos tipos antes de passar para o Prisma (o Prisma Client aceita números normais ou strings numéricas para tipos Decimal).
- Campos de datas (`startDate`, `expectedEndDate`, `actualEndDate`) aceitarão strings de datas válidas e serão convertidos para objetos `Date` na camada do repository.

### 4. Layout e Exibição de Dados na UI
- **Formulário de Criação (Modal)**: Expandir o modal existente organizando os campos visualmente em seções utilizando grid/flexbox e labels do shadcn/ui.
- **Formulário de Edição**: Criar suporte para edição de projeto, ou expandir o detalhe do projeto para permitir editar os campos enriquecidos de dados gerais, localização, planejamento e financeiro.
- **Formatação de Moeda, Área e Datas**:
  - Moeda BRL: Formatada via `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
  - Área m²: Exibida com duas casas decimais seguidas de " m²".
  - Datas: Formatadas via `Intl.DateTimeFormat('pt-BR')`.
  - Fallbacks: Utilizar um fallback discreto como "Não informado" ou apenas omitir as informações vazias.

## Risks / Trade-offs

- **Migração de Dados Existentes** → *Mitigação*: A migration SQL conterá um passo prévio que insere registros na tabela `Address` para todos os projetos que possuam `address` string não nulo (populando `formattedAddress` com o valor antigo), atualiza o `addressId` do projeto com o ID do endereço inserido e, somente depois disso, deleta a coluna `address` de `Project`. Também mapeará o campo `endDate` antigo para a coluna `expectedEndDate`.
- **Poluição da UI** → *Mitigação*: Na listagem de cards, as informações secundárias como Cidade/UF e orçamento serão renderizadas em fontes pequenas de tom pastel/cinza (muted-foreground) e com ícones discretos para não competir com o nome e o progresso da obra.
- **Isolamento de Tenant no Endereço** → *Mitigação*: O repository do Address sempre receberá `AppContext` e filtrará buscas e escritas por `tenantId`. Nunca aceitaremos `tenantId` como argumento direto nas actions que possam vir manipuladas pelo cliente.
