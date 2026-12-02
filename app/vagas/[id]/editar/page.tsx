import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Trash2 } from "lucide-react";
import CabecalhoDaPagina from "@/components/compartilhados/CabecalhoDaPagina";
import EstadoDaPagina from "@/components/compartilhados/EstadoDaPagina";
import BotaoDeAcao from "@/components/formularios/BotaoDeAcao";
import { buttonVariants } from "@/components/ui/button";
import FormularioDeVaga from "@/components/vagas/FormularioDeVaga";
import { buscarVaga } from "@/lib/api";
import { podeEditarVaga } from "@/lib/permissoes";
import { usuarioAtual } from "@/lib/sessao";
import { apagar, editarVaga } from "./acoes";

export const metadata: Metadata = { title: "Editar vaga", robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

export default async function EditarVaga({ params }: Props) {
  const { id } = await params;
  const [quem, vaga] = await Promise.all([usuarioAtual(), buscarVaga(id)]);
  if (!quem) redirect(`/entrar?callbackUrl=/vagas/${encodeURIComponent(id)}/editar`);
  if (!vaga) notFound();

  // A tela pergunta a mesma regra da ação. Esconder o formulário é
  // conveniência; a tranca continua sendo a Server Action.
  if (!podeEditarVaga(quem, vaga)) {
    return (
      <EstadoDaPagina
        titulo="Só quem publicou esta vaga pode editar"
        descricao={`“${vaga.titulo}” foi publicada por outra conta. Você pode ver a vaga, mas não alterá-la.`}
      >
        <Link className={buttonVariants()} href={`/vagas/${vaga.id}`}>
          Ver a vaga
        </Link>
        <Link className={buttonVariants({ variant: "secondary" })} href="/painel">
          Minha área
        </Link>
      </EstadoDaPagina>
    );
  }

  return (
    <section>
      <CabecalhoDaPagina
        sobretitulo={vaga.arquivada ? "Vaga arquivada" : "Vaga publicada"}
        titulo="Editar a vaga"
        descricao={`Publicada pela ${vaga.empresa}. As alterações aparecem no mural assim que você salva.`}
      />
      <div className="border-t border-slate-800 pt-8">
        <FormularioDeVaga
          acao={editarVaga.bind(null, vaga.id)}
          vaga={vaga}
          botao="Salvar alterações"
          enviando="Salvando…"
        />
      </div>

      <section
        aria-labelledby="titulo-apagar-vaga"
        className="mt-16 max-w-2xl rounded-xl border border-red-500/30 bg-red-950/20 p-6 sm:p-8"
      >
        <h2 id="titulo-apagar-vaga" className="text-xl font-black tracking-tight text-white">
          Apagar a vaga
        </h2>
        <p className="mt-2 mb-5 text-sm leading-relaxed text-slate-300">
          A vaga some do mural, e as candidaturas dela vão junto. Não tem volta: se ela só fechou,
          arquive pela sua área.
        </p>
        <BotaoDeAcao
          acao={apagar.bind(null, vaga.id)}
          pergunta={`Apagar "${vaga.titulo}"? As candidaturas dela vão junto, e não tem volta.`}
          enviando="Apagando…"
          variant="default"
        >
          <Trash2 aria-hidden="true" className="mr-2 size-4" />
          Apagar a vaga
        </BotaoDeAcao>
      </section>
    </section>
  );
}
