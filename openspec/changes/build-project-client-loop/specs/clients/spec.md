## ADDED Requirements

### Requirement: Internal users can list tenant clients
O sistema SHALL permitir que usuários internos autorizados visualizem clientes pertencentes ao tenant ativo.

#### Scenario: Admin lists clients
- **WHEN** um admin acessa a listagem de clientes
- **THEN** o sistema exibe somente clientes do tenant ativo

#### Scenario: Tenant isolation for clients
- **WHEN** existem clientes em múltiplos tenants
- **THEN** a listagem de um tenant não inclui clientes de outro tenant

### Requirement: Admin can register a client profile
O sistema SHALL permitir que admins cadastrem clientes no tenant ativo para posterior vínculo com projetos.

#### Scenario: Admin creates client
- **WHEN** um admin envia dados válidos de cliente
- **THEN** o sistema cria um perfil de cliente associado ao tenant ativo

#### Scenario: Invalid client data
- **WHEN** um admin envia dados inválidos de cliente
- **THEN** o sistema rejeita a operação com erro seguro e compreensível

### Requirement: Admin can link client to project
O sistema SHALL permitir que admins vinculem explicitamente um cliente a um projeto do mesmo tenant.

#### Scenario: Admin links client and project
- **WHEN** um admin seleciona um cliente e um projeto do mesmo tenant
- **THEN** o sistema cria o vínculo de acesso do cliente ao projeto

#### Scenario: Cross-tenant link is rejected
- **WHEN** um admin tenta vincular cliente e projeto de tenants diferentes
- **THEN** o sistema rejeita a operação sem criar vínculo

### Requirement: Client links are revocable without deleting history
O sistema SHALL permitir que o acesso de um cliente a um projeto seja removido ou desativado sem apagar o histórico do projeto.

#### Scenario: Admin revokes client access
- **WHEN** um admin remove o vínculo de um cliente com um projeto
- **THEN** o cliente deixa de ver o projeto no portal
