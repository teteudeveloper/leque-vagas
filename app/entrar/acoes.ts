"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { comErros, recusa } from "@/lib/acoes";
import { EsquemaDoLogin } from "@/lib/esquemas";
import { camposDe, porCampo, valoresDe } from "@/lib/formulario";
import type { Estado } from "@/lib/tipos";

/** Só caminhos do próprio site: "/painel" sim, "//outro.site" ou "https://…" não. */
function destinoSeguro(destino: FormDataEntryValue | null) {
  return typeof destino === "string" && destino.startsWith("/") && !destino.startsWith("//")
    ? destino
    : "/painel";
}

export async function entrar(_estadoAnterior: Estado, dados: FormData): Promise<Estado> {
  const valores = valoresDe(dados);
  delete valores.senha; // a senha nunca volta para a tela

  const analise = EsquemaDoLogin.safeParse(camposDe(dados));
  if (!analise.success) {
    return comErros(porCampo(analise.error), valores, "Confira os campos destacados.");
  }

  try {
    // Conferiu: o signIn lança o redirect, e ele sobe (o catch só pega AuthError).
    await signIn("credentials", {
      email: analise.data.email,
      senha: analise.data.senha,
      redirectTo: destinoSeguro(dados.get("destino")),
    });
  } catch (erro) {
    if (erro instanceof AuthError) {
      // A mesma mensagem para e-mail que não existe e para senha errada, de propósito.
      return erro.type === "CredentialsSignin"
        ? recusa("E-mail ou senha não conferem.", valores)
        : recusa("Não conseguimos entrar agora. Tente de novo em alguns instantes.", valores);
    }
    throw erro;
  }

  return recusa("Não conseguimos entrar agora.", valores);
}
