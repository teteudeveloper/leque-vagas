import Link from "next/link";
import Image from "next/image";
import { EQUIPE } from "@/lib/constantes";

const COLUNAS = [
  {
    titulo: "Para pessoas candidatas",
    links: [
      { href: "/vagas", rotulo: "Vagas abertas" },
      { href: "/#como-funciona", rotulo: "Como funciona" },
    ],
  },
  {
    titulo: "Para empresas",
    links: [{ href: "/vagas/nova", rotulo: "Publicar uma vaga" }],
  },
  {
    titulo: "Institucional",
    links: [
      { href: "/sobre", rotulo: "Sobre o projeto" },
      { href: "/termos", rotulo: "Termos de Uso" },
      { href: "/privacidade", rotulo: "Política de Privacidade" },
    ],
  },
] as const;

export default function Rodape() {
  return (
    <footer className="mt-20 bg-ink-950 text-sm text-slate-300">
      <div className="mx-auto grid w-[min(1120px,calc(100%-2.5rem))] gap-12 py-14 sm:grid-cols-[1.5fr_repeat(3,1fr)] lg:py-16">
        <div className="max-w-xs">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center overflow-hidden rounded-lg bg-coral-500">
              <Image src="/icon.svg" alt="" width={36} height={36} />
            </span>
            <p className="text-base font-extrabold tracking-tight text-white">Leque de Vagas</p>
          </div>
          <p className="mt-4 leading-relaxed text-slate-400">
            Vagas de tecnologia para quem está começando, com requisitos claros e candidatura
            simples, sem cadastro.
          </p>
        </div>
        {COLUNAS.map((coluna) => (
          <nav key={coluna.titulo} aria-label={coluna.titulo}>
            <p className="mb-4 font-bold text-white">{coluna.titulo}</p>
            <ul className="space-y-2">
              {coluna.links.map((link) => (
                <li key={link.rotulo}>
                  <Link className="transition-colors hover:text-violet-300" href={link.href}>
                    {link.rotulo}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-slate-800">
        <p className="mx-auto w-[min(1120px,calc(100%-2.5rem))] py-5 text-xs leading-relaxed text-slate-500">
          © {new Date().getFullYear()} Leque de Vagas · Projeto acadêmico desenvolvido por{" "}
          {EQUIPE.slice(0, -1).join(", ")} e {EQUIPE.at(-1)}. Vagas e empresas do catálogo são
          fictícias.
        </p>
      </div>
    </footer>
  );
}
