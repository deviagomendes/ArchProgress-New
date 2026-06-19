## ADDED Requirements

### Requirement: Client can access authenticated portal
O sistema SHALL fornecer uma área de portal acessível somente para usuários com perfil de cliente ativo.

#### Scenario: Client opens portal
- **WHEN** um usuário autenticado com ClientProfile ativo acessa o portal
- **THEN** o sistema exibe a experiência do portal do cliente

#### Scenario: Internal-only user opens portal
- **WHEN** um usuário sem ClientProfile ativo tenta acessar o portal
- **THEN** o sistema nega acesso ao portal

### Requirement: Client sees only linked projects
O sistema SHALL listar no portal somente projetos explicitamente vinculados ao perfil do cliente autenticado.

#### Scenario: Client has linked projects
- **WHEN** um cliente acessa a listagem do portal
- **THEN** o sistema exibe somente projetos vinculados a esse cliente

#### Scenario: Client has no linked projects
- **WHEN** um cliente sem projetos vinculados acessa o portal
- **THEN** o sistema exibe um estado vazio claro e sem erro

#### Scenario: Client cannot see another client's project
- **WHEN** dois clientes possuem vínculos diferentes no mesmo tenant
- **THEN** cada cliente vê somente seus próprios projetos vinculados

### Requirement: Client can view project progress summary
O sistema SHALL permitir que clientes vinculados visualizem um resumo do projeto com status, progresso e etapas.

#### Scenario: Client opens linked project
- **WHEN** um cliente abre um projeto ao qual está vinculado
- **THEN** o sistema exibe informações básicas do projeto, progresso consolidado e etapas

#### Scenario: Client opens unlinked project
- **WHEN** um cliente tenta abrir um projeto sem vínculo explícito
- **THEN** o sistema não retorna os dados do projeto

### Requirement: Portal uses client-safe presentation
O sistema SHALL apresentar dados do portal em uma interface mais simples e visual que a interface administrativa.

#### Scenario: Client views portal dashboard
- **WHEN** um cliente acessa o portal
- **THEN** o sistema apresenta cards, status e progresso com linguagem clara em português do Brasil
