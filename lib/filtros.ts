import { AREAS, SENIORIDADES } from "@/lib/constantes";
import type { FiltrosDoMural } from "@/lib/tipos";

type Parametros = Record<string, string | string[] | undefined>;

function primeiro(valor: string | string[] | undefined) {
  return (Array.isArray(valor) ? valor[0] : valor)?.trim() ?? "";
}

/* Os filtros do mural moram na URL (?busca=&area=&senioridade=&iniciante=true):
   o link copiado abre filtrado noutra aba, e o voltar do navegador funciona.
   O que vem da URL é digitado por qualquer pessoa, então só passa o que é
   uma opção conhecida. */
export function lerFiltros(parametros: Parametros): FiltrosDoMural {
  const busca = primeiro(parametros.busca).slice(0, 80);
  const area = primeiro(parametros.area);
  const senioridade = primeiro(parametros.senioridade);

  return {
    ...(busca ? { busca } : {}),
    ...((AREAS as readonly string[]).includes(area) ? { area } : {}),
    ...((SENIORIDADES as readonly string[]).includes(senioridade) ? { senioridade } : {}),
    ...(primeiro(parametros.iniciante) === "true" ? { iniciante: true } : {}),
  };
}

/** O caminho inverso: os filtros de volta para a URL. */
export function urlDosFiltros(filtros: FiltrosDoMural) {
  const parametros = new URLSearchParams();
  if (filtros.busca) parametros.set("busca", filtros.busca);
  if (filtros.area) parametros.set("area", filtros.area);
  if (filtros.senioridade) parametros.set("senioridade", filtros.senioridade);
  if (filtros.iniciante) parametros.set("iniciante", "true");
  const consulta = parametros.toString();
  return consulta ? `/vagas?${consulta}` : "/vagas";
}
