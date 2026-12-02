import { Skeleton } from "@/components/ui/skeleton";
import ListaEsqueleto from "@/components/vagas/ListaEsqueleto";

export default function CarregandoPainel() {
  return (
    <div className="py-12 pb-24" role="status" aria-label="Carregando a sua área">
      <Skeleton className="mb-3 h-4 w-32" />
      <Skeleton className="mb-10 h-10 w-72" />
      <ListaEsqueleto />
    </div>
  );
}
