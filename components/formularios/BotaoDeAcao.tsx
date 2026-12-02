"use client";

import { useActionState, type ReactNode } from "react";
import BotaoDeEnviar from "@/components/formularios/BotaoDeEnviar";
import type { ButtonProps } from "@/components/ui/button";
import { ESTADO_INICIAL, type Estado } from "@/lib/tipos";
import { cn } from "@/lib/utils";

type Props = {
  acao: (estadoAnterior: Estado, dados: FormData) => Promise<Estado>;
  children: ReactNode;
  enviando: string;
  /** Campos escondidos (o id da vaga, por exemplo). Trocáveis no DevTools — a ação confere. */
  campos?: Record<string, string>;
  /** Quando existe, o navegador pergunta antes de mandar. */
  pergunta?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  rotulo?: string;
  className?: string;
};

/* Um formulário de um botão só: arquivar, desarquivar, apagar, desistir.
   Mostra "…ando" enquanto a ação roda e a mensagem dela quando volta. O
   confirm é conveniência: quem pula ele pelo DevTools encontra a tranca na
   Server Action. */
export default function BotaoDeAcao({
  acao,
  children,
  enviando,
  campos = {},
  pergunta,
  variant = "outline",
  size = "sm",
  rotulo,
  className,
}: Props) {
  const [estado, acaoDoForm] = useActionState(acao, ESTADO_INICIAL);

  return (
    <form
      action={acaoDoForm}
      className={cn("grid justify-items-start gap-1.5", className)}
      onSubmit={(evento) => {
        if (pergunta && !window.confirm(pergunta)) evento.preventDefault();
      }}
    >
      {Object.entries(campos).map(([nome, valor]) => (
        <input key={nome} type="hidden" name={nome} value={valor} />
      ))}
      <BotaoDeEnviar variant={variant} size={size} enviando={enviando} aria-label={rotulo}>
        {children}
      </BotaoDeEnviar>
      {estado.mensagem && (
        <p
          role={estado.ok ? "status" : "alert"}
          className={cn("text-xs font-medium", estado.ok ? "text-emerald-300" : "text-red-400")}
        >
          {estado.mensagem}
        </p>
      )}
    </form>
  );
}
