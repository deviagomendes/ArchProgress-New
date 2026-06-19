## 1. Reconhecimento e contratos de domínio

- [x] 1.1 Revisar `prisma/schema.prisma` para confirmar campos e relações disponíveis em `Project`, `ClientProfile`, `ClientProjectAccess` e `Stage`.
- [x] 1.2 Definir tipos de DTO para listagem/detalhe de projetos, clientes, etapas e portal sem expor objetos Prisma diretamente para a UI.
- [x] 1.3 Confirmar regra inicial de cálculo de progresso do projeto com base nos campos existentes de etapa.
- [x] 1.4 Identificar rotas atuais placeholder em dashboard que serão substituídas por telas funcionais.

## 2. Projetos internos

- [x] 2.1 Criar schemas Zod para criação de projeto e validação de identificadores de projeto.
- [x] 2.2 Implementar repository/service de projetos com queries sempre filtradas por `tenantId`.
- [x] 2.3 Implementar Server Action para criar projeto usando `resolveInternalContext()` e exigindo permissão de admin.
- [x] 2.4 Implementar query interna para listar projetos acessíveis do tenant ativo.
- [x] 2.5 Implementar query interna para obter detalhe de projeto com clientes vinculados e etapas.
- [x] 2.6 Substituir página placeholder de projetos por listagem real com estado vazio e ação de criar projeto.
- [x] 2.7 Criar página de detalhe do projeto com resumo, progresso, clientes vinculados e lista de etapas.

## 3. Clientes internos

- [x] 3.1 Criar schemas Zod para cadastro de cliente e vínculo cliente-projeto.
- [x] 3.2 Implementar repository/service de clientes com queries filtradas por `tenantId`.
- [x] 3.3 Implementar Server Action para cadastrar cliente usando `resolveInternalContext()` e exigindo permissão de admin.
- [x] 3.4 Implementar Server Action para vincular cliente a projeto do mesmo tenant.
- [x] 3.5 Implementar Server Action ou operação equivalente para revogar/desativar vínculo de cliente com projeto.
- [x] 3.6 Substituir página placeholder de clientes por listagem real com estado vazio e ação de cadastrar cliente.
- [x] 3.7 Adicionar UI no detalhe do projeto para visualizar e gerenciar clientes vinculados.

## 4. Etapas de projeto

- [x] 4.1 Criar schemas Zod para criação de etapa e atualização de status/progresso.
- [x] 4.2 Implementar repository/service de etapas com escopo por `tenantId` e `projectId`.
- [x] 4.3 Implementar Server Action para criar etapa em projeto acessível.
- [x] 4.4 Implementar Server Action para atualizar status/progresso de etapa em projeto acessível.
- [x] 4.5 Implementar utilitário testável para calcular progresso consolidado do projeto a partir das etapas.
- [x] 4.6 Adicionar UI no detalhe do projeto para criar etapas e atualizar progresso/status.
- [x] 4.7 Garantir que a listagem de etapas use ordenação consistente.

## 5. Portal do cliente

- [x] 5.1 Criar estrutura inicial de rotas/páginas do portal do cliente conforme convenções do App Router.
- [x] 5.2 Implementar service/query de portal usando `resolvePortalContext()` e filtrando por `ClientProjectAccess` e `tenantId`.
- [x] 5.3 Implementar listagem de projetos vinculados no portal com estado vazio claro.
- [x] 5.4 Implementar detalhe de projeto no portal com resumo, status, progresso e etapas.
- [x] 5.5 Garantir que clientes não vejam dados internos fora do escopo desta mudança.
- [x] 5.6 Criar apresentação visual do portal mais simples e orientada a leitura que o dashboard administrativo.

## 6. Autorização, cache e segurança

- [x] 6.1 Garantir que mutações administrativas rejeitem usuários sem Membership ativa.
- [x] 6.2 Garantir que criação de projeto, cliente, vínculo e etapa exija perfil admin quando aplicável.
- [x] 6.3 Garantir que rotas do portal rejeitem usuários sem ClientProfile ativo.
- [x] 6.4 Garantir que dados autenticados e multi-tenant não usem cache compartilhado inseguro.
- [x] 6.5 Padronizar mensagens de erro seguras sem expor detalhes internos.

## 7. Testes

- [x] 7.1 Adicionar testes para repository/service de projetos provando isolamento por tenant.
- [x] 7.2 Adicionar testes para cadastro/listagem de clientes provando isolamento por tenant.
- [x] 7.3 Adicionar testes para impedir vínculo cliente-projeto entre tenants diferentes.
- [x] 7.4 Adicionar testes para etapas provando escopo por projeto e tenant.
- [x] 7.5 Adicionar testes para cálculo de progresso consolidado do projeto.
- [x] 7.6 Adicionar testes para portal listar somente projetos vinculados ao cliente autenticado.
- [x] 7.7 Adicionar testes para negar acesso administrativo a clientes e negar portal a usuários sem ClientProfile.

## 8. Validação final

- [x] 8.1 Executar lint/format/typecheck conforme scripts do projeto.
- [x] 8.2 Executar testes automatizados relevantes.
- [ ] 8.3 Fazer revisão manual do fluxo: criar projeto, cadastrar cliente, vincular cliente, criar etapas e visualizar no portal.
- [x] 8.4 Verificar textos de interface em português do Brasil e nomes de código em inglês.
- [x] 8.5 Registrar follow-ups fora do escopo para diário, arquivos, pendências, convites e dashboard analítico.

### Follow-ups fora do escopo

- Implementar convites completos por e-mail para clientes e usuários internos.
- Implementar diário de obra vinculado ao projeto.
- Implementar arquivos/anexos com visibilidade interna/cliente.
- Implementar pendências/issues com responsáveis e status operacional.
- Evoluir dashboard analítico com métricas agregadas do escritório e projetos.
