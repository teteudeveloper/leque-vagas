"use client";

import AvisoDoFormulario from "@/components/formularios/AvisoDoFormulario";
import BotaoDeEnviar from "@/components/formularios/BotaoDeEnviar";
import Campo from "@/components/formularios/Campo";
import { useFormulario } from "@/components/formularios/useFormulario";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AREAS, SENIORIDADES } from "@/lib/constantes";
import type { Estado, Vaga } from "@/lib/tipos";

type Props = {
  acao: (estadoAnterior: Estado, dados: FormData) => Promise<Estado>;
  /** Editar: o que a vaga tem agora. Publicar: nada. */
  vaga?: Vaga;
  botao: string;
  enviando: string;
};

/* O mesmo formulário publica e edita. O que muda é a ação que ele chama e o
   que já vem preenchido. Não há campo de empresa: por qual empresa se publica
   vem da sessão, na Server Action. */
export default function FormularioDeVaga({ acao, vaga, botao, enviando }: Props) {
  const { estado, pendente, envio, formulario } = useFormulario(acao);
  const { erros } = estado;
  // Antes do primeiro envio, o que a vaga já tem. Depois de uma recusa, o que
  // a pessoa digitou: ninguém digita tudo de novo.
  const valores = envio === 0 ? valoresDa(vaga) : estado.valores;

  return (
    <form {...formulario} className="grid max-w-2xl gap-6">
      {estado.mensagem && (
        <AvisoDoFormulario key={envio} tipo="erro">
          {estado.mensagem}
        </AvisoDoFormulario>
      )}

      <Campo
        nome="titulo"
        rotulo="Título da vaga"
        erro={erros.titulo}
        dica="Ex.: Pessoa Desenvolvedora Front-end Júnior"
      >
        {(controle) => <Input {...controle} maxLength={120} defaultValue={valores.titulo} />}
      </Campo>

      <div className="grid gap-6 sm:grid-cols-2">
        <Campo nome="area" rotulo="Área" erro={erros.area}>
          {(controle) => (
            <Select {...controle} defaultValue={valores.area ?? ""}>
              <option value="">Escolha a área…</option>
              {AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </Select>
          )}
        </Campo>

        <Campo nome="senioridade" rotulo="Senioridade" erro={erros.senioridade}>
          {(controle) => (
            <Select {...controle} defaultValue={valores.senioridade ?? ""}>
              <option value="">Escolha a senioridade…</option>
              {SENIORIDADES.map((senioridade) => (
                <option key={senioridade} value={senioridade}>
                  {senioridade}
                </option>
              ))}
            </Select>
          )}
        </Campo>
      </div>

      <Campo
        nome="local"
        rotulo="Formato e local"
        erro={erros.local}
        dica="Ex.: Remoto; Híbrido · Recife; Presencial · São Paulo"
      >
        {(controle) => <Input {...controle} maxLength={60} defaultValue={valores.local} />}
      </Campo>

      <Campo
        nome="descricao"
        rotulo="Descrição"
        erro={erros.descricao}
        dica="Entre 80 e 2.000 caracteres. Separe os blocos com uma linha em branco, comece itens de lista com “- ” e termine subtítulos com “:”."
      >
        {(controle) => (
          <Textarea
            {...controle}
            rows={10}
            maxLength={2000}
            placeholder={
              "Apresente o time e o contexto da vaga.\n\nO que você vai fazer:\n- Primeira atividade\n- Segunda atividade\n\nO que esperamos:\n- Primeiro requisito"
            }
            defaultValue={valores.descricao}
          />
        )}
      </Campo>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-700 bg-ink-900 p-4 has-checked:border-violet-400 has-checked:bg-violet-950/40 has-focus-visible:ring-2 has-focus-visible:ring-violet-500">
        <input
          type="checkbox"
          name="aceitaIniciante"
          defaultChecked={valores.aceitaIniciante === "on"}
          className="mt-1 size-4 accent-violet-600"
        />
        <span>
          <span className="block font-semibold text-slate-200">Aceita iniciantes</span>
          <span className="block text-sm text-slate-400">
            Marque se a vaga é aberta a pessoas em transição de carreira ou sem experiência
            anterior.
          </span>
        </span>
      </label>

      <div>
        <BotaoDeEnviar size="lg" enviando={enviando} pendente={pendente}>
          {botao}
        </BotaoDeEnviar>
      </div>
    </form>
  );
}

/** A vaga no formato do formulário: tudo texto, e o checkbox marcado é "on". */
function valoresDa(vaga?: Vaga): Record<string, string> {
  if (!vaga) return {};
  return {
    titulo: vaga.titulo,
    area: vaga.area,
    senioridade: vaga.senioridade,
    local: vaga.local,
    descricao: vaga.descricao,
    ...(vaga.aceitaIniciante ? { aceitaIniciante: "on" } : {}),
  };
}
