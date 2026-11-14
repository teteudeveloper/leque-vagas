import { listarVagas } from "@/lib/api";
import { plural } from "@/lib/texto";

// Busca sozinho, dentro do próprio <Suspense>, para não segurar o título da página.
export default async function NumerosDoCatalogo() {
  const vagas = await listarVagas();
  const iniciantes = vagas.filter((vaga) => vaga.aceitaIniciante).length;

  return (
    <div className="border-l-2 border-coral-500 pl-4 sm:min-w-56">
      <span className="block font-mono text-[10px] font-bold tracking-[0.16em] text-slate-500 uppercase">
        Catálogo ao vivo
      </span>
      <strong className="mt-1 block text-sm text-slate-200">
        {plural(vagas.length, "vaga", "vagas")} ·{" "}
        {iniciantes === 1 ? "1 aceita" : `${iniciantes} aceitam`} iniciantes
      </strong>
    </div>
  );
}
