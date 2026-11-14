import { Badge } from "@/components/ui/badge";
import type { Vaga } from "@/lib/tipos";

export default function EtiquetasDaVaga({ vaga }: { vaga: Vaga }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Características da vaga">
      <li>
        <Badge>{vaga.senioridade}</Badge>
      </li>
      <li>
        <Badge>{vaga.local}</Badge>
      </li>
      {vaga.aceitaIniciante && (
        <li>
          <Badge className="border-emerald-500/30 bg-emerald-950/60 text-emerald-200">
            Aceita iniciantes
          </Badge>
        </li>
      )}
    </ul>
  );
}
