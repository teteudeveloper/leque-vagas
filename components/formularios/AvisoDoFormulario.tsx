import type { ReactNode } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { cn } from "@/lib/utils";

// A mensagem geral do formulário (sucesso ou falha), anunciada a leitores de tela.
export default function AvisoDoFormulario({
  tipo,
  children,
  className,
}: {
  tipo: "sucesso" | "erro";
  children: ReactNode;
  className?: string;
}) {
  const Icone = tipo === "sucesso" ? CircleCheck : CircleAlert;

  return (
    <div
      role={tipo === "erro" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm",
        tipo === "sucesso"
          ? "border-emerald-500/30 bg-emerald-950/40 text-emerald-200"
          : "border-red-500/30 bg-red-950/40 text-red-200",
        className,
      )}
    >
      <Icone aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="grid gap-1">{children}</div>
    </div>
  );
}
