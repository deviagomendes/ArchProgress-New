## ADDED Requirements

### Requirement: Contexto de aplicação obrigatório
Operações server-side de negócio SHALL usar um contexto de aplicação contendo usuário autenticado, tenant resolvido e papel de acesso quando houver sessão válida.

#### Scenario: Contexto interno resolvido
- **WHEN** uma rota administrativa ou action interna executar uma operação de negócio
- **THEN** o servidor resolverá `userId`, `tenantId`, `role` e vínculo de membership ativo antes da operação

#### Scenario: Contexto de cliente resolvido
- **WHEN** uma rota do portal executar uma leitura de cliente
- **THEN** o servidor resolverá `userId`, `tenantId` e `clientProfileId` ativo antes da leitura

### Requirement: Tenant nunca vem do cliente como autoridade
A aplicação SHALL ignorar qualquer `tenantId` enviado pelo frontend como fonte de autoridade e SHALL resolver o tenant exclusivamente no servidor a partir da sessão e dos vínculos de domínio.

#### Scenario: Payload com tenant falso
- **WHEN** uma action receber input contendo `tenantId`
- **THEN** a operação não usará esse valor como contexto de tenant e usará apenas o tenant resolvido no servidor

### Requirement: Tabelas de negócio com tenant obrigatório
Todas as entidades de negócio do ArchProgress SHALL possuir `tenantId` obrigatório, exceto tabelas core gerenciadas pelo Better Auth.

#### Scenario: Modelo de domínio tenant-scoped
- **WHEN** o schema Prisma definir uma entidade de negócio como `Membership`, `ClientProfile`, `Invitation`, `Project`, `Stage`, `DiaryEntry`, `Issue`, `FileAsset` ou `AuditLog`
- **THEN** o modelo terá campo `tenantId` obrigatório e relacionamento ou índice compatível com consultas por tenant

### Requirement: Repositories filtram por tenant
Repositories e queries de negócio SHALL receber contexto de aplicação e SHALL filtrar consultas por `tenantId` em leituras e escritas.

#### Scenario: Listagem por domínio
- **WHEN** uma repository listar entidades de negócio
- **THEN** a query incluirá filtro por `tenantId` do contexto resolvido no servidor

#### Scenario: Atualização por domínio
- **WHEN** uma repository atualizar ou excluir entidade de negócio
- **THEN** a operação limitará o alvo por identificador da entidade e `tenantId` do contexto

### Requirement: Prisma direto fora da camada permitida é proibido
A aplicação SHALL evitar uso direto do Prisma em componentes React, páginas e Server Actions soltas; acesso a dados de negócio MUST passar por repositories, queries ou serviços centralizados.

#### Scenario: Componente precisa de dados
- **WHEN** um Server Component precisar renderizar dados de negócio
- **THEN** ele chamará uma query centralizada em `features/<domain>/queries` ou equivalente

#### Scenario: Action precisa escrever dados
- **WHEN** uma Server Action precisar alterar dados de negócio
- **THEN** ela validará sessão, tenant, input e permissão antes de chamar repository ou serviço do domínio

### Requirement: Separação de acesso administrativo e portal
A aplicação SHALL preparar helpers de autorização para distinguir rotas administrativas baseadas em `Membership` e rotas de portal baseadas em `ClientProfile`.

#### Scenario: Rota administrativa protegida
- **WHEN** um cliente sem membership ativa tentar acessar área administrativa
- **THEN** o helper de autorização negará o acesso

#### Scenario: Portal protegido
- **WHEN** um usuário interno sem client profile ativo tentar acessar dados do portal como cliente
- **THEN** o helper de autorização não concederá acesso automático a dados de cliente

### Requirement: Cache seguro para dados tenant-scoped
Leituras autenticadas e tenant-scoped SHALL evitar cache global compartilhado sem segmentação por usuário e tenant.

#### Scenario: Leitura autenticada
- **WHEN** uma query depender de sessão, tenant ou permissão
- **THEN** ela será tratada como dinâmica ou segmentada de forma segura para não misturar dados entre tenants

### Requirement: Testes iniciais de isolamento
A fundação técnica SHALL preparar testes ou fixtures iniciais que permitam validar que dados de um tenant não são lidos ou alterados por outro tenant.

#### Scenario: Base de teste cross-tenant
- **WHEN** testes de segurança forem executados
- **THEN** haverá estrutura para criar pelo menos dois tenants e validar negação de acesso cruzado por repositories ou helpers
