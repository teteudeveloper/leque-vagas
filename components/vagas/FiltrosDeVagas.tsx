"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { AREAS, SENIORIDADES } from "@/lib/constantes";
import { urlDosFiltros } from "@/lib/filtros";
import type { FiltrosDoMural } from "@/lib/tipos";
import { cn } from "@/lib/utils";

/* Os filtros não guardam nada só para si: cada mudança vira a URL, e o
   servidor busca na API com os mesmos filtros. É um <form method="get">: sem
   JavaScript ele continua funcionando, recarregando a página. */
export default function FiltrosDeVagas({
  filtros,
  children,
}: {
  filtros: FiltrosDoMural;
  children: ReactNode;
}) {
  const router = useRouter();
  const [pendente, iniciarTransicao] = useTransition();

  // O campo de busca começa igual à URL e volta a ela quando a URL muda por
  // fora (o "Limpar", o voltar do navegador). Ajuste durante o render, sem efeito.
  const chave = urlDosFiltros(filtros);
  const [chaveAnterior, setChaveAnterior] = useState(chave);
  const [busca, setBusca] = useState(filtros.busca ?? "");
  if (chave !== chaveAnterior) {
    setChaveAnterior(chave);
    setBusca(filtros.busca ?? "");
  }

  function aplicar(novos: FiltrosDoMural) {
    iniciarTransicao(() => router.replace(urlDosFiltros(novos), { scroll: false }));
  }

  function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    aplicar({ ...filtros, busca: busca.trim() || undefined });
  }

  const temFiltro = Boolean(
    filtros.busca || filtros.area || filtros.senioridade || filtros.iniciante,
  );

  return (
    <div className="grid gap-6">
      <form
        method="get"
        action="/vagas"
        role="search"
        aria-label="Filtrar vagas"
        onSubmit={aoEnviar}
        className="rounded-lg border border-slate-800 bg-ink-900 p-4 text-white shadow-xl shadow-black/20 sm:p-6"
      >
        <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-100">
          <SlidersHorizontal aria-hidden="true" className="size-4 text-coral-500" />
          Encontre uma vaga que combine com você
        </div>
        <div className="grid gap-3 lg:grid-cols-[minmax(220px,2fr)_repeat(2,minmax(150px,1fr))]">
          <div className="flex gap-2">
            <label className="relative flex-1">
              <span className="sr-only">Buscar por cargo ou empresa</span>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
              />
              <Input
                type="search"
                name="busca"
                className="border-slate-700 bg-ink-800 pl-9 text-white placeholder:text-slate-400 focus-visible:bg-ink-700"
                value={busca}
                maxLength={80}
                onChange={(evento) => setBusca(evento.target.value)}
                placeholder="Cargo ou empresa"
              />
            </label>
            <Button type="submit" variant="secondary">
              Buscar
            </Button>
          </div>
          <label>
            <span className="sr-only">Filtrar por área</span>
            <Select
              name="area"
              className="border-slate-700 bg-ink-800 text-white"
              value={filtros.area ?? ""}
              onChange={(evento) => aplicar({ ...filtros, area: evento.target.value || undefined })}
            >
              <option value="">Todas as áreas</option>
              {AREAS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </label>
          <label>
            <span className="sr-only">Filtrar por senioridade</span>
            <Select
              name="senioridade"
              className="border-slate-700 bg-ink-800 text-white"
              value={filtros.senioridade ?? ""}
              onChange={(evento) =>
                aplicar({ ...filtros, senioridade: evento.target.value || undefined })
              }
            >
              <option value="">Todas as senioridades</option>
              {SENIORIDADES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-300">
            <input
              className="size-4 accent-violet-600"
              type="checkbox"
              name="iniciante"
              value="true"
              checked={Boolean(filtros.iniciante)}
              onChange={(evento) =>
                aplicar({ ...filtros, iniciante: evento.target.checked || undefined })
              }
            />
            Só as que aceitam iniciantes
          </label>
          {temFiltro && (
            <Button type="button" variant="ghost" size="sm" onClick={() => aplicar({})}>
              <RotateCcw aria-hidden="true" className="mr-2 size-4" />
              Limpar filtros
            </Button>
          )}
        </div>
      </form>
      <div
        aria-busy={pendente}
        className={cn("transition-opacity", pendente && "pointer-events-none opacity-60")}
      >
        {children}
      </div>
    </div>
  );
}
