## ADDED Requirements

### Requirement: Internal users can list project stages
O sistema SHALL permitir que usuários internos autorizados visualizem as etapas de um projeto acessível.

#### Scenario: Internal user views stages
- **WHEN** um usuário interno abre o detalhe de um projeto acessível
- **THEN** o sistema exibe as etapas vinculadas ao projeto em ordem consistente

#### Scenario: Stages are scoped by project and tenant
- **WHEN** existem etapas em projetos de tenants diferentes
- **THEN** o sistema não mistura etapas entre tenants ou projetos

### Requirement: Admin can create project stages
O sistema SHALL permitir que admins criem etapas para projetos do tenant ativo.

#### Scenario: Admin creates stage
- **WHEN** um admin envia dados válidos para uma etapa de um projeto acessível
- **THEN** o sistema cria a etapa associada ao projeto e tenant corretos

#### Scenario: Stage creation for inaccessible project
- **WHEN** um usuário tenta criar etapa em projeto não acessível
- **THEN** o sistema rejeita a operação sem criar etapa

### Requirement: Internal users can update stage status and progress
O sistema SHALL permitir que usuários internos autorizados atualizem status e progresso simples de etapas acessíveis.

#### Scenario: Stage progress is updated
- **WHEN** um usuário interno autorizado atualiza o progresso de uma etapa
- **THEN** o sistema persiste o novo progresso e reflete o valor no projeto

#### Scenario: Invalid progress is rejected
- **WHEN** um usuário envia progresso fora do intervalo permitido
- **THEN** o sistema rejeita a atualização com erro seguro

### Requirement: Stage progress is visible to clients
O sistema SHALL tornar etapas e progresso visíveis no portal para clientes vinculados ao projeto.

#### Scenario: Linked client views stages
- **WHEN** um cliente vinculado acessa o projeto no portal
- **THEN** o sistema exibe as etapas e seus estados/progresso
