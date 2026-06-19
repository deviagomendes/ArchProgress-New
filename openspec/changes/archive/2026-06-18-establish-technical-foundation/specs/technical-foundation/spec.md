## ADDED Requirements

### Requirement: Estrutura base da aplicação
A aplicação SHALL usar Next.js App Router com TypeScript e SHALL organizar código de produto em camadas claras para rotas, componentes, features, bibliotecas compartilhadas e Prisma.

#### Scenario: Estrutura modular criada
- **WHEN** a fundação técnica estiver implementada
- **THEN** o projeto conterá uma estrutura reconhecível para `app/`, `components/`, `features/`, `lib/` e `prisma/`

#### Scenario: Domínio fora da UI
- **WHEN** lógica de autenticação, tenant, permissões, banco ou storage for necessária
- **THEN** ela estará em `features/` ou `lib/`, não embutida diretamente em componentes visuais reutilizáveis

### Requirement: Tooling de qualidade configurado
A aplicação SHALL configurar TypeScript estrito, aliases de importação, lint e format para sustentar desenvolvimento consistente.

#### Scenario: Typecheck disponível
- **WHEN** o comando de verificação de tipos for executado
- **THEN** ele validará o código TypeScript da aplicação sem depender de configuração manual externa

#### Scenario: Imports por alias
- **WHEN** arquivos internos importarem módulos compartilhados
- **THEN** eles poderão usar aliases configurados em vez de caminhos relativos longos

### Requirement: Branding inicial do ArchProgress
A aplicação SHALL substituir a identidade genérica do template por branding inicial do ArchProgress sem abandonar shadcn/ui e a base visual do template.

#### Scenario: Shell com identidade do produto
- **WHEN** o usuário acessar a aplicação base
- **THEN** nomes, metadados e elementos principais de navegação refletirão ArchProgress em vez do domínio genérico do template

### Requirement: Prisma configurado para PostgreSQL
A aplicação SHALL configurar Prisma para PostgreSQL/Neon e SHALL expor um Prisma Client centralizado para uso server-side.

#### Scenario: Prisma Client centralizado
- **WHEN** código servidor precisar acessar o banco
- **THEN** ele usará o client centralizado definido em `lib/db` ou caminho equivalente

#### Scenario: Schema inicial disponível
- **WHEN** a geração do Prisma for executada
- **THEN** o schema inicial deverá ser válido para PostgreSQL e gerar o client sem erros de schema

### Requirement: Better Auth configurado
A aplicação SHALL configurar Better Auth como mecanismo único de autenticação para usuários, sessões, contas e verificações.

#### Scenario: Rota de autenticação exposta
- **WHEN** a aplicação precisar atender requisições de autenticação
- **THEN** ela terá um Route Handler compatível com Better Auth no App Router

#### Scenario: Sem autenticação paralela de cliente
- **WHEN** um cliente precisar autenticar no futuro portal
- **THEN** ele deverá usar o mesmo core de usuário/sessão do Better Auth, diferenciado por perfil de domínio

### Requirement: Vercel Blob preparado
A aplicação SHALL configurar helpers server-side para Vercel Blob e SHALL validar arquivos antes de persistir metadados de upload.

#### Scenario: Helper de storage disponível
- **WHEN** uma feature precisar enviar ou referenciar arquivo
- **THEN** ela usará helper central de storage em vez de chamar Vercel Blob diretamente da UI

#### Scenario: Validação de arquivo definida
- **WHEN** um upload for processado pelo servidor
- **THEN** a base técnica deverá oferecer validação de tipo, tamanho e contexto antes de salvar metadados

### Requirement: Variáveis de ambiente documentadas
A aplicação SHALL documentar variáveis obrigatórias para banco, autenticação e storage em arquivo de exemplo sem expor segredos reais.

#### Scenario: Ambiente configurável
- **WHEN** um desenvolvedor preparar o projeto localmente
- **THEN** ele encontrará nomes de variáveis necessárias para `DATABASE_URL`, `DIRECT_DATABASE_URL`, Better Auth e Vercel Blob
