"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { comErros, recusa } from "@/lib/acoes";
import { apagarVaga, buscarVaga, trocarVaga } from "@/lib/api";
import { EsquemaDaVaga } from "@/lib/esquemas";
import { camposDe, porCampo, valoresDe } from "@/lib/formulario";
import { podeEditarVaga } from "@/lib/permissoes";
import { usuarioAtual } from "@/lib/sessao";
import type { Estado } from "@/lib/tipos";

/* O id vem do .bind da página, e não de um campo escondido: o navegador não
   tem um campo para trocar. Mesmo assim a ação não confia nele: busca a vaga
   e a vaga diz quem é o dono. */
export async function editarVaga(
  id: string,
  _estadoAnterior: Estado,
  dados: FormData,
): Promise<Estado> {
  const valores = valoresDe(dados);

  // 0. QUEM ESTÁ CHAMANDO, e DE QUEM é a vaga.
  const [quem, vaga] = await Promise.all([usuarioAtual(), buscarVaga(id)]);
  if (!vaga) return recusa("Esta vaga não existe mais.", valores);
  if (!podeEditarVaga(quem, vaga)) {
    return recusa("Só quem publicou esta vaga pode editar.", valores);
  }

  // 1. DESCONFIE — o mesmo esquema do publicar.
  const analise = EsquemaDaVaga.safeParse(camposDe(dados));
  if (!analise.success) {
    return comErros(porCampo(analise.error), valores, "Confira os campos destacados.");
  }

  // 2. O PUT. A empresa continua a da vaga: editar não muda por quem ela foi publicada.
  const gravou = await trocarVaga(vaga.id, { ...analise.data, empresaSlug: vaga.empresaSlug });
  if (!gravou.ok) return comErros(gravou.erros, valores, gravou.mensagem);

  updateTag("vagas");
  redirect(`/vagas/${vaga.id}`);
}

/* Apagar não tem volta: a tela pergunta antes (confirm), e a ação confere o
   dono de novo. O confirm é conveniência; a tranca é esta função. */
export async function apagar(id: string): Promise<Estado> {
  const [quem, vaga] = await Promise.all([usuarioAtual(), buscarVaga(id)]);
  if (!vaga) return recusa("Esta vaga não existe mais.");
  if (!podeEditarVaga(quem, vaga)) return recusa("Só quem publicou esta vaga pode apagar.");

  const gravou = await apagarVaga(vaga.id);
  if (!gravou.ok) return recusa(gravou.mensagem);

  // A vaga e as candidaturas dela: duas etiquetas, porque mudaram as duas coisas.
  updateTag("vagas");
  updateTag("candidaturas");
  redirect("/painel");
}
