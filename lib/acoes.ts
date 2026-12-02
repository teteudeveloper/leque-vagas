import type { Estado } from "@/lib/tipos";

// Pedaços repetidos das Server Actions de formulário.

/** Recusa com erros por campo: a pessoa não perde o que digitou. */
export function comErros(
  erros: Record<string, string>,
  valores: Record<string, string>,
  mensagem?: string,
): Estado {
  return { ok: false, erros, valores, mensagem };
}

/** Recusa sem campo: só a mensagem, embaixo do botão. */
export function recusa(mensagem: string, valores: Record<string, string> = {}): Estado {
  return { ok: false, erros: {}, valores, mensagem };
}

/** Deu certo, com uma mensagem para a tela. */
export function sucesso(mensagem: string, valores: Record<string, string> = {}): Estado {
  return { ok: true, erros: {}, valores, mensagem };
}
