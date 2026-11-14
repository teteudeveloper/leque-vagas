"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import BotaoArquivar from "@/components/vagas/BotaoArquivar";
import type { VagaListada } from "@/lib/tipos";

// Uma linha da lista de vagas. O "detalhe" decide o que aparece embaixo do
// título: na lista geral, a empresa; na página da empresa, o local.
export default function CardDeVaga({
  vaga,
  detalhe = "empresa",
  gerenciavel = true,
}: {
  vaga: VagaListada;
  detalhe?: "empresa" | "local";
  gerenciavel?: boolean;
}) {
  const subtitulo =
    detalhe === "empresa"
      ? `${vaga.empresa} · ${vaga.area} · ${vaga.local}`
      : `${vaga.area} · ${vaga.senioridade} · ${vaga.local}`;

  return (
    <li className="group/card mb-3 flex items-center gap-3 rounded-lg border border-slate-800 bg-ink-900 px-4 shadow-sm transition-all hover:border-violet-500/60 hover:bg-ink-800 hover:shadow-lg hover:shadow-black/20 sm:px-5">
      <Link
        className="group flex min-w-0 flex-1 items-center justify-between gap-5 py-5"
        href={`/vagas/${vaga.id}`}
      >
        <span className="min-w-0">
          <strong className="block font-bold text-slate-100 group-hover:text-violet-300">
            {vaga.titulo}
          </strong>
          <small className="block text-sm text-slate-400">{subtitulo}</small>
        </span>
        <span className="flex shrink-0 items-center gap-3">
          {vaga.aceitaIniciante && (
            <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-950/60 px-2.5 py-0.5 text-xs font-bold text-emerald-200 sm:inline">
              Aceita iniciantes
            </span>
          )}
          <ArrowRight
            aria-hidden="true"
            className="size-5 text-coral-600 transition-transform group-hover:translate-x-1"
          />
        </span>
      </Link>
      {gerenciavel && vaga.origem === "site" && <BotaoArquivar id={vaga.id} titulo={vaga.titulo} />}
    </li>
  );
}
