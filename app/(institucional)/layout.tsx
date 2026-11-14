import { Sobretitulo } from "@/components/compartilhados/CabecalhoDaPagina";

// Moldura dos documentos institucionais (termos e privacidade): mesma largura
// de leitura e a mesma tipografia para títulos, parágrafos e listas.
export default function InstitucionalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <article className="max-w-2xl py-20 sm:py-24">
      <Sobretitulo>Institucional</Sobretitulo>
      <div className="space-y-5 text-lg leading-relaxed text-slate-400 [&_h1]:mb-3 [&_h1]:text-4xl [&_h1]:font-black [&_h1]:tracking-tight [&_h1]:text-white sm:[&_h1]:text-5xl [&_h2]:mt-12 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-100 [&_li]:pl-1 [&_strong]:text-slate-200 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
        {children}
      </div>
    </article>
  );
}
