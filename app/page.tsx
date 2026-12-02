import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Search } from "lucide-react";
import { Sobretitulo } from "@/components/compartilhados/CabecalhoDaPagina";
import NumerosDaPlataforma, {
  NumerosDaPlataformaEsqueleto,
} from "@/components/inicio/NumerosDaPlataforma";
import VagasEmDestaque from "@/components/inicio/VagasEmDestaque";
import { buttonVariants } from "@/components/ui/button";
import ListaEsqueleto from "@/components/vagas/ListaEsqueleto";
import { PASSOS, PRINCIPIOS } from "@/lib/conteudo";
import { cn } from "@/lib/utils";

export default function Inicio() {
  return (
    <>
      <section className="mt-8 border-y border-slate-800 py-10 sm:py-14 lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:py-16">
        <div>
          <p className="mb-6 font-mono text-xs font-bold tracking-[0.2em] text-coral-500 uppercase">
            LEQUE / OPORTUNIDADES EM TECNOLOGIA
          </p>
          <h1 className="max-w-3xl text-4xl leading-[1.02] font-black tracking-[-0.05em] text-white sm:text-6xl lg:text-7xl">
            Encontre um lugar para começar.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
            Um catálogo direto de vagas de tecnologia para quem está entrando, migrando ou quer
            trabalhar em um time que explica o que realmente espera.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link className={buttonVariants({ size: "lg" })} href="/vagas">
              <Search aria-hidden="true" className="mr-2 size-4" /> Procurar vagas
            </Link>
            <Link className={buttonVariants({ variant: "outline", size: "lg" })} href="/vagas/nova">
              Publicar oportunidade <ArrowUpRight aria-hidden="true" className="ml-2 size-4" />
            </Link>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-800 pt-6 lg:mt-0 lg:border-t-0 lg:border-l lg:pl-10 lg:pt-0">
          <p className="font-mono text-xs font-bold tracking-[0.18em] text-slate-500 uppercase">
            O que você encontra aqui
          </p>
          <ul className="mt-6 divide-y divide-slate-800 border-y border-slate-800">
            {[
              "Requisitos escritos sem enrolação",
              "Vagas que sinalizam quando aceitam iniciantes",
              "Candidatura rápida com a sua conta de candidata",
            ].map((item) => (
              <li key={item} className="flex gap-3 py-4 text-sm leading-relaxed text-slate-300">
                <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-coral-500" />{" "}
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm leading-relaxed text-slate-500">
            Feito para reduzir o ruído de quem está procurando a primeira oportunidade.
          </p>
        </div>
      </section>

      <section aria-label="A plataforma em números" className="border-b border-slate-800 py-8">
        <Suspense fallback={<NumerosDaPlataformaEsqueleto />}>
          <NumerosDaPlataforma />
        </Suspense>
      </section>

      <section aria-labelledby="titulo-destaques" className="py-16 sm:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <Sobretitulo>01 / Oportunidades</Sobretitulo>
            <h2
              id="titulo-destaques"
              className="text-2xl font-black tracking-[-0.04em] text-white sm:text-4xl"
            >
              Vagas que valem uma olhada
            </h2>
          </div>
          <Link
            className="inline-flex items-center gap-1.5 font-bold text-violet-300 hover:text-violet-200"
            href="/vagas"
          >
            Ver catálogo completo <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <Suspense fallback={<ListaEsqueleto />}>
          <VagasEmDestaque />
        </Suspense>
      </section>

      <section
        id="como-funciona"
        aria-labelledby="titulo-como-funciona"
        className="scroll-mt-8 border-t border-slate-800 py-16 sm:py-20"
      >
        <Sobretitulo>02 / Como funciona</Sobretitulo>
        <h2
          id="titulo-como-funciona"
          className="mb-10 max-w-2xl text-2xl font-black tracking-[-0.04em] text-white sm:text-4xl"
        >
          Menos etapas. Mais clareza para decidir.
        </h2>
        <ol className="grid border-y border-slate-800 sm:grid-cols-3 sm:divide-x sm:divide-slate-800">
          {PASSOS.map((passo, indice) => (
            <li
              key={passo.titulo}
              className="border-b border-slate-800 py-6 sm:border-b-0 sm:px-7 sm:py-8 first:sm:pl-0 last:sm:pr-0"
            >
              <span className="font-mono text-sm font-bold text-coral-500">0{indice + 1}</span>
              <h3 className="mt-5 mb-2 text-lg font-bold text-slate-100">{passo.titulo}</h3>
              <p className="text-sm leading-relaxed text-slate-400">{passo.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="titulo-principios"
        className="border-t border-slate-800 py-16 sm:py-20"
      >
        <Sobretitulo>03 / O nosso jeito</Sobretitulo>
        <h2
          id="titulo-principios"
          className="mb-10 max-w-3xl text-2xl font-black tracking-[-0.04em] text-white sm:text-4xl"
        >
          Transparência é parte da experiência.
        </h2>
        <ul className="grid border-y border-slate-800 sm:grid-cols-3 sm:divide-x sm:divide-slate-800">
          {PRINCIPIOS.map((principio) => (
            <li
              key={principio.titulo}
              className="border-b border-slate-800 py-7 sm:px-7 sm:py-8 first:sm:pl-0 last:border-b-0 sm:border-b-0 last:sm:pr-0"
            >
              <h3 className="mb-3 font-bold text-slate-100">{principio.titulo}</h3>
              <p className="text-sm leading-relaxed text-slate-400">{principio.texto}</p>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="titulo-empresas"
        className="mb-20 border-y border-coral-500/40 bg-coral-500/10 px-6 py-10 sm:flex sm:items-center sm:justify-between sm:gap-10 sm:px-10"
      >
        <div className="max-w-2xl">
          <p className="mb-3 font-mono text-xs font-bold tracking-[0.18em] text-coral-400 uppercase">
            Para empresas
          </p>
          <h2
            id="titulo-empresas"
            className="text-2xl font-black tracking-tight text-white sm:text-3xl"
          >
            Sua empresa abre espaço para iniciantes?
          </h2>
          <p className="mt-3 leading-relaxed text-slate-300">
            Publique uma oportunidade com requisitos claros e ajude mais pessoas a encontrarem um
            ponto de entrada em tecnologia.
          </p>
        </div>
        <Link
          className={cn(buttonVariants({ size: "lg" }), "mt-6 shrink-0 sm:mt-0")}
          href="/vagas/nova"
        >
          Publicar uma vaga
        </Link>
      </section>
    </>
  );
}
