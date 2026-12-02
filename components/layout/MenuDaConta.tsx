"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CircleUserRound, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";

/* O cabeçalho aparece em toda página. Se ele lesse a sessão no servidor, o
   site inteiro viraria dinâmico (ƒ) — mural e vagas deixariam de ser
   pré-gerados. Por isso quem pergunta é o navegador, ao endpoint de sessão do
   Auth.js, e só para decidir o link: "Entrar" ou "Minha área". Não é regra de
   segurança; as regras moram nas Server Actions. */
export default function MenuDaConta() {
  const caminho = usePathname();
  const [entrou, setEntrou] = useState<boolean | null>(null);

  useEffect(() => {
    let ativo = true;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((resposta) => (resposta.ok ? resposta.json() : null))
      .then((sessao: { user?: { id?: string } } | null) => {
        if (ativo) setEntrou(Boolean(sessao?.user?.id));
      })
      .catch(() => {
        if (ativo) setEntrou(false);
      });
    return () => {
      ativo = false;
    };
  }, [caminho]);

  const naConta = caminho === "/painel" || caminho === "/entrar" || caminho === "/cadastro";
  const classe = cn(
    "inline-flex items-center gap-1.5 border-b-2 border-transparent py-2.5 font-medium whitespace-nowrap transition-colors hover:border-coral-500 hover:text-white sm:py-6",
    naConta && "border-coral-500 text-white",
  );

  if (entrou) {
    return (
      <Link
        className={classe}
        href="/painel"
        aria-current={caminho === "/painel" ? "page" : undefined}
      >
        <CircleUserRound aria-hidden="true" className="size-4" />
        Minha área
      </Link>
    );
  }

  return (
    <Link
      className={classe}
      href="/entrar"
      aria-current={caminho === "/entrar" ? "page" : undefined}
    >
      <LogIn aria-hidden="true" className="size-4" />
      Entrar
    </Link>
  );
}
