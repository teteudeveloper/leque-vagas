import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import CabecalhoDaPagina from "@/components/compartilhados/CabecalhoDaPagina";
import EstadoDaPagina from "@/components/compartilhados/EstadoDaPagina";
import { buttonVariants } from "@/components/ui/button";
import { buscarEmpresa } from "@/lib/api";
import { podeEditarEmpresa } from "@/lib/permissoes";
import { usuarioAtual } from "@/lib/sessao";
import FormularioDaEmpresa from "./formulario";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const empresa = await buscarEmpresa(slug);
  if (!empresa) return { title: "Empresa não encontrada" };
  return { title: `Editar ${empresa.nome}`, robots: { index: false } };
}

export default async function EditarEmpresa({ params }: Props) {
  const { slug } = await params;
  const [quem, empresa] = await Promise.all([usuarioAtual(), buscarEmpresa(slug)]);
  if (!quem) redirect(`/entrar?callbackUrl=/empresas/${encodeURIComponent(slug)}/editar`);
  if (!empresa) notFound();

  // A tela pergunta a mesma regra da ação: só quem fala pela empresa vê o formulário.
  if (!podeEditarEmpresa(quem, empresa.slug)) {
    return (
      <EstadoDaPagina
        titulo={`Só quem fala pela ${empresa.nome} edita este perfil`}
        descricao="O perfil de uma empresa só pode ser alterado pela conta de empresa ligada a ela."
      >
        <Link className={buttonVariants()} href={`/empresas/${empresa.slug}`}>
          Ver o perfil
        </Link>
        <Link className={buttonVariants({ variant: "secondary" })} href="/painel">
          Minha área
        </Link>
      </EstadoDaPagina>
    );
  }

  return (
    <section className="py-12 pb-24">
      <Link
        className="mb-12 inline-flex items-center gap-1.5 font-bold text-violet-300 hover:text-violet-200"
        href="/painel"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Voltar para a minha área
      </Link>
      <CabecalhoDaPagina
        sobretitulo="Perfil da empresa"
        titulo={`Editar ${empresa.nome}`}
        descricao="As alterações são publicadas assim que você salva e aparecem no perfil e nas vagas da empresa. Todos os campos são obrigatórios."
      />
      <FormularioDaEmpresa empresa={empresa} />
    </section>
  );
}
