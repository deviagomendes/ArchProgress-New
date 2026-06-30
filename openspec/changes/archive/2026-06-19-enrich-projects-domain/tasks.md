## 1. Banco de Dados e Schema Prisma

- [x] 1.1 Atualizar `prisma/schema.prisma` adicionando o enum `ProjectType`, o modelo `Address` e os novos campos/índices no modelo `Project`.
- [x] 1.2 Criar uma nova migration Prisma segura que popule a tabela `Address` a partir dos dados legados do campo `address` string, mapeie `endDate` para `expectedEndDate` e finalmente remova a coluna antiga de endereço.
- [x] 1.3 Executar o comando de migração do Prisma e atualizar a geração do Prisma Client.
- [x] 1.4 Criar ou atualizar `prisma/seed.ts` para incluir os novos campos estruturais, temporais e de endereço nos projetos semeados.

## 2. Validação e Tipagem

- [x] 2.1 Atualizar os DTOs e interfaces TypeScript no arquivo `src/features/projects/types.ts` para comportar a nova estrutura de `Address` e campos enriquecidos de `Project`.
- [x] 2.2 Atualizar as validações Zod no arquivo `src/lib/validations/project-schemas.ts` com coerção de dados e tratamento correto de campos numéricos decimais e opcionais de endereço.

## 3. Camada de Persistência (Repository e Queries)

- [x] 3.1 Atualizar as queries no arquivo `src/features/projects/queries/get-projects.ts` para incluir o relacionamento do endereço nas buscas e mapeá-lo devidamente para os DTOs.
- [x] 3.2 Atualizar o repository `src/features/projects/repository/project-repository.ts` implementando a criação/edição atômica sob transações do Prisma do projeto e endereço, garantindo tenantId idênticos e isolados.

## 4. Server Actions e Segurança

- [x] 4.1 Atualizar a Server Action de criação em `src/features/projects/actions/create-project.ts` para receber e passar os novos dados para a repository.
- [x] 4.2 Criar a Server Action de atualização/edição de projetos em `src/features/projects/actions/update-project.ts` para gerenciar a edição do projeto e endereço sob a mesma transação.
- [x] 4.3 Implementar testes de isolamento cross-tenant para criação, edição e leitura dos dados enriquecidos de projeto e endereço.

## 5. Interface Gráfica (UI/UX)

- [x] 5.1 Atualizar a listagem e os cards de projetos em `src/app/(main)/dashboard/projects/_components/projects-list.tsx` para renderizar o código interno, tipo de projeto, cidade/UF, data prevista de término e orçamento formatado em BRL.
- [x] 5.2 Atualizar o formulário de criação de projetos em `src/app/(main)/dashboard/projects/_components/create-project-form.tsx` organizando os novos campos em seções (Dados Gerais, Localização, Planejamento, Financeiro).
- [x] 5.3 Implementar a funcionalidade e formulário de edição de projetos (modal ou formulário no detalhe) estruturado com as mesmas seções de campos.
- [x] 5.4 Atualizar a página de detalhes em `src/app/(main)/dashboard/projects/[projectId]/_components/project-detail.tsx` para exibir as informações financeiras, planejamento e endereço completo formatados devidamente em pt-BR.

## 6. Verificação e Homologação

- [x] 6.1 Executar a suite de testes automatizados e verificar se todos os cenários passam.
- [x] 6.2 Validar compilação de tipos TypeScript com `npm run typecheck`.
- [x] 6.3 Executar o linter e o formatador para garantir a qualidade e padrão de escrita do código.
