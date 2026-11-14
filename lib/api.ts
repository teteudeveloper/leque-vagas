import { cache } from "react";
import type { Candidatura, Empresa, Vaga, VagaListada } from "@/lib/tipos";

const API_BASE_URL =
  "https://aulas.umlequedetecnologia.com.br/api/leque-de-vagas/equipe/leque-vagas";

export class ApiRemotaError extends Error {
  constructor(
    public status: number,
    message: string,
    public campos: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiRemotaError";
  }
}

function respostaDados<T>(resposta: T | { data: T }): T {
  if (typeof resposta === "object" && resposta !== null && "data" in resposta) return resposta.data;
  return resposta as T;
}

async function pedirApi<T>(caminho: string, init?: RequestInit, etiqueta = "vagas"): Promise<T> {
  const resposta = await fetch(`${API_BASE_URL}${caminho}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
    ...(init?.method ? {} : { next: { revalidate: 60, tags: [etiqueta] } }),
  });
  if (resposta.status === 204) return undefined as T;
  const corpo = (await resposta.json().catch(() => ({}))) as {
    data?: T;
    erro?: string;
    message?: string;
    campos?: Record<string, string>;
  };
  if (!resposta.ok)
    throw new ApiRemotaError(
      resposta.status,
      corpo.erro ?? corpo.message ?? `A API respondeu ${resposta.status}.`,
      corpo.campos,
    );
  return respostaDados(corpo as T | { data: T });
}

async function lerApi<T>(caminho: string, etiqueta: string): Promise<T | undefined> {
  try {
    return await pedirApi<T>(caminho, undefined, etiqueta);
  } catch (erro) {
    if (erro instanceof ApiRemotaError && erro.status === 404) return undefined;
    throw erro;
  }
}

export const listarEmpresas = cache(
  async (): Promise<Empresa[]> => (await lerApi<Empresa[]>("/empresas", "empresas")) ?? [],
);
export const buscarEmpresa = cache(async (slug: string): Promise<Empresa | undefined> =>
  lerApi<Empresa>(`/empresas/${encodeURIComponent(slug)}`, "empresas"),
);

export async function guardarEmpresa(empresa: Empresa) {
  await pedirApi(
    `/empresas/${encodeURIComponent(empresa.slug)}`,
    { method: "PUT", body: JSON.stringify(empresa) },
    "empresas",
  );
}

export const listarVagas = cache(async (): Promise<VagaListada[]> => {
  const vagas = (await lerApi<Vaga[]>("/vagas", "vagas")) ?? [];
  return vagas.map((vaga) => ({ ...vaga, origem: "site" as const }));
});

export const buscarVaga = cache(async (id: string): Promise<VagaListada | undefined> => {
  const vaga = await lerApi<Vaga>(`/vagas/${encodeURIComponent(id)}`, "vagas");
  return vaga ? { ...vaga, origem: "site" } : undefined;
});

export async function guardarVaga(vaga: Omit<Vaga, "id">): Promise<string> {
  const criada = await pedirApi<Vaga>(
    "/vagas",
    { method: "POST", body: JSON.stringify(vaga) },
    "vagas",
  );
  return criada.id;
}

export async function arquivarVaga(id: string): Promise<boolean> {
  if (!(await buscarVaga(id))) return false;
  await pedirApi(
    `/vagas/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify({ arquivada: true }) },
    "vagas",
  );
  return true;
}

export function contarCandidaturas(vagaId: string): Promise<number | null> {
  return lerApi<unknown[]>(`/vagas/${encodeURIComponent(vagaId)}/candidaturas`, "vagas").then(
    (candidaturas) => candidaturas?.length ?? null,
  );
}

export type ResultadoDaCandidatura = "enviada" | "repetida";

export async function guardarCandidatura(
  candidatura: Candidatura,
): Promise<ResultadoDaCandidatura> {
  try {
    await pedirApi(
      `/vagas/${encodeURIComponent(candidatura.vagaId)}/candidaturas`,
      { method: "POST", body: JSON.stringify(candidatura) },
      "vagas",
    );
    return "enviada";
  } catch (erro) {
    if (erro instanceof ApiRemotaError && erro.status === 409) return "repetida";
    throw erro;
  }
}
