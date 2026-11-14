import { Skeleton } from "@/components/ui/skeleton";

// O fallback da lista. Cada item tem a altura de uma linha real, para a página
// não pular quando as vagas chegarem. Três itens bastam.
export default function ListaEsqueleto() {
  return (
    <ul className="m-0 list-none p-0" aria-hidden="true">
      {[1, 2, 3].map((item) => (
        <li key={item} className="rounded-lg border border-slate-800 bg-ink-900 px-4 py-5">
          <Skeleton className="mb-2 h-5 w-3/5 max-w-md" />
          <Skeleton className="h-4 w-2/5 max-w-xs" />
        </li>
      ))}
    </ul>
  );
}
