"use client";

import AvisoDoFormulario from "@/components/formularios/AvisoDoFormulario";
import BotaoDeEnviar from "@/components/formularios/BotaoDeEnviar";
import Campo from "@/components/formularios/Campo";
import { useFormulario } from "@/components/formularios/useFormulario";
import { Input } from "@/components/ui/input";
import { cadastrar } from "./acoes";

// Três campos, e nenhum deles é o papel: quem se cadastra pelo site é candidata.
export default function FormularioDeCadastro() {
  const { estado, pendente, envio, formulario } = useFormulario(cadastrar);
  const { erros, valores } = estado;

  return (
    <form {...formulario} className="grid gap-6">
      {estado.mensagem && (
        <AvisoDoFormulario key={envio} tipo="erro">
          {estado.mensagem}
        </AvisoDoFormulario>
      )}

      <Campo nome="nome" rotulo="Nome completo" erro={erros.nome}>
        {(controle) => (
          <Input {...controle} autoComplete="name" maxLength={80} defaultValue={valores.nome} />
        )}
      </Campo>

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

      <Campo
        nome="senha"
        rotulo="Senha"
        erro={erros.senha}
        dica="De 8 a 72 caracteres. Projeto acadêmico: não use uma senha que você usa em outro lugar."
      >
        {(controle) => (
          <Input {...controle} type="password" autoComplete="new-password" maxLength={72} />
        )}
      </Campo>

      <div>
        <BotaoDeEnviar size="lg" enviando="Criando a conta…" pendente={pendente}>
          Criar conta
        </BotaoDeEnviar>
      </div>
    </form>
  );
}
