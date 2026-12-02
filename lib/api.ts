import "server-only";
import { cache } from "react";
import type {
  Candidatura,
  CandidaturaComVaga,
  Empresa,
  FiltrosDoMural,
  Numeros,
  Pessoa,
  Vaga,
  VagaNova,
} from "@/lib/tipos";

/* ─── O ENDEREÇO ──────────────────────────────────────────────────────────
   O único lugar do projeto que sabe que a API existe. Não é segredo e é o
   mesmo em todo lugar (localhost de cada pessoa e Vercel): é isso que faz a
   equipe inteira ler e gravar o mesmo dado. */
const API = "https://aulas.umlequedetecnologia.com.br/api/leque-de-vagas/equipe/leque-vagas";

/* ─── LER ─────────────────────────────────────────────────────────────────
   GET com cache de 60 s e etiqueta. Depois de gravar, a Server Action chama
   updateTag(etiqueta) e toda página que leu aquele dado busca de novo.
   404 não é falha: é "não existe", e quem decide o que fazer é a página.
   5xx é exceção: vai para o error.tsx. */
async function ler<T>(caminho: string, etiqueta: string): Promise<T | undefined> {
  const resposta = await fetch(`${API}${caminho}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: 60, tags: [etiqueta] },
  });
  if (resposta.status === 404) return undefined;
  if (!resposta.ok) throw new Error(`GET ${caminho} respondeu ${resposta.status}`);
  return (await resposta.json()) as T;
}

/* ─── GRAVAR ──────────────────────────────────────────────────────────────
   POST, PUT, PATCH e DELETE. Recusa da API (4xx) não é exceção: é conversa,
   e volta para o formulário — os campos vêm no mesmo formato do `erros` do
   Estado. API fora do ar (5xx) lança, e o error.tsx assume. */
export type Gravou<T> =
  | { ok: true; dado: T }
  | { ok: false; status: number; erros: Record<string, string>; mensagem: string };

async function gravar<T>(metodo: string, caminho: string, corpo?: unknown): Promise<Gravou<T>> {
  const resposta = await fetch(`${API}${caminho}`, {
    method: metodo,
    headers: {
      Accept: "application/json",
      ...(corpo === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
    cache: "no-store",
  });
  if (resposta.status >= 500) throw new Error(`${metodo} ${caminho} respondeu ${resposta.status}`);
  if (resposta.status === 204) return { ok: true, dado: null as T };

  const lido = (await resposta.json().catch(() => ({}))) as {
    erro?: string;
    campos?: Record<string, string>;
  };
  if (resposta.ok) return { ok: true, dado: lido as T };
  return {
    ok: false,
    status: resposta.status,
    erros: lido.campos ?? {},
    mensagem: lido.erro ?? `A API recusou o pedido (${resposta.status}).`,
  };
}

/* ─── FRENTE 1 · VAGAS ────────────────────────────────────────────────── */

/** O mural: só as abertas (o padrão da API), da mais nova para a mais antiga. */
export const listarVagas = cache(async (filtros: FiltrosDoMural = {}): Promise<Vaga[]> => {
  const busca = new URLSearchParams();
  if (filtros.busca) busca.set("busca", filtros.busca);
  if (filtros.area) busca.set("area", filtros.area);
  if (filtros.senioridade) busca.set("senioridade", filtros.senioridade);
  if (filtros.iniciante) busca.set("iniciante", "true");
  const consulta = busca.size ? `?${busca}` : "";

  const vagas = (await ler<Vaga[]>(`/vagas${consulta}`, "vagas")) ?? [];
  // A API já ordena; a ordem aqui é a garantia do mural, e não uma suposição.
  return vagas
    .filter((vaga) => !vaga.arquivada)
    .sort((a, b) => b.publicadaEm.localeCompare(a.publicadaEm));
});

/** Uma vaga, arquivada ou não: o campo `arquivada` diz. */
export const buscarVaga = cache(async (id: string): Promise<Vaga | undefined> =>
  ler<Vaga>(`/vagas/${encodeURIComponent(id)}`, "vagas"),
);

/** Quem dá o id, a data e o nome da empresa é a API. O dono é argumento, não campo. */
export async function guardarVaga(vaga: VagaNova, autorId: string) {
  return gravar<Vaga>("POST", "/vagas", { ...vaga, autorId });
}

/** O PUT manda a vaga inteira: o que a API guarda é o que o formulário mostrou. */
export async function trocarVaga(id: string, vaga: VagaNova) {
  return gravar<Vaga>("PUT", `/vagas/${encodeURIComponent(id)}`, vaga);
}

/** Apaga a vaga e as candidaturas dela. Responde 204, sem corpo. */
export async function apagarVaga(id: string) {
  return gravar<null>("DELETE", `/vagas/${encodeURIComponent(id)}`);
}

/** Arquivar e desarquivar são o mesmo PATCH, com true ou false. */
export async function arquivarVaga(id: string, arquivada: boolean) {
  return gravar<Vaga>("PATCH", `/vagas/${encodeURIComponent(id)}`, { arquivada });
}

/** Todas as vagas que UMA conta publicou, abertas e arquivadas: o painel separa. */
export async function listarVagasDoAutor(autorId: string): Promise<Vaga[]> {
  const vagas =
    (await ler<Vaga[]>(`/vagas?autor=${encodeURIComponent(autorId)}&arquivada=todas`, "vagas")) ??
    [];
  return vagas.sort((a, b) => b.publicadaEm.localeCompare(a.publicadaEm));
}

/* ─── FRENTE 2 · EMPRESAS ─────────────────────────────────────────────── */

export const listarEmpresas = cache(
  async (): Promise<Empresa[]> => (await ler<Empresa[]>("/empresas", "empresas")) ?? [],
);

export const buscarEmpresa = cache(async (slug: string): Promise<Empresa | undefined> =>
  ler<Empresa>(`/empresas/${encodeURIComponent(slug)}`, "empresas"),
);

/** As vagas abertas de uma empresa, para o perfil público. */
export const listarVagasDaEmpresa = cache(async (slug: string): Promise<Vaga[]> => {
  const vagas = (await ler<Vaga[]>(`/empresas/${encodeURIComponent(slug)}/vagas`, "vagas")) ?? [];
  return vagas
    .filter((vaga) => !vaga.arquivada)
    .sort((a, b) => b.publicadaEm.localeCompare(a.publicadaEm));
});

/** O slug não muda: é a chave que liga a vaga à empresa. */
export async function guardarEmpresa(slug: string, empresa: Omit<Empresa, "slug">) {
  return gravar<Empresa>("PUT", `/empresas/${encodeURIComponent(slug)}`, empresa);
}

/* ─── FRENTE 3 · PESSOAS E LOGIN ──────────────────────────────────────── */

/** Quem confere a senha é a API: o site pergunta "confere?", e nunca vê o hash. */
export async function conferirLogin(email: string, senha: string): Promise<Pessoa | null> {
  const gravou = await gravar<Pessoa>("POST", "/sessoes", { email, senha });
  return gravou.ok ? gravou.dado : null;
}

/** Sem cache: o papel de alguém pode mudar, e a conta pode ter sido apagada. */
export async function buscarPessoa(id: string): Promise<Pessoa | null> {
  const resposta = await fetch(`${API}/pessoas/${encodeURIComponent(id)}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (resposta.status === 404) return null;
  if (!resposta.ok) throw new Error(`GET /pessoas/${id} respondeu ${resposta.status}`);
  return (await resposta.json()) as Pessoa;
}

/** Cria uma conta. O papel NÃO vai: sem ele, a API cria candidata. */
export async function guardarPessoa(pessoa: { nome: string; email: string; senha: string }) {
  return gravar<Pessoa>("POST", "/pessoas", pessoa);
}

/** Apaga a conta. As candidaturas vão junto; quem publicou vaga recebe 409. */
export async function apagarPessoa(id: string) {
  return gravar<null>("DELETE", `/pessoas/${encodeURIComponent(id)}`);
}

/* ─── FRENTE 3 · CANDIDATURAS ─────────────────────────────────────────── */

export async function guardarCandidatura(
  vagaId: string,
  candidatura: { nome: string; email: string; habilidades: string[] },
  pessoaId: string,
) {
  return gravar<Candidatura>("POST", `/vagas/${encodeURIComponent(vagaId)}/candidaturas`, {
    ...candidatura,
    pessoaId,
  });
}

/** Quantas pessoas se candidataram. null quando a API não sabe dizer. */
export async function contarCandidaturas(vagaId: string): Promise<number | null> {
  const candidaturas = await ler<Candidatura[]>(
    `/vagas/${encodeURIComponent(vagaId)}/candidaturas`,
    "candidaturas",
  );
  return candidaturas?.length ?? null;
}

/** As candidaturas de UMA pessoa, com o título de cada vaga. */
export async function listarCandidaturasDe(pessoaId: string): Promise<CandidaturaComVaga[]> {
  return (
    (await ler<CandidaturaComVaga[]>(
      `/pessoas/${encodeURIComponent(pessoaId)}/candidaturas`,
      "candidaturas",
    )) ?? []
  );
}

/** Uma candidatura: a ação de desistir pergunta de quem ela é. */
export async function buscarCandidatura(id: string): Promise<Candidatura | undefined> {
  return ler<Candidatura>(`/candidaturas/${encodeURIComponent(id)}`, "candidaturas");
}

export async function apagarCandidatura(id: string) {
  return gravar<null>("DELETE", `/candidaturas/${encodeURIComponent(id)}`);
}

/* ─── FRENTE 4 · NÚMEROS ──────────────────────────────────────────────────
   A API conta e devolve só os números. A etiqueta é "vagas": publicar ou
   arquivar uma vaga muda os números também. */
export const buscarNumeros = cache(async (): Promise<Numeros | undefined> =>
  ler<Numeros>("/numeros", "vagas"),
);
