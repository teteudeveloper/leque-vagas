import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Archive, ArchiveRestore, LogOut, Pencil, Plus, Trash2, Users } from "lucide-react";
import { arquivar, desarquivar } from "@/app/vagas/acoes";
import { apagar } from "@/app/vagas/[id]/editar/acoes";
import CabecalhoDaPagina from "@/components/compartilhados/CabecalhoDaPagina";
import BotaoDeAcao from "@/components/formularios/BotaoDeAcao";
import BotaoDeEnviar from "@/components/formularios/BotaoDeEnviar";
import { buttonVariants } from "@/components/ui/button";
import {
  buscarEmpresa,
  contarCandidaturas,
  listarCandidaturasDe,
  listarVagasDoAutor,
} from "@/lib/api";
import { usuarioAtual, type Quem } from "@/lib/sessao";
import { plural } from "@/lib/texto";
import type { Vaga } from "@/lib/tipos";
import { apagarConta, desistir, sair } from "./acoes";

export const metadata: Metadata = { title: "Minha área", robots: { index: false } };

export default async function Painel() {
  const quem = await usuarioAtual();
  /* O proxy já mandou para /entrar quem não tem crachá. Isto cobre o outro
     caso: crachá válido de uma conta que não existe mais na API. */
  if (!quem) redirect("/entrar");

  return (
    <section className="py-12 pb-24">
      <CabecalhoDaPagina
        sobretitulo={quem.papel === "empresa" ? "Área da empresa" : "Área da candidata"}
        titulo={`Olá, ${quem.nome}`}
        descricao={`Você entrou como ${quem.email}.`}
        acao={
          <form action={sair}>
            <BotaoDeEnviar variant="outline" enviando="Saindo…">
              <LogOut aria-hidden="true" className="mr-2 size-4" />
              Sair
            </BotaoDeEnviar>
          </form>
        }
      />

      {quem.papel === "empresa" ? (
        <PainelDaEmpresa quem={quem} />
      ) : (
        <PainelDaCandidata quem={quem} />
      )}

      <section
        aria-labelledby="titulo-apagar-conta"
        className="mt-16 rounded-xl border border-red-500/30 bg-red-950/20 p-6 sm:p-8"
      >
        <h2 id="titulo-apagar-conta" className="text-xl font-black tracking-tight text-white">
          Apagar a conta
        </h2>
        <p className="mt-2 mb-5 max-w-2xl text-sm leading-relaxed text-slate-300">
          A conta some, e as suas candidaturas vão junto. Não tem volta. Quem publicou vagas precisa
          apagá-las antes.
        </p>
        <BotaoDeAcao
          acao={apagarConta}
          pergunta="Apagar a sua conta? As suas candidaturas vão junto, e não tem volta."
          enviando="Apagando…"
          variant="default"
        >
          <Trash2 aria-hidden="true" className="mr-2 size-4" />
          Apagar a minha conta
        </BotaoDeAcao>
      </section>
    </section>
  );
}

/* O painel de quem publica: as vagas DELA, e não o mural inteiro. */
async function PainelDaEmpresa({ quem }: { quem: Quem }) {
  const [empresa, vagas] = await Promise.all([
    quem.empresaSlug ? buscarEmpresa(quem.empresaSlug) : undefined,
    listarVagasDoAutor(quem.id),
  ]);
  const abertas = vagas.filter((vaga) => !vaga.arquivada);
  const arquivadas = vagas.filter((vaga) => vaga.arquivada);
  const candidaturas = await Promise.all(abertas.map((vaga) => contarCandidaturas(vaga.id)));

  return (
    <div className="grid gap-12">
      <div className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-ink-900 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-400">Você publica pela</p>
          <p className="text-xl font-black text-white">{empresa?.nome ?? quem.empresaSlug}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {empresa && (
            <>
              <Link
                className={buttonVariants({ variant: "outline" })}
                href={`/empresas/${empresa.slug}/editar`}
              >
                <Pencil aria-hidden="true" className="mr-2 size-4" />
                Editar o perfil
              </Link>
              <Link
                className={buttonVariants({ variant: "ghost" })}
                href={`/empresas/${empresa.slug}`}
              >
                Ver página pública
              </Link>
            </>
          )}
          <Link className={buttonVariants()} href="/vagas/nova">
            <Plus aria-hidden="true" className="mr-2 size-4" />
            Publicar vaga
          </Link>
        </div>
      </div>

      <section aria-labelledby="titulo-suas-vagas">
        <h2 id="titulo-suas-vagas" className="mb-5 text-2xl font-black tracking-tight text-white">
          Suas vagas abertas
        </h2>
        {abertas.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-700 bg-ink-900 px-6 py-10 text-center text-slate-400">
            Nenhuma vaga aberta publicada por você.{" "}
            <Link
              className="font-semibold text-violet-300 hover:text-violet-200"
              href="/vagas/nova"
            >
              Publicar a primeira
            </Link>
          </p>
        ) : (
          <ul className="grid gap-3">
            {abertas.map((vaga, indice) => (
              <LinhaDeVaga key={vaga.id} vaga={vaga} candidaturas={candidaturas[indice]}>
                <Link
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                  href={`/vagas/${vaga.id}/editar`}
                  aria-label={`Editar a vaga ${vaga.titulo}`}
                >
                  <Pencil aria-hidden="true" className="mr-1.5 size-4" />
                  Editar
                </Link>
                {/* O id vai num campo escondido, trocável no DevTools: a ação
                    busca a vaga e confere o dono antes de arquivar. */}
                <BotaoDeAcao
                  acao={arquivar}
                  campos={{ id: vaga.id }}
                  enviando="Arquivando…"
                  rotulo={`Arquivar a vaga ${vaga.titulo}`}
                >
                  <Archive aria-hidden="true" className="mr-1.5 size-4" />
                  Arquivar
                </BotaoDeAcao>
                <BotaoDeApagarVaga vaga={vaga} />
              </LinhaDeVaga>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="titulo-arquivadas">
        <h2 id="titulo-arquivadas" className="mb-2 text-2xl font-black tracking-tight text-white">
          Arquivadas
        </h2>
        <p className="mb-5 text-sm text-slate-400">
          Fora do mural, mas guardadas com as candidaturas. Desarquive para reabrir.
        </p>
        {arquivadas.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhuma vaga arquivada.</p>
        ) : (
          <ul className="grid gap-3">
            {arquivadas.map((vaga) => (
              <LinhaDeVaga key={vaga.id} vaga={vaga}>
                <BotaoDeAcao
                  acao={desarquivar}
                  campos={{ id: vaga.id }}
                  enviando="Desarquivando…"
                  rotulo={`Desarquivar a vaga ${vaga.titulo}`}
                >
                  <ArchiveRestore aria-hidden="true" className="mr-1.5 size-4" />
                  Desarquivar
                </BotaoDeAcao>
                <BotaoDeApagarVaga vaga={vaga} />
              </LinhaDeVaga>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function LinhaDeVaga({
  vaga,
  candidaturas,
  children,
}: {
  vaga: Vaga;
  candidaturas?: number | null;
  children: React.ReactNode;
}) {
  return (
    <li className="flex flex-col gap-4 rounded-lg border border-slate-800 bg-ink-900 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
      <div className="min-w-0">
        <Link
          className="font-bold break-words text-slate-100 hover:text-violet-300"
          href={`/vagas/${vaga.id}`}
        >
          {vaga.titulo}
        </Link>
        <p className="text-sm text-slate-400">
          {vaga.area} · {vaga.senioridade} · {vaga.local}
        </p>
        {typeof candidaturas === "number" && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-400">
            <Users aria-hidden="true" className="size-4" />
            {plural(candidaturas, "candidatura", "candidaturas")}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-start gap-2">{children}</div>
    </li>
  );
}

function BotaoDeApagarVaga({ vaga }: { vaga: Vaga }) {
  return (
    <BotaoDeAcao
      acao={apagar.bind(null, vaga.id)}
      pergunta={`Apagar "${vaga.titulo}"? As candidaturas dela vão junto, e não tem volta.`}
      enviando="Apagando…"
      variant="ghost"
      rotulo={`Apagar a vaga ${vaga.titulo}`}
    >
      <Trash2 aria-hidden="true" className="mr-1.5 size-4" />
      Apagar
    </BotaoDeAcao>
  );
}

/* O painel de quem se candidata: as candidaturas DELA. */
async function PainelDaCandidata({ quem }: { quem: Quem }) {
  const candidaturas = await listarCandidaturasDe(quem.id);

  return (
    <section aria-labelledby="titulo-candidaturas">
      <h2 id="titulo-candidaturas" className="mb-5 text-2xl font-black tracking-tight text-white">
        Suas candidaturas
      </h2>
      {candidaturas.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-700 bg-ink-900 px-6 py-10 text-center text-slate-400">
          Nenhuma candidatura ainda.{" "}
          <Link className="font-semibold text-violet-300 hover:text-violet-200" href="/vagas">
            Ver as vagas abertas
          </Link>
        </p>
      ) : (
        <ul className="grid gap-3">
          {candidaturas.map((candidatura) => (
            <li
              key={candidatura.id}
              className="flex flex-col gap-4 rounded-lg border border-slate-800 bg-ink-900 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5"
            >
              <div className="min-w-0">
                {candidatura.vaga ? (
                  <Link
                    className="font-bold break-words text-slate-100 hover:text-violet-300"
                    href={`/vagas/${candidatura.vaga.id}`}
                  >
                    {candidatura.vaga.titulo}
                  </Link>
                ) : (
                  <span className="font-bold text-slate-300">Vaga removida</span>
                )}
                <p className="text-sm text-slate-400">
                  {candidatura.vaga?.empresa ? `${candidatura.vaga.empresa} · ` : ""}
                  enviada em {new Date(candidatura.enviadaEm).toLocaleDateString("pt-BR")}
                </p>
                {candidatura.habilidades.length > 0 && (
                  <p className="mt-1 text-xs text-slate-500">
                    {candidatura.habilidades.join(" · ")}
                  </p>
                )}
              </div>
              <BotaoDeAcao
                acao={desistir.bind(null, candidatura.id)}
                pergunta={`Desistir da candidatura${
                  candidatura.vaga ? ` a "${candidatura.vaga.titulo}"` : ""
                }?`}
                enviando="Desistindo…"
                variant="ghost"
                rotulo={`Desistir da candidatura${
                  candidatura.vaga ? ` a ${candidatura.vaga.titulo}` : ""
                }`}
                className="shrink-0"
              >
                <Trash2 aria-hidden="true" className="mr-1.5 size-4" />
                Desistir
              </BotaoDeAcao>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
