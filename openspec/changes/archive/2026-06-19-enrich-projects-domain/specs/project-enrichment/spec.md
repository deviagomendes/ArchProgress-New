## ADDED Requirements

### Requirement: Enum ProjectType
A aplicação SHALL suportar a categorização de projetos por tipo usando o enum ProjectType contendo os valores: RESIDENTIAL, COMMERCIAL, INDUSTRIAL, RENOVATION, INTERIOR_DESIGN, OTHER.

#### Scenario: Atribuição de tipo de projeto
- **WHEN** um projeto é cadastrado ou editado com um tipo de projeto selecionado
- **THEN** o tipo do projeto é persistido no banco usando o valor correspondente do enum ProjectType

### Requirement: Modelo Address com isolamento de tenant
A aplicação SHALL possuir um modelo Address persistido de forma estruturada, associado a um Tenant obrigatório, garantindo que endereços nunca cruzem barreiras de tenants.

#### Scenario: Criação de endereço isolado
- **WHEN** um endereço é criado para um projeto
- **THEN** o tenantId do endereço é obrigatoriamente igual ao tenantId do projeto e resolvido no servidor

### Requirement: Novos campos estruturais, temporais e financeiros no Project
O modelo Project SHALL conter campos para código interno, tipo de projeto, orçamento estimado, custo real, moeda padrão BRL, área em m², data de início, data prevista de término e data real de término.

#### Scenario: Persistência de dados enriquecidos de projeto
- **WHEN** um projeto for salvo com código interno, tipo, orçamento, custo, área e datas
- **THEN** as informações são salvas no banco no modelo Project com os respectivos tipos e decimais com duas casas de precisão

### Requirement: Validação de input com Zod para Projetos
A aplicação SHALL validar todos os dados de projeto e endereço na criação e edição usando Zod, aceitando campos opcionais de forma segura e tratando o endereço como opcional.

#### Scenario: Dados de endereço vazios
- **WHEN** um projeto é criado com todos os campos de endereço em branco ou nulos
- **THEN** a validação Zod passa e o projeto é salvo com addressId igual a null

### Requirement: Transação na criação/edição e segurança multi-tenant
A aplicação SHALL criar ou atualizar o modelo Address e Project dentro de uma mesma transação do banco de dados, validando que o endereço pertence ao mesmo tenant.

#### Scenario: Edição de projeto com novo endereço
- **WHEN** um projeto existente sem endereço é atualizado com novas informações de endereço
- **THEN** o banco cria o registro Address na mesma transação, vincula o id no Project e associa o mesmo tenantId nos dois registros

### Requirement: Organização e visualização estruturada na UI
A interface de criação/edição SHALL exibir os campos organizados em seções: Dados Gerais, Localização, Planejamento e Financeiro. A listagem de projetos SHALL exibir de forma compacta e formatada o código interno, status, tipo de projeto, cidade/UF, orçamento estimado e data prevista.

#### Scenario: Formatação de valores
- **WHEN** a UI exibir orçamento, área e datas do projeto
- **THEN** o orçamento é formatado em BRL (ex: R$ 10.230,00), a área como m² (ex: 120,50 m²) e datas respeitando o locale pt-BR
