"use server";

import { updateTag } from "next/cache";
import { signOut } from "@/auth";
import { recusa, sucesso } from "@/lib/acoes";
import { apagarCandidatura, apagarPessoa, buscarCandidatura } from "@/lib/api";
import { podeDesistir } from "@/lib/permissoes";
import { usuarioAtual } from "@/lib/sessao";
import type { Estado } from "@/lib/tipos";

export async function sair() {
  await signOut({ redirectTo: "/" });
}

/* Apagar a conta de QUEM ESTÁ NA SESSÃO. Não existe id no formulário, de
   propósito: não há o que trocar no DevTools. A API apaga qualquer id que
   receber — quem garante que é a própria conta é esta ação. */
export async function apagarConta(): Promise<Estado> {
  const quem = await usuarioAtual();
  if (!quem) return recusa("Entre para apagar a sua conta.");

  // Quem publicou vaga recebe 409 da API: a mensagem vai para a tela.
  const gravou = await apagarPessoa(quem.id);
  if (!gravou.ok) return recusa(gravou.mensagem);

  updateTag("candidaturas");
  // O crachá ainda diz o id de quem não existe mais: sair é a última coisa.
  await signOut({ redirectTo: "/" });
  return sucesso("Conta apagada.");
}

/* Desistir: só da PRÓPRIA candidatura. O id vem do .bind, e a ação pergunta
   à API de quem ela é antes de apagar. */
export async function desistir(id: string): Promise<Estado> {
  const [quem, candidatura] = await Promise.all([usuarioAtual(), buscarCandidatura(id)]);
  if (!candidatura) return recusa("Esta candidatura não existe mais.");
  if (!podeDesistir(quem, candidatura)) return recusa("Só quem se candidatou pode desistir.");

  const gravou = await apagarCandidatura(candidatura.id);
  if (!gravou.ok) return recusa(gravou.mensagem);

  updateTag("candidaturas");
  return sucesso("Candidatura retirada.");
}
