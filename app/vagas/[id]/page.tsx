import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Archive, Building2, Users } from "lucide-react";
import BotaoCopiarLink from "@/components/compartilhados/BotaoCopiarLink";
import { Sobretitulo } from "@/components/compartilhados/CabecalhoDaPagina";
import { buttonVariants } from "@/components/ui/button";
import DescricaoDaVaga from "@/components/vagas/DescricaoDaVaga";
import EtiquetasDaVaga from "@/components/vagas/EtiquetasDaVaga";
import SobreAEmpresa from "@/components/vagas/SobreAEmpresa";
import VagasParecidas, { VagasParecidasEsqueleto } from "@/components/vagas/VagasParecidas";
import { buscarEmpresa, buscarVaga, contarCandidaturas, listarVagas } from "@/lib/api";
import { plural, resumo } from "@/lib/texto";
import FormularioDeCandidatura from "./formulario";

// Desde o Next 15, params é uma Promise. É por isso que ele leva await.
type Props = { params: Promise<{ id: string }> };

// As vagas abertas no build viram páginas prontas (●). As publicadas depois
// são montadas na primeira visita, e o updateTag("vagas") das ações refaz.
export async function generateStaticParams() {
  const vagas = await listarVagas();
  return vagas.map((vaga) => ({ id: String(vaga.id) }));
}

// O título da aba. Aqui NÃO se chama notFound(): quem decide isso é a página.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const vaga = await buscarVaga(id);
  if (!vaga) return { title: "Vaga não encontrada" };
  return {
    title: `${vaga.titulo} · ${vaga.empresa}`,
    description: resumo(vaga.descricao),
  };
}

/* Esta página é igual para todo mundo: ela não lê a sessão. Por isso não há
   botão de editar aqui — ele mora no /painel de quem publicou. */
export default async function PaginaDaVaga({ params }: Props) {
  const { id } = await params;
  const [vaga, candidaturas] = await Promise.all([buscarVaga(id), contarCandidaturas(id)]);
  // O id que não existe: notFound() interrompe a renderização e entrega o not-found.tsx.
  if (!vaga) notFound();
  const empresa = await buscarEmpresa(vaga.empresaSlug);

  return (
    <article className="pb-24">
      <div className="grid gap-12 lg:grid-cols-[1.4fr_0.8fr] lg:gap-16">
        <div className="min-w-0">
          {vaga.arquivada && (
            <p
              role="status"
              className="mb-6 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-950/30 px-4 py-3 text-sm text-amber-200"
            >
              <Archive aria-hidden="true" className="size-4 shrink-0" />
              Esta vaga foi arquivada pela empresa e não recebe mais candidaturas.
            </p>
          )}
          <div className="rounded-xl bg-ink-950 px-6 py-8 text-white shadow-xl shadow-ink-950/15 sm:px-9 sm:py-10">
            <Sobretitulo className="text-coral-500">{vaga.area}</Sobretitulo>
            <h1 className="text-4xl leading-[1.02] font-black tracking-[-0.04em] text-balance break-words text-white sm:text-5xl">
              {vaga.titulo}
            </h1>
            <p className="mt-4 text-lg text-slate-300">
              {vaga.empresa} <span className="text-coral-500">·</span> {vaga.local}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Publicada em{" "}
              <time dateTime={vaga.publicadaEm}>
                {new Date(vaga.publicadaEm).toLocaleDateString("pt-BR", { timeZone: "UTC" })}
              </time>
            </p>
            <div className="mt-7">
              <EtiquetasDaVaga vaga={vaga} />
            </div>
          </div>

          <section
            aria-labelledby="titulo-sobre-vaga"
            className="mt-8 rounded-xl border border-slate-800 bg-ink-900 p-6 shadow-sm sm:p-8"
          >
            <h2 id="titulo-sobre-vaga" className="sr-only">
              Sobre a vaga
            </h2>
            <DescricaoDaVaga texto={vaga.descricao} />
          </section>

          {candidaturas !== null && (
            <p className="mt-8 flex items-center gap-2 text-sm text-slate-400">
              <Users aria-hidden="true" className="size-4" />
              {candidaturas === 0
                ? "Nenhuma candidatura registrada até o momento."
                : `${plural(candidaturas, "pessoa já se candidatou", "pessoas já se candidataram")} a esta vaga.`}
            </p>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <BotaoCopiarLink titulo={vaga.titulo} />
            <Link
              className={buttonVariants({ variant: "secondary" })}
              href={`/empresas/${vaga.empresaSlug}`}
            >
              <Building2 aria-hidden="true" className="mr-2 size-4" />
              Ver perfil da empresa
            </Link>
          </div>

          {!vaga.arquivada && (
            <section
              aria-labelledby="titulo-candidatura"
              className="mt-10 rounded-xl border border-slate-800 bg-ink-900 p-6 shadow-sm sm:p-8"
            >
              <h2 id="titulo-candidatura" className="text-2xl font-black tracking-tight text-white">
                Candidatar-se a esta vaga
              </h2>
              <p className="mt-2 mb-8 text-slate-400">
                Você se candidata com o nome e o e-mail da sua conta de candidata — escolha só as
                habilidades que já pratica. Ainda não tem conta?{" "}
                <Link
                  className="font-semibold text-violet-300 hover:text-violet-200"
                  href="/cadastro"
                >
                  Crie a sua
                </Link>{" "}
                ou{" "}
                <Link
                  className="font-semibold text-violet-300 hover:text-violet-200"
                  href="/entrar"
                >
                  entre
                </Link>
                . Por ser um projeto acadêmico, a candidatura fica registrada na plataforma, mas não
                é encaminhada a nenhuma empresa. Saiba mais na{" "}
                <Link
                  className="font-semibold text-violet-300 hover:text-violet-200"
                  href="/privacidade"
                >
                  Política de Privacidade
                </Link>
                .
              </p>
              <FormularioDeCandidatura vagaId={vaga.id} />
            </section>
          )}
        </div>

        <aside className="grid h-max gap-6" aria-label="Mais informações">
          {empresa && <SobreAEmpresa empresa={empresa} />}
          <Suspense fallback={<VagasParecidasEsqueleto />}>
            <VagasParecidas area={vaga.area} id={vaga.id} />
          </Suspense>
        </aside>
      </div>
    </article>
  );
}
