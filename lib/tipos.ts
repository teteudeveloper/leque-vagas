// Só os tipos. Nenhum dado. Este arquivo não sabe de onde a vaga vem —
// e é por isso que ele continua valendo quando a fonte trocar de endereço.

export type Vaga = {
  id: string;
  titulo: string;
  empresa: string;
  empresaSlug: string;
  area: string;
  senioridade: string;
  local: string;
  aceitaIniciante: boolean;
  descricao: string;
  // Os três que a API dá, e o formulário nunca manda.
  publicadaEm: string;
  arquivada: boolean;
  autorId: string | null;
};

/** O que o formulário manda para publicar ou editar. O resto, a API dá. */
export type VagaNova = Pick<
  Vaga,
  "titulo" | "empresaSlug" | "area" | "senioridade" | "local" | "aceitaIniciante" | "descricao"
>;

/** Os filtros do mural, que moram na URL (?busca=&area=&senioridade=&iniciante=). */
export type FiltrosDoMural = {
  busca?: string;
  area?: string;
  senioridade?: string;
  iniciante?: boolean;
};

export type Empresa = {
  slug: string;
  nome: string;
  sobre: string;
  site: string;
};

/** Como a API devolve uma conta: sem a senha, nem o hash. */
export type Pessoa = {
  id: string;
  nome: string;
  email: string;
  papel: "candidata" | "empresa";
  empresaSlug: string | null;
};

export type Candidatura = {
  id: string;
  vagaId: string;
  pessoaId: string | null;
  nome: string;
  email: string;
  habilidades: string[];
  enviadaEm: string;
};

/** A candidatura com o resumo da vaga, como o GET /pessoas/{id}/candidaturas devolve. */
export type CandidaturaComVaga = Candidatura & {
  vaga: { id: string; titulo: string; empresa: string } | null;
};

export type Numeros = {
  total: number;
  aceitamIniciante: number;
  arquivadas: number;
  porArea: Record<string, number>;
  porSenioridade: Record<string, number>;
};

// O "estado" que toda Server Action de formulário devolve para o useActionState.
export type Estado = {
  ok: boolean;
  erros: Record<string, string>;
  valores: Record<string, string>;
  mensagem?: string;
};

export const ESTADO_INICIAL: Estado = { ok: false, erros: {}, valores: {} };
