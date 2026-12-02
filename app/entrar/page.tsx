import type { Metadata } from "next";
import Link from "next/link";
import CabecalhoDaPagina from "@/components/compartilhados/CabecalhoDaPagina";
import { Card, CardContent } from "@/components/ui/card";
import FormularioDeEntrada from "./formulario";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };

type Props = { searchParams: Promise<{ callbackUrl?: string | string[] }> };

/** O proxy manda para cá com ?callbackUrl=… : depois de entrar, a pessoa volta para lá. */
function caminhoDeVolta(callbackUrl: string | string[] | undefined) {
  const valor = Array.isArray(callbackUrl) ? callbackUrl[0] : callbackUrl;
  if (!valor) return undefined;
  try {
    const url = new URL(valor, "http://local");
    return `${url.pathname}${url.search}`;
  } catch {
    return undefined;
  }
}

export default async function Entrar({ searchParams }: Props) {
  const destino = caminhoDeVolta((await searchParams).callbackUrl);

  return (
    <section className="mx-auto max-w-lg py-12 pb-24">
      <CabecalhoDaPagina
        sobretitulo="Sua conta"
        titulo="Entrar"
        descricao="Candidatas acompanham as candidaturas; empresas publicam e cuidam das vagas."
      />
      <Card>
        <CardContent className="pt-6">
          <FormularioDeEntrada destino={destino} />
        </CardContent>
      </Card>
      <p className="mt-6 text-sm text-slate-400">
        Ainda não tem conta?{" "}
        <Link className="font-semibold text-violet-300 hover:text-violet-200" href="/cadastro">
          Crie a sua conta de candidata
        </Link>
        .
      </p>
    </section>
  );
}
