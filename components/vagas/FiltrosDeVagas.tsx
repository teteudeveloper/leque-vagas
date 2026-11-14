"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import CardDeVaga from "@/components/vagas/CardDeVaga";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { AREAS, SENIORIDADES } from "@/lib/constantes";
import type { VagaListada } from "@/lib/tipos";

const formatos = ["Remoto", "Híbrido", "Presencial"] as const;

export default function FiltrosDeVagas({ vagas }: { vagas: VagaListada[] }) {
  const [busca, setBusca] = useState("");
  const [area, setArea] = useState("");
  const [senioridade, setSenioridade] = useState("");
  const [formato, setFormato] = useState("");
  const [aceitaIniciante, setAceitaIniciante] = useState(false);

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    return vagas.filter((vaga) => {
      const correspondeBusca =
        !termo ||
        [vaga.titulo, vaga.empresa, vaga.area, vaga.local].some((valor) =>
          valor.toLocaleLowerCase("pt-BR").includes(termo),
        );
      const correspondeFormato =
        !formato ||
        vaga.local.toLocaleLowerCase("pt-BR").startsWith(formato.toLocaleLowerCase("pt-BR"));
      return (
        correspondeBusca &&
        (!area || vaga.area === area) &&
        (!senioridade || vaga.senioridade === senioridade) &&
        correspondeFormato &&
        (!aceitaIniciante || vaga.aceitaIniciante)
      );
    });
  }, [aceitaIniciante, area, busca, formato, senioridade, vagas]);

  const temFiltro = Boolean(busca || area || senioridade || formato || aceitaIniciante);
  function limpar() {
    setBusca("");
    setArea("");
    setSenioridade("");
    setFormato("");
    setAceitaIniciante(false);
  }

  return (
    <div className="grid gap-6">
      <div
        className="rounded-lg border border-slate-800 bg-ink-900 p-4 text-white shadow-xl shadow-black/20 sm:p-6"
        role="search"
        aria-label="Filtrar vagas"
      >
        <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-100">
          <SlidersHorizontal aria-hidden="true" className="size-4 text-coral-500" />
          Encontre uma vaga que combine com você
        </div>
        <div className="grid gap-3 lg:grid-cols-[minmax(220px,2fr)_repeat(3,minmax(130px,1fr))]">
          <label className="relative">
            <span className="sr-only">Buscar vagas</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
            />
            <Input
              className="border-slate-700 bg-ink-800 pl-9 text-white placeholder:text-slate-400 focus-visible:bg-ink-700"
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
              placeholder="Cargo, empresa ou área"
            />
          </label>
          <label>
            <span className="sr-only">Filtrar por área</span>
            <Select
              className="border-slate-700 bg-ink-800 text-white"
              value={area}
              onChange={(event) => setArea(event.target.value)}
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
              className="border-slate-700 bg-ink-800 text-white"
              value={senioridade}
              onChange={(event) => setSenioridade(event.target.value)}
            >
              <option value="">Todas as senioridades</option>
              {SENIORIDADES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </label>
          <label>
            <span className="sr-only">Filtrar por formato</span>
            <Select
              className="border-slate-700 bg-ink-800 text-white"
              value={formato}
              onChange={(event) => setFormato(event.target.value)}
            >
              <option value="">Todos os formatos</option>
              {formatos.map((item) => (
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
              checked={aceitaIniciante}
              onChange={(event) => setAceitaIniciante(event.target.checked)}
            />
            Aceita iniciantes
          </label>
          {temFiltro && (
            <Button type="button" variant="ghost" size="sm" onClick={limpar}>
              <RotateCcw aria-hidden="true" className="mr-2 size-4" />
              Limpar filtros
            </Button>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-slate-500" aria-live="polite">
          {filtradas.length} {filtradas.length === 1 ? "vaga encontrada" : "vagas encontradas"}
        </p>
      </div>
      <ul className="m-0 list-none p-0">
        {filtradas.map((vaga) => (
          <CardDeVaga key={vaga.id} vaga={vaga} />
        ))}
      </ul>
      {!filtradas.length && (
        <div className="rounded-3xl border border-dashed border-slate-700 bg-ink-900 px-6 py-12 text-center">
          <p className="font-semibold text-slate-100">Nenhuma vaga combina com esses filtros.</p>
          <p className="mt-1 text-sm text-slate-400">
            Tente remover um filtro ou buscar por outro termo.
          </p>
          <Button className="mt-4" variant="secondary" onClick={limpar}>
            Ver todas as vagas
          </Button>
        </div>
      )}
    </div>
  );
}
