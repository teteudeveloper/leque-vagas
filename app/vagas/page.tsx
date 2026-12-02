import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import CabecalhoDaPagina from "@/components/compartilhados/CabecalhoDaPagina";
import CardDeVaga from "@/components/vagas/CardDeVaga";
import FiltrosDeVagas from "@/components/vagas/FiltrosDeVagas";
import ListaEsqueleto from "@/components/vagas/ListaEsqueleto";
import NumerosDoCatalogo from "@/components/vagas/NumerosDoCatalogo";
import NumerosEsqueleto from "@/components/vagas/NumerosEsqueleto";
import { listarVagas } from "@/lib/api";
import { lerFiltros } from "@/lib/filtros";
import type { FiltrosDoMural } from "@/lib/tipos";

export const metadata: Metadata = {
  title: "Vagas",
  description:
    "Vagas abertas em desenvolvimento, dados, qualidade e design, com destaque para as que aceitam pessoas iniciantes.",
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// Os filtros vêm da URL e vão para a API (GET /vagas?busca=&area=…): quem
// filtra, ignora acento e ordena da mais nova para a mais antiga é ela.
export default async function PaginaDeVagas({ searchParams }: Props) {
  const filtros = lerFiltros(await searchParams);

  return (
    <section className="max-w-5xl">
      <CabecalhoDaPagina
        sobretitulo="Oportunidades"
        titulo="Vagas de tecnologia"
        descricao="Só vagas abertas, das mais novas para as mais antigas. O selo “Aceita iniciantes” indica as vagas abertas a quem está mudando de carreira."
        acao={
          <Suspense fallback={<NumerosEsqueleto />}>
            <NumerosDoCatalogo />
          </Suspense>
        }
      />
      <div className="border-t border-slate-800 pt-8">
        <FiltrosDeVagas filtros={filtros}>
          <Suspense key={JSON.stringify(filtros)} fallback={<ListaEsqueleto />}>
            <Resultados filtros={filtros} />
          </Suspense>
        </FiltrosDeVagas>
      </div>
    </section>
  );
}

async function Resultados({ filtros }: { filtros: FiltrosDoMural }) {
  const vagas = await listarVagas(filtros);
  const temFiltro = Object.keys(filtros).length > 0;

  return (
    <>
      <p className="mb-4 text-sm font-medium text-slate-500" aria-live="polite" role="status">
        {vagas.length} {vagas.length === 1 ? "vaga encontrada" : "vagas encontradas"}
      </p>
      {vagas.length ? (
        <ul className="m-0 list-none p-0">
          {vagas.map((vaga) => (
            <CardDeVaga key={vaga.id} vaga={vaga} />
          ))}
        </ul>
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-700 bg-ink-900 px-6 py-12 text-center">
          <p className="font-semibold text-slate-100">
            {temFiltro ? "Nenhuma vaga combina com esses filtros." : "Não há vagas abertas agora."}
          </p>
          {temFiltro && (
            <>
              <p className="mt-1 text-sm text-slate-400">
                Tente remover um filtro ou buscar por outro termo.
              </p>
              <Link
                className="mt-4 inline-block font-semibold text-violet-300 hover:text-violet-200"
                href="/vagas"
              >
                Ver todas as vagas
              </Link>
            </>
          )}
        </div>
      )}
    </>
  );
}
