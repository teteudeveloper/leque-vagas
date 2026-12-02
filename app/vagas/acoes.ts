"use server";

import { updateTag } from "next/cache";
import { recusa, sucesso } from "@/lib/acoes";
import { arquivarVaga, buscarVaga } from "@/lib/api";
import { EsquemaDoId } from "@/lib/esquemas";
import { camposDe } from "@/lib/formulario";
import { podeArquivar } from "@/lib/permissoes";
import { usuarioAtual } from "@/lib/sessao";
import type { Estado } from "@/lib/tipos";

/* O id vem de um campo escondido, e continua trocável por qualquer pessoa com
   o DevTools aberto. Tudo bem: a ação não confia nele para decidir NADA. Ela
   busca a vaga DAQUELE id na API e compara o dono com quem está na sessão. */
async function mudarArquivada(dados: FormData, arquivada: boolean): Promise<Estado> {
  const analise = EsquemaDoId.safeParse(camposDe(dados));
  if (!analise.success) return recusa("Vaga não informada.");

  const [quem, vaga] = await Promise.all([usuarioAtual(), buscarVaga(analise.data.id)]);
  if (!vaga) return recusa("Esta vaga não existe mais.");
  if (!podeArquivar(quem, vaga)) return recusa("Só quem publicou esta vaga pode mexer nela.");

  const gravou = await arquivarVaga(vaga.id, arquivada);
  if (!gravou.ok) return recusa(gravou.mensagem);

  // Mural, início, números, empresa e a página da vaga leram "vagas".
  updateTag("vagas");
  return sucesso(arquivada ? "Vaga arquivada." : "Vaga de volta ao mural.");
}

export async function arquivar(_estadoAnterior: Estado, dados: FormData): Promise<Estado> {
  return mudarArquivada(dados, true);
}

/** O caminho de volta do arquivar, com a mesma tranca. */
export async function desarquivar(_estadoAnterior: Estado, dados: FormData): Promise<Estado> {
  return mudarArquivada(dados, false);
}
