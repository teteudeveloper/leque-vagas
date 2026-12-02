"use server";

import { updateTag } from "next/cache";
import { comErros, recusa, sucesso } from "@/lib/acoes";
import { guardarEmpresa } from "@/lib/api";
import { EsquemaDaEmpresa } from "@/lib/esquemas";
import { camposDe, porCampo, valoresDe } from "@/lib/formulario";
import { podeEditarEmpresa } from "@/lib/permissoes";
import { usuarioAtual } from "@/lib/sessao";
import type { Estado } from "@/lib/tipos";

/* O slug chega preso pelo .bind() da página: diz QUAL empresa. Só a sessão
   diz QUEM está pedindo. As duas perguntas, aqui. */
export async function salvarEmpresa(
  slug: string,
  _estadoAnterior: Estado,
  dados: FormData,
): Promise<Estado> {
  const valores = valoresDe(dados);

  const quem = await usuarioAtual();
  if (!podeEditarEmpresa(quem, slug)) {
    return recusa("Só quem fala por esta empresa pode editar o perfil.", valores);
  }

  const analise = EsquemaDaEmpresa.safeParse(camposDe(dados));
  if (!analise.success) {
    return comErros(porCampo(analise.error), valores, "Confira os campos destacados.");
  }

  const gravou = await guardarEmpresa(slug, analise.data);
  if (!gravou.ok) return comErros(gravou.erros, valores, gravou.mensagem);

  // O nome da empresa aparece no perfil e também nos cards das vagas dela.
  updateTag("empresas");
  updateTag("vagas");
  return sucesso(
    "Perfil atualizado. As alterações já aparecem no perfil e nas vagas da empresa.",
    analise.data,
  );
}
