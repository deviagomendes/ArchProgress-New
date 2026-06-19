## ADDED Requirements

### Requirement: Internal users can list accessible projects
O sistema SHALL permitir que usuários internos autenticados visualizem uma lista de projetos/obras acessíveis no tenant ativo.

#### Scenario: Admin lists tenant projects
- **WHEN** um admin autenticado acessa a listagem de projetos
- **THEN** o sistema exibe somente projetos do tenant ativo

#### Scenario: Client cannot list internal projects
- **WHEN** um usuário cliente tenta acessar a listagem administrativa de projetos
- **THEN** o sistema nega acesso à área administrativa

### Requirement: Admin can create a project
O sistema SHALL permitir que somente admins criem projetos/obras no tenant ativo.

#### Scenario: Admin creates draft project
- **WHEN** um admin envia dados válidos para criar um projeto
- **THEN** o sistema cria o projeto no tenant ativo com status inicial apropriado

#### Scenario: Non-admin cannot create project
- **WHEN** um colaborador sem permissão de admin tenta criar um projeto
- **THEN** o sistema rejeita a operação sem criar registro

### Requirement: Project detail shows core execution context
O sistema SHALL exibir uma página de detalhe do projeto com informações principais, clientes vinculados e etapas do projeto.

#### Scenario: Internal user opens project detail
- **WHEN** um usuário interno autorizado abre o detalhe de um projeto acessível
- **THEN** o sistema exibe dados básicos do projeto, clientes vinculados e etapas cadastradas

#### Scenario: User opens project from another tenant
- **WHEN** um usuário interno tenta abrir um projeto de outro tenant
- **THEN** o sistema não retorna os dados do projeto

### Requirement: Project progress is derived from stages
O sistema SHALL calcular o progresso do projeto a partir das etapas cadastradas usando uma regra simples e determinística.

#### Scenario: Project has stages with progress
- **WHEN** um projeto possui etapas com progresso registrado
- **THEN** o sistema exibe o progresso consolidado calculado a partir dessas etapas

#### Scenario: Project has no stages
- **WHEN** um projeto não possui etapas cadastradas
- **THEN** o sistema exibe progresso inicial sem erro
