"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { comErros, recusa } from "@/lib/acoes";
import { guardarVaga } from "@/lib/api";
import { EsquemaDaVaga } from "@/lib/esquemas";
import { camposDe, porCampo, valoresDe } from "@/lib/formulario";
import { podePublicar } from "@/lib/permissoes";
import { usuarioAtual } from "@/lib/sessao";
import type { Estado } from "@/lib/tipos";

export async function criarVaga(_estadoAnterior: Estado, dados: FormData): Promise<Estado> {
  const valores = valoresDe(dados);

  // 0. QUEM ESTÁ CHAMANDO? A tela já esconde o formulário de quem não pode;
  //    esta é a tranca de verdade.
  const quem = await usuarioAtual();
  if (!podePublicar(quem)) {
    return recusa("Só quem publica por uma empresa pode abrir vaga.", valores);
  }

  // 1. DESCONFIE do que veio do navegador.
  const analise = EsquemaDaVaga.safeParse(camposDe(dados));
  if (!analise.success) {
    return comErros(porCampo(analise.error), valores, "Confira os campos destacados.");
  }

  // 2. GRAVE na API. Por qual empresa e quem é o dono vêm da SESSÃO, nunca do
  //    formulário: um empresaSlug enfiado pelo DevTools é ignorado pelo Zod.
  const gravou = await guardarVaga({ ...analise.data, empresaSlug: quem.empresaSlug }, quem.id);

  // 3. A API RECUSOU? É conversa: os campos dela voltam para o formulário.
  if (!gravou.ok) return comErros(gravou.erros, valores, gravou.mensagem);

  // 4. AVISE O CACHE, e 5. SAIA — para o endereço que a API deu.
  updateTag("vagas");
  redirect(`/vagas/${gravou.dado.id}`);
}
