## Why

### Objetivo
O objetivo desta feature é enriquecer o domínio de Projetos/Obras no ArchProgress, evoluindo o modelo de dados simples do MVP para uma estrutura mais rica que suporte melhor as necessidades de gestão de obras e projetos arquitetônicos. Isso inclui a tipagem de projetos, controle financeiro básico (orçamento estimado e custo real), cronograma planejado e real (datas de início, previsão de término e término real), mensuração da área em m² e a estruturação de endereços em um modelo separado com isolamento multi-tenant.

### Contexto
Atualmente, o modelo `Project` é muito básico (contém apenas name, description, status, address, latitude, longitude, startDate e endDate). O campo `address` é apenas uma string opcional, o que dificulta filtros, relatórios, integração com mapas e a futura geração de documentos e contratos. Além disso, faltam metadados cruciais para a gestão de obras, como área em metros quadrados, código do projeto, distinção entre previsão e término real, e orçamento.

## What Changes

### Escopo
- **Enriquecimento do schema Prisma**:
  - Introduzir o enum `ProjectType` (`RESIDENTIAL`, `COMMERCIAL`, `INDUSTRIAL`, `RENOVATION`, `INTERIOR_DESIGN`, `OTHER`).
  - Criar a entidade `Address` com isolamento de tenant (`tenantId` obrigatório e vinculado à tabela `Tenant`).
  - Alterar `Project` removendo o campo `address` string e adicionando a chave estrangeira `addressId` para a nova tabela `Address`.
  - Adicionar em `Project`: `code`, `projectType`, `estimatedBudget`, `actualCost`, `currency` (padrão BRL), `areaM2`, `expectedEndDate` e `actualEndDate`.
  - Migrar os dados existentes de `address` (string) para o campo `formattedAddress` do novo modelo `Address`, além de mapear as datas `endDate` antigas para `expectedEndDate` ou `actualEndDate`.
  - Adicionar índices de performance para os novos campos no schema Prisma.
- **Camada de Dados e Validação**:
  - Atualizar os schemas de validação Zod para criação e edição de projetos, incluindo suporte aos novos campos de endereço e metadados estruturais/financeiros.
  - Atualizar os repositories de `Project` e `Address` para garantir o isolamento de tenant em todas as queries de criação, atualização e leitura.
  - Atualizar a lógica de criação/edição para lidar com a criação e atualização do endereço associado na mesma transação.
- **Interface de Usuário (UI/UX)**:
  - Atualizar a tela de criação/edição de projetos organizando os campos em 4 seções: Dados Gerais, Localização, Planejamento e Financeiro.
  - Atualizar a listagem e cards de projetos para exibir de forma condensada o código interno, status, tipo de projeto, cidade/UF e orçamento estimado formatado em BRL.
  - Formatar valores de moeda para BRL (R$ 10.230,00), áreas para m² (120,50 m²) e datas no formato pt-BR.
- **Banco de Dados e Infraestrutura**:
  - Executar a migration do Prisma para atualizar a base de dados.
  - Atualizar o seed do banco de dados para contemplar a nova estrutura e gerar dados de teste consistentes.

### Fora de escopo
- Criação de cronograma físico-financeiro detalhado ou gerenciamento de itens de orçamento.
- Criação de medições, pagamentos, contratos ou notas fiscais.
- Integração com APIs externas de CEP (ex: ViaCEP) ou mapas (ex: Google Maps) nesta etapa.
- Criação de RLS no banco de dados.
- Criação de modelo de dados `ProjectBudget` separado; as informações financeiras permanecerão simples e acopladas ao projeto.

## Capabilities

### New Capabilities
- `project-enrichment`: Enriquecimento do domínio de Projetos/Obras com metadados estruturais, financeiros, temporais e endereço estruturado com isolamento de tenant.

### Modified Capabilities

## Impact

### Impacto técnico
- **Banco de Dados**: Alterações no schema do Prisma (`schema.prisma`), exigindo migration que converta com segurança a coluna `address` de `Project` em um registro relacionado na tabela `Address` e migre a data `endDate` antiga.
- **Backend / Server Actions**: Ações de criação e edição de projetos precisam manipular simultaneamente a criação ou alteração do endereço sob uma transação garantindo tenant isolation.
- **Validação**: Zod schemas de projetos serão expandidos para acomodar os novos campos estruturais, financeiros, temporais e de endereço.
- **Frontend**: Componentes de formulário de projeto, tabelas de listagem e cards de projeto precisam ser reestruturados para exibir e validar os novos campos com a formatação adequada em pt-BR.

### Impacto de negócio
- Permite relatórios e filtros mais avançados de projetos por tipo, cidade, estado e faixa de orçamento.
- Prepara o sistema para geração automática de diários de obra estruturados, relatórios de progresso financeiro e futura emissão de documentos.
- Melhora a percepção de valor do produto ao exibir cards e listagens de obras mais ricos e organizados para arquitetos, engenheiros e clientes.

### Riscos e decisões
- **Migração de Dados**: A migração precisa ser resiliente para não perder os endereços antigos salvos como String simples em `Project`. Criaremos uma migração Prisma que extrai esses valores para o campo `formattedAddress` do novo modelo `Address`, cria o relacionamento correto e em seguida remove o campo antigo de `Project`.
- **Valores Vazios / Nulos**: Nem todo projeto terá endereço ou orçamento inicialmente. O sistema deve tolerar campos opcionais e usar fallbacks discretos (ex: "Não informado" ou omitir a informação) sem quebrar o layout.
- **Isolamento de Endereço**: Como o modelo `Address` possui `tenantId`, devemos blindar a API para que um usuário de um tenant A jamais consiga vincular ou atualizar um endereço pertencendo a um tenant B, ou ler endereços cross-tenant.
