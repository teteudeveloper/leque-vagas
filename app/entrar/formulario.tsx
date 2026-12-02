"use client";

import AvisoDoFormulario from "@/components/formularios/AvisoDoFormulario";
import BotaoDeEnviar from "@/components/formularios/BotaoDeEnviar";
import Campo from "@/components/formularios/Campo";
import { useFormulario } from "@/components/formularios/useFormulario";
import { Input } from "@/components/ui/input";
import { entrar } from "./acoes";

export default function FormularioDeEntrada({ destino }: { destino?: string }) {
  const { estado, pendente, envio, formulario } = useFormulario(entrar);
  const { erros, valores } = estado;

  return (
    <form {...formulario} className="grid gap-6">
      {destino && <input type="hidden" name="destino" value={destino} />}

      {estado.mensagem && (
        <AvisoDoFormulario key={envio} tipo="erro">
          {estado.mensagem}
        </AvisoDoFormulario>
      )}

      <Campo nome="email" rotulo="E-mail" erro={erros.email}>
        {(controle) => (
          <Input
            {...controle}
            type="email"
            inputMode="email"
            autoComplete="email"
            defaultValue={valores.email}
          />
        )}
      </Campo>

      <Campo nome="senha" rotulo="Senha" erro={erros.senha}>
        {(controle) => <Input {...controle} type="password" autoComplete="current-password" />}
      </Campo>

      <div>
        <BotaoDeEnviar size="lg" enviando="Entrando…" pendente={pendente}>
          Entrar
        </BotaoDeEnviar>
      </div>
    </form>
  );
}
