"use server";

import { updateTag } from "next/cache";
import { comErros, recusa, sucesso } from "@/lib/acoes";
import { buscarVaga, guardarCandidatura } from "@/lib/api";
import { EsquemaDaCandidatura } from "@/lib/esquemas";
import { camposDe, porCampo, valoresDe } from "@/lib/formulario";
import { podeCandidatar } from "@/lib/permissoes";
import { usuarioAtual } from "@/lib/sessao";
import type { Estado } from "@/lib/tipos";

/* A página da vaga é igual para todo mundo (●): ela não sabe quem está
   olhando. Quem sabe é a AÇÃO, que roda com o cookie de quem mandou. */
export async function enviarCandidatura(_estadoAnterior: Estado, dados: FormData): Promise<Estado> {
  const valores = valoresDe(dados);

  const quem = await usuarioAtual();
  if (!podeCandidatar(quem)) {
    return recusa(
      quem
        ? "Só contas de candidata se candidatam. Contas de empresa publicam vagas."
        : "Entre com a sua conta de candidata para se candidatar.",
      valores,
    );
  }

  const analise = EsquemaDaCandidatura.safeParse({
    ...camposDe(dados),
    habilidades: dados.getAll("habilidades"),
  });
  if (!analise.success) {
    return comErros(porCampo(analise.error), valores, "Confira os campos destacados.");
  }

  const vaga = await buscarVaga(analise.data.vagaId);
  if (!vaga || vaga.arquivada) return recusa("Esta vaga não recebe mais candidaturas.", valores);

  // Nome e e-mail vêm da CONTA, não de um campo: ninguém se candidata em nome
  // de outra pessoa. E a candidatura nasce com dona (pessoaId).
  const gravou = await guardarCandidatura(
    vaga.id,
    { nome: quem.nome, email: quem.email, habilidades: analise.data.habilidades },
    quem.id,
  );
  if (!gravou.ok) {
    const mensagem =
      gravou.status === 409 && !vaga.arquivada
        ? "Você já se candidatou a esta vaga. Acompanhe pela sua área."
        : gravou.mensagem;
    return recusa(mensagem, valores);
  }

  updateTag("candidaturas");
  return sucesso(`Sua candidatura para “${vaga.titulo}” foi registrada.`);
}
