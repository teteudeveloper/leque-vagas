# Leque de Vagas · equipe `leque-vagas`

Um mural de vagas de entrada em tecnologia. Empresas publicam vagas; quem está migrando de
carreira filtra as que aceitam iniciante e se candidata ali mesmo, com a própria conta.
Projeto do curso Introdução ao Next.js (NickDev, 2026.2).

- **No ar:** https://leque-vagas.vercel.app (a Vercel publica sozinha a cada push na `main`)
- **Os dados:** a API do Leque de Vagas, no endereço da equipe **`leque-vagas`**:
  `https://aulas.umlequedetecnologia.com.br/api/leque-de-vagas/equipe/leque-vagas`.
  A documentação está em https://aulas.umlequedetecnologia.com.br/api/leque-de-vagas/docs

## A equipe

| Pessoa                | Frente                   | O que carrega                                                   |
| --------------------- | ------------------------ | --------------------------------------------------------------- |
| Matheus Ramalho       | 1 · Vaga                 | publicar, editar, arquivar, desarquivar e apagar a vaga         |
| Caio Graciano Nobrega | 2 · Empresa              | a página e o perfil da empresa, o painel da empresa             |
| João Victor Andrade   | 3 · Pessoa e candidatura | entrar, cadastro, sair, candidatura, apagar a conta             |
| Rodolfo Santiago      | 4 · Busca e números      | o mural, os filtros na URL, os números, desistir da candidatura |

## Rodar na sua máquina

Precisa do Node 20.9 ou mais novo.

```bash
npm ci
cp .env.example .env.local   # e preencha o AUTH_SECRET
npm run dev
```

Gere o `AUTH_SECRET` com
`node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.
Ele não vai para o Git (o `.gitignore` segura todo `.env*`, menos o `.env.example`, que não tem
segredo); na Vercel, fica em Settings → Environment Variables.

Para entrar, use as contas de exemplo da API (senha `leque1234`):
`ana@exemplo.com` e `bruno@exemplo.com` publicam pela Aurora Tech e pela Nuvem Rosa;
`carla@exemplo.com` é candidata. Ou crie uma conta em `/cadastro` — ela nasce candidata.

Antes de cada PR: `npm run lint`, `npm run typecheck` e `npm run build`, todos sem erro.

## Como o projeto está organizado

```text
auth.ts             Auth.js: o login é conferido pela API (POST /sessoes)
proxy.ts            a primeira tranca: sem sessão, /painel e as telas de edição vão para /entrar
lib/api.ts          o ÚNICO arquivo que conversa com a API (ler com cache e etiqueta, gravar)
lib/sessao.ts       usuarioAtual(): o crachá diz o id, a API diz o resto
lib/permissoes.ts   as regras de quem pode o quê, num arquivo só
lib/esquemas.ts     os esquemas Zod de cada formulário
app/**/acoes.ts     as Server Actions: quem chama → regra → Zod → API → updateTag
app/painel/         a área de cada pessoa (empresa ou candidata)
components/         layout, formulários, vagas e primitivos de UI (Tailwind)
```

Nenhuma página chama `fetch`, banco ou Prisma: tudo passa pelo `lib/api.ts`. O Prisma e o banco
local das aulas 06 a 10 saíram do projeto.

## As regras de negócio

As regras de quem pode o quê estão em um arquivo só, o `lib/permissoes.ts`. A tela usa para
decidir o que mostrar; a Server Action usa a mesma função para decidir se faz. A API não tem
login: se a ação não conferir, a regra não existe.

- Só a conta de empresa publica, e sempre pela empresa dela (a empresa vem da sessão, não do formulário).
- Só quem publicou edita, arquiva, desarquiva e apaga a vaga. Vaga sem dono ninguém mexe.
- Só quem fala por uma empresa edita o perfil dela.
- Só candidata se candidata, e o nome e o e-mail vêm da conta, não de um campo.
- Só a candidata desiste da candidatura dela.
- A conta criada em `/cadastro` é sempre candidata: o papel não vem do formulário.
- Apagar a conta apaga só a de quem está na sessão; quem publicou vaga precisa apagar as vagas
  antes (a API responde 409 e a mensagem aparece na tela).

Testamos cada uma tentando burlar: trocando o `id` escondido do Arquivar pelo de uma vaga de outra
empresa no DevTools, enfiando `empresaSlug` no formulário de publicar e `papel=empresa` no de
cadastro, e mandando a candidatura com uma conta de empresa. A ação recusa e a API não muda.

## Decisões

1. **As regras moram na Server Action, e não só na tela.** Esconder um botão não impede ninguém
   de mandar o formulário pelo DevTools, e a API aceita gravação de quem souber o endereço. Por
   isso toda ação começa perguntando `usuarioAtual()` e chamando a função do `lib/permissoes.ts`
   antes de gravar. Descartamos confiar no `proxy.ts` sozinho: ele só sabe _se_ alguém entrou,
   não _o que_ essa pessoa pode fazer.
2. **A ação não confia no id que vem do navegador.** No editar e no apagar, o id vai preso com
   `.bind` (não há campo para trocar); no arquivar, ele vai num campo escondido, trocável. Nos
   dois casos a ação busca a vaga na API e compara o `autorId` com quem está na sessão. A mesma
   tranca protege os dois jeitos.
3. **Um `FormularioDeVaga` só, para publicar e para editar.** Os campos são os mesmos; o que muda
   é a ação e o que já vem preenchido. Com dois formulários, uma regra nova de campo teria de ser
   lembrada duas vezes.
4. **PUT no editar, PATCH no arquivar.** O formulário de editar mostra a vaga inteira e manda a
   vaga inteira; arquivar muda um campo só (`arquivada`).
5. **Os filtros do mural ficam na URL (`?busca=&area=&senioridade=&iniciante=true`), e não num
   `useState`.** O link copiado abre filtrado, o voltar do navegador funciona e quem filtra (sem
   diferenciar acento) é a API. O preço é o `/vagas` ser dinâmico; as páginas de vaga e de
   empresa continuam pré-geradas.
6. **Os números vêm do `GET /numeros`, com a etiqueta `"vagas"`.** A API conta; o site não baixa
   todas as vagas só para somar. Como a etiqueta é a mesma das vagas, publicar ou arquivar muda
   os números na hora (`updateTag("vagas")`).
7. **A senha é conferida pela API, e o site nunca guarda senha nem hash.** No cookie do Auth.js
   vai só o id; nome, papel e empresa são perguntados à API a cada pedido, então uma conta apagada
   perde o acesso na hora.
8. **O cabeçalho pergunta a sessão pelo navegador.** Se o layout lesse a sessão no servidor, o
   site inteiro viraria dinâmico. O link "Entrar / Minha área" é só conveniência; a segurança
   está nas ações.
9. **Recusa da API é conversa; queda é exceção.** 4xx (campo inválido, e-mail repetido,
   candidatura duplicada) volta para o formulário, embaixo do campo; 5xx vai para o `error.tsx`
   com o "Tentar novamente". Todo formulário mostra "…ando" enquanto espera.

## O que quebrou no caminho

- **A área "Qualidade" não existia na API.** O `<select>` oferecia "Qualidade", mas as vagas da
  API usam "QA", e o filtro nunca achava nada. Trocamos a lista em `lib/constantes.ts`, que é a
  mesma do Zod e do formulário.
- **O `.gitignore` escondia o `.env.example`.** A regra `.env*` pegava também o arquivo de
  exemplo, e quem clonava não sabia que precisava do `AUTH_SECRET`. Acrescentamos
  `!.env.example`.

## O que ficou de fora

- Cadastro de conta de empresa pelo site: as contas de empresa são as da API. Abrir isso pelo
  formulário deixaria qualquer pessoa escolher o próprio papel, que é exatamente o que a regra
  do cadastro impede.
