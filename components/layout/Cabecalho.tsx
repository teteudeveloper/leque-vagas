import Link from "next/link";
import Image from "next/image";
import MenuDaConta from "@/components/layout/MenuDaConta";
import MenuLink from "@/components/layout/MenuLink";
import { NAVEGACAO } from "@/lib/constantes";

export default function Cabecalho() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-ink-950 text-white shadow-lg shadow-ink-950/10">
      <div className="mx-auto flex min-h-20 w-[min(1120px,calc(100%-2.5rem))] flex-col items-start justify-between gap-3 pt-4 sm:flex-row sm:items-center sm:gap-8 sm:pt-0">
        <Link
          className="flex shrink-0 items-center gap-2.5 text-lg font-extrabold tracking-tight text-white"
          href="/"
        >
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center overflow-hidden rounded-lg bg-coral-500"
          >
            <Image src="/icon.svg" alt="" width={36} height={36} className="size-full" priority />
          </span>
          <span>
            Leque <span className="text-coral-500">de Vagas</span>
          </span>
        </Link>
        <nav
          aria-label="Navegação principal"
          className="flex w-full gap-4 overflow-x-auto text-sm text-slate-300 sm:w-auto sm:gap-6"
        >
          {NAVEGACAO.map((item) => (
            <MenuLink key={item.href} href={item.href}>
              {item.rotulo}
            </MenuLink>
          ))}
          <MenuDaConta />
        </nav>
      </div>
    </header>
  );
}
