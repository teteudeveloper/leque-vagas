# Leque de Vagas

Plataforma web acadêmica para descoberta de oportunidades em tecnologia, com foco em pessoas em transição de carreira e no início da jornada profissional.

O projeto apresenta vagas com informações objetivas sobre área, senioridade, localidade e abertura para iniciantes. A candidatura acontece diretamente na página da vaga, sem exigir a criação de uma conta.

## Visão geral

O Leque de Vagas foi desenvolvido como entrega prática da disciplina de desenvolvimento web e acompanha os conceitos trabalhados no curso de Introdução ao Next.js. A aplicação separa apresentação, regras de negócio, validação e comunicação com dados remotos.

O frontend consome exclusivamente a API disponibilizada pelo curso:

```text
https://aulas.umlequedetecnologia.com.br/api/leque-de-vagas/equipe/leque-vagas
```

Não existe banco de dados, Prisma, Docker ou API local neste repositório. Toda leitura e mutação de dados passa pela camada `lib/api.ts`.

## Funcionalidades

- Página inicial com apresentação da proposta e vagas em destaque.
- Catálogo de vagas atualizado pela API do curso.
- Busca por cargo, empresa, área ou localidade.
- Filtros por área, senioridade, formato de trabalho e abertura para iniciantes.
- Página de detalhes de cada vaga.
- Exibição de requisitos, descrição, empresa e vagas relacionadas.
- Candidatura sem cadastro, com validação dos dados enviados.
- Contagem de candidaturas registrada pela API.
- Perfil público das empresas.
- Edição dos dados de uma empresa.
- Publicação de novas vagas.
- Arquivamento de vagas publicadas pelo site.
- Páginas institucionais de apresentação, termos e privacidade.
- Estados de carregamento, erro, sucesso e conteúdo vazio.
- Layout responsivo para dispositivos móveis, tablets e desktops.
- Acessibilidade com foco visível, navegação por teclado, labels, `aria-live` e link para pular ao conteúdo.

## Tecnologias

- [Next.js 16](https://nextjs.org/) com App Router.
- [React 19](https://react.dev/).
- TypeScript em modo strict.
- [Tailwind CSS 4](https://tailwindcss.com/).
- Componentes no padrão [shadcn/ui](https://ui.shadcn.com/).
- Lucide React para ícones.
- Zod para validação de dados.
- Server Components por padrão.
- Server Actions para operações de formulário.
- ESLint e Prettier para qualidade e padronização.

## Requisitos

- Node.js `20.9` ou superior.
- npm `10` ou superior recomendado.
- Acesso à internet para consultar a API remota do curso.

Verifique as versões instaladas:

```bash
node --version
npm --version
```

## Instalação

Clone o repositório e entre na pasta do projeto:

```bash
git clone <URL_DO_REPOSITORIO>
cd leque-vagas
```

Instale as dependências:

```bash
npm install
```

Inicie o ambiente de desenvolvimento:

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

O endereço usado nos metadados, sitemap e robots pode ser configurado opcionalmente:

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3000 npm run dev
```

Em produção, a aplicação pode usar `NEXT_PUBLIC_SITE_URL`, `VERCEL_PROJECT_PRODUCTION_URL` ou `VERCEL_URL` para montar o endereço público.

## Scripts disponíveis

| Comando                | Finalidade                                          |
| ---------------------- | --------------------------------------------------- |
| `npm run dev`          | Inicia o servidor de desenvolvimento com Turbopack. |
| `npm run build`        | Gera a build otimizada de produção.                 |
| `npm run start`        | Inicia a aplicação a partir da build.               |
| `npm run lint`         | Executa o ESLint.                                   |
| `npm run typecheck`    | Gera os tipos de rota e verifica o TypeScript.      |
| `npm run format`       | Formata os arquivos com Prettier.                   |
| `npm run format:check` | Confere se os arquivos estão formatados.            |

Antes de entregar ou abrir um pull request, execute:

```bash
npm run format:check
npm run lint
npm run typecheck
npm run build
```

## Arquitetura

```text
app/
├── (institucional)/       Termos, privacidade e layout institucional
├── empresas/[slug]/       Perfil e edição de empresas
├── vagas/                 Catálogo, publicação e detalhes de vagas
├── error.tsx              Tratamento global de erro
├── not-found.tsx          Página para recursos inexistentes
└── layout.tsx             Shell global da aplicação

components/
├── compartilhados/        Navegação, estados e cabeçalhos reutilizáveis
├── formularios/           Campos, avisos, envio e estado de formulários
├── inicio/                Componentes exclusivos da página inicial
├── layout/                Cabeçalho, links de menu e rodapé
├── ui/                    Primitivos visuais reutilizáveis
└── vagas/                 Cards, filtros, descrições e candidatura

lib/
├── api.ts                 Única fachada de comunicação com a API remota
├── acoes.ts               Ações compartilhadas
├── constantes.ts          Áreas, senioridades, navegação e equipe
├── esquemas.ts            Schemas de validação com Zod
├── formulario.ts          Tipos e utilitários de formulários
├── tipos.ts               Contratos TypeScript
└── texto.ts               Funções de tratamento de textos
```

### Decisões de arquitetura

- As páginas usam Server Components por padrão.
- Componentes Client são usados somente quando há estado, evento ou API do navegador.
- A camada `lib/api.ts` centraliza `fetch`, normalização de respostas, cache e tratamento de erros.
- Páginas e componentes não importam JSON, Prisma ou `fetch` diretamente.
- Formulários utilizam Server Actions e validam os dados com Zod antes da chamada externa.
- Componentes em `components/ui` são genéricos e não conhecem regras específicas de vagas ou empresas.
- Dados do catálogo não possuem fallback local: se a API estiver indisponível, a aplicação exibe o estado de erro correspondente.

## API consumida

A camada de integração está em [`lib/api.ts`](./lib/api.ts). Entre os recursos utilizados estão:

```text
GET    /vagas
GET    /vagas/{id}
GET    /empresas
GET    /empresas/{slug}
GET    /vagas/{id}/candidaturas
POST   /vagas
PATCH  /vagas/{id}
POST   /vagas/{id}/candidaturas
PUT    /empresas/{slug}
```

As respostas diretas e respostas envelopadas em `data` são normalizadas pela aplicação. Erros HTTP de validação, conflito, recurso inexistente e indisponibilidade do servidor são tratados pela mesma camada.

## Fluxos principais

### Buscar uma vaga

1. A pessoa acessa `/vagas`.
2. O servidor consulta o catálogo remoto.
3. O componente de filtros aplica busca e filtros no cliente.
4. A pessoa abre `/vagas/[id]` para consultar os detalhes.

### Candidatar-se

1. A pessoa preenche o formulário na página da vaga.
2. A Server Action valida os campos com Zod.
3. A aplicação envia a candidatura para a API do curso.
4. O resultado é apresentado no próprio formulário, sem redirecionamento obrigatório.

### Publicar uma vaga

1. A empresa acessa `/vagas/nova`.
2. O formulário coleta empresa, área, senioridade, formato, descrição e indicação para iniciantes.
3. Os dados são validados antes do envio.
4. A API recebe a nova vaga e a aplicação revalida as páginas afetadas.

## Acessibilidade e responsividade

O projeto utiliza uma abordagem mobile-first e contempla:

- navegação por teclado;
- foco visível;
- link de acessibilidade para pular ao conteúdo;
- labels associados aos campos;
- mensagens anunciadas por `role="alert"` ou `role="status"`;
- contagem de resultados com `aria-live`;
- contraste e estados de interação definidos para o tema escuro;
- grids adaptáveis para diferentes larguras de viewport.

## Organização para desenvolvimento em equipe

Crie uma branch específica para cada tarefa:

```bash
git switch main
git pull origin main
git switch -c feat/nome-da-tarefa
```

Use nomes de branch objetivos:

```text
feat/filtros-de-vagas
fix/erro-candidatura
refactor/componentes-de-layout
docs/readme-do-projeto
```

Padrão recomendado para commits:

```text
feat: add vacancy filters
fix: handle remote api errors
refactor: organize shared layout components
docs: add project setup guide
```

Antes de abrir um pull request:

```bash
npm run format:check
npm run lint
npm run typecheck
npm run build
git status
```

Não faça `git push --force` na branch `main`. Alterações devem passar por revisão e integração controlada.

## Equipe

- Matheus Ramalho
- Caio Graciano Nobrega
- Rodolfo Santiago
- João Victor Andrade

## Contexto acadêmico

Projeto desenvolvido como atividade acadêmica prática, aplicando conceitos de Next.js, React, TypeScript, componentização, Server Components, Server Actions, validação, consumo de API, responsividade e acessibilidade.

As informações de vagas e empresas apresentadas pela plataforma pertencem ao catálogo disponibilizado pela API do curso e devem ser consideradas parte do ambiente acadêmico da disciplina.
