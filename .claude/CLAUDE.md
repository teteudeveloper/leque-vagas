# Leque de Vagas — contexto do projeto

## Objetivo

O Leque de Vagas é uma plataforma de oportunidades em tecnologia para pessoas em transição de carreira. A experiência principal é: abrir o catálogo, filtrar rapidamente, entender uma vaga e candidatar-se com uma conta de candidata. Empresas publicam e cuidam das próprias vagas no /painel. Login com Auth.js (conferido pela API em POST /sessoes); regras de quem pode o quê em `lib/permissoes.ts`, conferidas em toda Server Action.

O projeto acompanha o curso Introdução ao Next.js, mas o código é autoral. A referência das aulas está em:

`https://aulas.umlequedetecnologia.com.br/cursos/introducao-nextjs`

## Stack

- Next.js 16 com App Router e Server Components.
- React 19 e TypeScript strict.
- Tailwind CSS 4 e componentes no padrão shadcn/ui.
- API do curso como única fonte de dados.
- Zod para validação de entrada.
- Server Actions para formulários.
- ESLint e Prettier.

## Fonte de dados

O ponto único de acesso é `lib/api.ts`. As páginas nunca devem importar Prisma, JSON ou `fetch` diretamente.

Por padrão, o frontend usa a API do curso:

```text
https://aulas.umlequedetecnologia.com.br/api/leque-de-vagas/equipe/leque-vagas
```

O nome final da URL deve ser o nome do repositório da equipe, em minúsculas, com letras, números e hífens.

O endpoint da equipe está definido em `lib/api.ts` e não existe fallback local. Uma falha da API deve aparecer no estado de erro da aplicação, sem exibir dados desatualizados como se fossem atuais.

## Contrato da API do curso

Endpoints de leitura:

```text
GET /vagas
GET /vagas/{id}
GET /empresas
GET /empresas/{slug}
GET /empresas/{slug}/vagas
GET /numeros
GET /vagas/{id}/candidaturas
GET /pessoas/{id}/candidaturas
```

Endpoints de escrita:

```text
POST /vagas
PUT /vagas/{id}
PATCH /vagas/{id}
DELETE /vagas/{id}
POST /empresas
PUT /empresas/{slug}
POST /sessoes
POST /vagas/{id}/candidaturas
DELETE /candidaturas/{id}
POST /importar
POST /restaurar
```

O `lib/api.ts` normaliza respostas diretas e respostas envelopadas em `data`, trata `404`, `409`, `422` e `5xx`, envia `Accept: application/json` e usa cache com tags apenas nas leituras.

## Arquitetura

```text
app/                         rotas, layouts, Server Actions e Route Handlers
components/layout/           cabeçalho, navegação e rodapé
components/compartilhados/   peças reutilizáveis sem regra de domínio
components/formularios/      campo, estado, erros e envio
components/inicio/           seções exclusivas da home
components/vagas/            cards, filtros, candidatura e estados de vagas
components/ui/               primitivos visuais no padrão shadcn/ui
lib/api.ts                   fachada única dos dados remotos
lib/esquemas.ts              validações Zod
lib/tipos.ts                 contratos TypeScript
```

Regras de composição:

1. Server Components por padrão.
2. `use client` somente em componentes pequenos que precisam de estado, eventos ou APIs do navegador.
3. Toda regra de domínio fica em `lib/`, Server Actions ou componentes do domínio.
4. Componentes de `ui/` não conhecem vagas, empresas ou candidaturas.
5. Páginas compõem componentes; não duplicam marcação de card, formulário ou estado vazio.
6. Toda mutação valida com Zod antes de chamar a API e revalida as tags/rotas afetadas.

## UX e visual

O layout é mobile-first e usa:

- header sticky com navegação horizontal segura em telas pequenas;
- hero com contraste forte e CTA principal claro;
- cards e campos shadcn/ui;
- filtros por busca, área, senioridade, formato e iniciantes;
- estados de loading, erro, vazio e sucesso;
- foco visível, `aria-live`, labels ligados aos campos e link para pular ao conteúdo;
- textos objetivos e destaque visual para “Aceita iniciantes”.

Não adicionar CSS manual para resolver um componente isolado. Preferir utilitários Tailwind e variantes dos componentes em `components/ui`.

## Aulas e entregas

- Aulas 01–03: rotas, componentes, Server/Client Components e Suspense.
- Aula 04: busca externa, cache, ISR, metadata e streaming.
- Aula 05: Server Actions, FormData, Zod, `useActionState` e revalidação.
- Aula 06: Route Handlers e persistência passam a ser responsabilidade da API externa.
- Aula 07: autenticação e autorização são a próxima fronteira de segurança; não considerar a interface como proteção.
- Aula 08: Tailwind, design system e acessibilidade.
- Aula 09: API do Leque de Vagas; é a única fonte deste frontend.
- Aula 10: CRUD de edição/exclusão e autorização, conforme o material ser publicado.

## Desenvolvimento

```bash
npm install
npm run dev
```

Validação obrigatória antes de commit:

```bash
npm run lint
npm run typecheck
npm run format:check
npm run build
```

## Convenções

- Commits em inglês no padrão Conventional Commits.
- Branches: `feat/nome`, `fix/nome`, `refactor/nome`, `docs/nome`.
- Nunca versionar `.env.local`, tokens, `node_modules`, `.next` ou dados sensíveis.
- Não usar `git push --force` na `main`.
- Antes de alterar a API, conferir o manual público do curso e atualizar este arquivo.
