import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Pencil } from "lucide-react";
import { Sobretitulo } from "@/components/compartilhados/CabecalhoDaPagina";
import { buttonVariants } from "@/components/ui/button";
import ListaDeVagas from "@/components/vagas/ListaDeVagas";
import { buscarEmpresa, listarEmpresas, listarVagas } from "@/lib/api";
import { plural, resumo } from "@/lib/texto";

type Props = { params: Promise<{ slug: string }> };

// A pasta é [slug], então a chave é `slug`. Mesma regra da página de vaga.
export async function generateStaticParams() {
  const empresas = await listarEmpresas();
  return empresas.map((empresa) => ({ slug: empresa.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const empresa = await buscarEmpresa(slug);
  if (!empresa) return { title: "Empresa não encontrada" };
  return { title: empresa.nome, description: resumo(empresa.sobre) };
}

export default async function PaginaDaEmpresa({ params }: Props) {
  const { slug } = await params;
  // As duas buscas não dependem uma da outra, então acontecem AO MESMO TEMPO.
  const [empresa, vagas] = await Promise.all([buscarEmpresa(slug), listarVagas()]);
  if (!empresa) notFound();

  // O filtro acontece no servidor: o navegador recebe só as vagas desta empresa.
  const vagasDaEmpresa = vagas.filter((vaga) => vaga.empresaSlug === empresa.slug);

  return (
    <section className="py-10 pb-24 sm:py-14">
      <Link
        className="mb-12 inline-flex items-center gap-1.5 font-bold text-violet-300 hover:text-violet-200"
        href="/vagas"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Todas as vagas
      </Link>

      <div className="mb-12 rounded-xl bg-ink-950 px-6 py-8 text-white shadow-xl shadow-ink-950/15 sm:px-9 sm:py-10">
        <div className="flex flex-col items-start justify-between gap-7 sm:flex-row sm:items-end">
          <div className="max-w-3xl">
            <Sobretitulo className="text-coral-500">Empresa</Sobretitulo>
            <h1 className="text-4xl leading-[1.02] font-black tracking-[-0.04em] text-balance break-words text-white sm:text-5xl">
              {empresa.nome}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-slate-300">{empresa.sobre}</p>
            <a
              className="mt-5 inline-flex items-center gap-1.5 font-semibold text-coral-400 hover:text-coral-500"
              href={empresa.site}
              target="_blank"
              rel="noopener noreferrer"
            >
              {empresa.site.replace(/^https?:\/\//, "").replace(/\/$/, "")}
              <ExternalLink aria-hidden="true" className="size-4" />
              <span className="sr-only">(abre em nova aba)</span>
            </a>
          </div>
          <Link
            className={buttonVariants({ variant: "outline" })}
            href={`/empresas/${empresa.slug}/editar`}
          >
            <Pencil aria-hidden="true" className="mr-2 size-4" />
            Editar perfil
          </Link>
        </div>
      </div>

      <h2 className="mb-5 text-2xl font-black tracking-tight text-white">
        {plural(vagasDaEmpresa.length, "vaga aberta", "vagas abertas")}
      </h2>
      <ListaDeVagas
        vagas={vagasDaEmpresa}
        detalhe="local"
        vazio={`${empresa.nome} não tem vagas abertas no momento.`}
      />
    </section>
  );
}
