import Link from "next/link";
import CardDeVaga from "@/components/vagas/CardDeVaga";
import type { Vaga } from "@/lib/tipos";

export default function ListaDeVagas({
  vagas,
  detalhe,
  vazio = "Não há vagas abertas no momento.",
}: {
  vagas: Vaga[];
  detalhe?: "empresa" | "local";
  vazio?: string;
}) {
  if (!vagas.length) {
    return (
      <div className="rounded-lg border border-dashed border-slate-700 bg-ink-900 px-6 py-14 text-center text-slate-400">
        <p>{vazio}</p>
        <Link
          className="mt-3 inline-block font-semibold text-violet-300 hover:text-violet-200"
          href="/vagas"
        >
          Ver todas as vagas
        </Link>
      </div>
    );
  }

  return (
    <ul className="m-0 list-none p-0">
      {vagas.map((vaga) => (
        <CardDeVaga key={vaga.id} vaga={vaga} detalhe={detalhe} />
      ))}
    </ul>
  );
}
