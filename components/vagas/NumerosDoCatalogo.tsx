import { buscarNumeros } from "@/lib/api";
import { plural } from "@/lib/texto";

// Busca sozinho, dentro do próprio <Suspense>, para não segurar o título da página.
// Quem conta é a API (GET /numeros), com a etiqueta "vagas".
export default async function NumerosDoCatalogo() {
  const numeros = await buscarNumeros();
  const total = numeros?.total ?? 0;
  const iniciantes = numeros?.aceitamIniciante ?? 0;

  return (
    <div className="border-l-2 border-coral-500 pl-4 sm:min-w-56">
      <span className="block font-mono text-[10px] font-bold tracking-[0.16em] text-slate-500 uppercase">
        Catálogo ao vivo
      </span>
      <strong className="mt-1 block text-sm text-slate-200">
        {plural(total, "vaga aberta", "vagas abertas")} ·{" "}
        {iniciantes === 1 ? "1 aceita" : `${iniciantes} aceitam`} iniciantes
      </strong>
    </div>
  );
}
