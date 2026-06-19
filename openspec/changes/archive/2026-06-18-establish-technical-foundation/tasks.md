## 1. Preparação da base e tooling

- [x] 1.1 Confirmar o estado atual do template `next-shadcn-admin-dashboard-baseui` no repositório e remover rotas, textos e exemplos que conflitem com o domínio ArchProgress.
- [x] 1.2 Ajustar branding inicial da aplicação: nome ArchProgress, metadados, shell principal, navegação base e textos visíveis em português do Brasil.
- [x] 1.3 Configurar ou revisar TypeScript estrito, aliases de importação e scripts de `typecheck`, `lint` e `format`.
- [x] 1.4 Criar arquivo de exemplo de ambiente com variáveis para banco, Better Auth e Vercel Blob, sem segredos reais.

## 2. Estrutura modular

- [x] 2.1 Criar a estrutura inicial de `features/` para `auth`, `tenants`, `clients`, `projects`, `stages`, `diary`, `issues`, `files` e `portal`.
- [x] 2.2 Criar a estrutura inicial de `lib/` para `auth`, `db`, `tenant`, `permissions`, `storage` e `validations`.
- [x] 2.3 Definir convenções iniciais de arquivos por domínio, incluindo `queries`, `repository`, `actions` e `schemas` quando aplicável.
- [x] 2.4 Garantir que componentes visuais reutilizáveis não contenham lógica de banco, tenant ou autorização.

## 3. Prisma e schema inicial

- [x] 3.1 Instalar/configurar Prisma para PostgreSQL e criar ou revisar `prisma/schema.prisma` com URLs adequadas para runtime e migrations.
- [x] 3.2 Configurar `lib/db` com Prisma Client singleton seguro para ambiente Next.js/serverless.
- [x] 3.3 Integrar o schema core exigido pelo Better Auth para Prisma conforme a versão instalada.
- [x] 3.4 Criar modelos de domínio iniciais: `Tenant`, `Membership`, `ClientProfile`, `Invitation`, `Project`, `ProjectMember`, `ClientProjectAccess`, `Stage`, `StageChecklistItem`, `DiaryEntry`, `Issue`, `FileAsset` e `AuditLog`.
- [x] 3.5 Adicionar enums, relacionamentos, índices e uniques tenant-scoped necessários para a fundação multi-tenant.
- [x] 3.6 Executar geração Prisma e corrigir qualquer erro de schema.

## 4. Better Auth e sessão

- [x] 4.1 Configurar Better Auth em `lib/auth` usando as variáveis de ambiente previstas.
- [x] 4.2 Criar o Route Handler do App Router para autenticação em `app/api/auth/[...all]/route.ts` ou rota equivalente exigida pela biblioteca.
- [x] 4.3 Criar helpers server-side para obter sessão atual e usuário autenticado sem duplicar lógica de autenticação.
- [x] 4.4 Garantir que a fundação não crie autenticação paralela nem senha própria para clientes.

## 5. Contexto, tenant e permissões

- [x] 5.1 Definir o tipo `AppContext` com `userId`, `tenantId`, `role`, `membershipId` e `clientProfileId` quando aplicável.
- [x] 5.2 Implementar helper para resolver contexto interno a partir de sessão e `Membership` ativa.
- [x] 5.3 Implementar helper para resolver contexto de portal a partir de sessão e `ClientProfile` ativo.
- [x] 5.4 Implementar helpers de autorização para negar cliente em rotas administrativas e negar acesso automático de usuário interno ao portal de cliente.
- [x] 5.5 Garantir que nenhum helper aceite `tenantId` vindo do frontend como fonte de autoridade.

## 6. Repositories, queries e guardrails de banco

- [x] 6.1 Criar exemplos iniciais de repository/query tenant-scoped em pelo menos um domínio de negócio.
- [x] 6.2 Padronizar assinaturas de repositories para receber `AppContext` e aplicar `tenantId` em leituras e escritas.
- [x] 6.3 Adicionar uma verificação simples ou documentação técnica no repositório indicando que Prisma direto fora de `lib/db` e repositories/queries é proibido.
- [x] 6.4 Revisar o código existente e remover usos diretos de Prisma em páginas, componentes ou Server Actions soltas, se existirem.

## 7. Storage com Vercel Blob

- [x] 7.1 Instalar/configurar dependência de Vercel Blob e helper server-side em `lib/storage`.
- [x] 7.2 Definir validações iniciais para MIME types permitidos, tamanho máximo e categorias de arquivo do MVP.
- [x] 7.3 Criar função base para montar path de Blob no formato tenant/projeto sem expor lógica de path na UI.
- [x] 7.4 Preparar repository ou helper de `FileAsset` para persistir metadados com `tenantId`, `projectId`, usuário, visibilidade e dados do Blob.

## 8. Validação e testes

- [x] 8.1 Configurar estratégia inicial de testes adequada ao projeto para helpers server-side e repositories.
- [x] 8.2 Criar fixtures ou factories para pelo menos dois tenants, memberships e client profiles.
- [x] 8.3 Adicionar teste de que repository/query tenant-scoped não lê dados de outro tenant.
- [x] 8.4 Adicionar teste de que payload com `tenantId` falso não altera o contexto resolvido no servidor.
- [x] 8.5 Adicionar verificação de que leituras autenticadas tenant-scoped não usam cache global inseguro quando dependerem de sessão.

## 9. Verificação final

- [x] 9.1 Executar geração Prisma e validar que o client é gerado com sucesso.
- [x] 9.2 Executar `typecheck`, `lint` e testes configurados.
- [x] 9.3 Revisar arquivos criados para garantir que textos de UI estejam em português do Brasil e código em inglês.
- [x] 9.4 Revisar a fundação contra os requisitos das specs `technical-foundation` e `multi-tenant-guardrails`.
