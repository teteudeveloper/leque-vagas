"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { comErros } from "@/lib/acoes";
import { guardarPessoa } from "@/lib/api";
import { EsquemaDoCadastro } from "@/lib/esquemas";
import { camposDe, porCampo, valoresDe } from "@/lib/formulario";
import type { Estado } from "@/lib/tipos";

export async function cadastrar(_estadoAnterior: Estado, dados: FormData): Promise<Estado> {
  const valores = valoresDe(dados);
  delete valores.senha; // a senha nunca volta para a tela

  // O esquema só conhece nome, e-mail e senha. Um campo "papel=empresa"
  // enfiado pelo DevTools é jogado fora aqui.
  const analise = EsquemaDoCadastro.safeParse(camposDe(dados));
  if (!analise.success) {
    return comErros(porCampo(analise.error), valores, "Confira os campos destacados.");
  }

  // O PAPEL NÃO VAI para a API: sem ele, a conta nasce candidata. Quem decide
  // isso é esta ação, e não o formulário.
  const gravou = await guardarPessoa(analise.data);
  if (!gravou.ok) {
    const erros =
      gravou.status === 409 ? { email: "Esse e-mail já tem conta. Entre com ele." } : gravou.erros;
    return comErros(erros, valores, gravou.mensagem);
  }

  // Cadastrou, já entra. O signIn lança o redirect para /painel, e ele sobe.
  try {
    await signIn("credentials", {
      email: analise.data.email,
      senha: analise.data.senha,
      redirectTo: "/painel",
    });
  } catch (erro) {
    // A conta existe; se o login automático falhar, a pessoa entra pela tela.
    if (erro instanceof AuthError) redirect("/entrar");
    throw erro;
  }

  return comErros({}, valores);
}
