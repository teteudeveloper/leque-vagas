import type { Metadata } from "next";
import Link from "next/link";
import CabecalhoDaPagina from "@/components/compartilhados/CabecalhoDaPagina";
import { Card, CardContent } from "@/components/ui/card";
import FormularioDeCadastro from "./formulario";

export const metadata: Metadata = {
  title: "Criar conta",
  description: "Crie a sua conta de candidata para se candidatar às vagas do Leque de Vagas.",
};

export default function Cadastro() {
  return (
    <section className="mx-auto max-w-lg py-12 pb-24">
      <CabecalhoDaPagina
        sobretitulo="Sua conta"
        titulo="Criar conta"
        descricao="A conta criada aqui é de candidata: com ela você se candidata às vagas e acompanha tudo na sua área. Contas de empresa são cadastradas pela equipe."
      />
      <Card>
        <CardContent className="pt-6">
          <FormularioDeCadastro />
        </CardContent>
      </Card>
      <p className="mt-6 text-sm text-slate-400">
        Já tem conta?{" "}
        <Link className="font-semibold text-violet-300 hover:text-violet-200" href="/entrar">
          Entre com ela
        </Link>
        .
      </p>
    </section>
  );
}
