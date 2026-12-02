import { z } from "zod";
import { AREAS, HABILIDADES, SENIORIDADES } from "@/lib/constantes";

// O que chega do formulário é sempre texto. Os esquemas limpam espaços,
// conferem regras e devolvem mensagens em português, campo a campo.
//
// Repare no que NÃO está em nenhum esquema: empresaSlug da vaga, autorId,
// papel da conta, nome e e-mail da candidatura. Esses vêm da SESSÃO, nunca do
// formulário — campo fora do esquema é ignorado, então enfiar um pelo DevTools
// não adianta.

const texto = () => z.string("Preencha este campo.").trim();

export const EsquemaDaVaga = z.object({
  titulo: texto()
    .min(5, "O título precisa de pelo menos 5 caracteres.")
    .max(120, "O título pode ter no máximo 120 caracteres."),
  area: z.enum(AREAS, "Escolha a área."),
  senioridade: z.enum(SENIORIDADES, "Escolha a senioridade."),
  local: texto()
    .min(3, "Informe o formato de trabalho e, se houver, a cidade. Ex.: Remoto, Híbrido · Recife.")
    .max(60, "O local pode ter no máximo 60 caracteres."),
  descricao: texto()
    .min(80, "Descreva a vaga com pelo menos 80 caracteres.")
    .max(2000, "A descrição pode ter no máximo 2.000 caracteres."),
  // O checkbox manda "on" quando marcado e nada quando não. A API quer booleano.
  aceitaIniciante: z
    .literal("on")
    .optional()
    .transform((valor) => valor === "on"),
});

export const EsquemaDaEmpresa = z.object({
  nome: texto()
    .min(2, "O nome precisa de pelo menos 2 caracteres.")
    .max(80, "O nome pode ter no máximo 80 caracteres."),
  sobre: texto()
    .min(40, "Apresente a empresa com pelo menos 40 caracteres.")
    .max(600, "A apresentação da empresa pode ter no máximo 600 caracteres."),
  site: texto().pipe(
    z.url({
      protocol: /^https?$/,
      error: "Informe o endereço completo, começando com https://.",
    }),
  ),
});

export const EsquemaDaCandidatura = z.object({
  vagaId: texto().min(1, "Vaga não informada."),
  habilidades: z
    .array(z.enum(HABILIDADES), "Escolha pelo menos uma habilidade.")
    .min(1, "Escolha pelo menos uma habilidade.")
    .max(HABILIDADES.length),
});

export const EsquemaDoId = z.object({
  id: texto().min(1, "Vaga não informada."),
});

export const EsquemaDoLogin = z.object({
  email: texto().toLowerCase().pipe(z.email("Informe um e-mail válido, como nome@exemplo.com.")),
  senha: z.string("Informe a senha.").min(1, "Informe a senha."),
});

export const EsquemaDoCadastro = z.object({
  nome: texto()
    .min(3, "Informe o seu nome completo.")
    .max(80, "O nome pode ter no máximo 80 caracteres."),
  email: texto().toLowerCase().pipe(z.email("Informe um e-mail válido, como nome@exemplo.com.")),
  senha: z
    .string("A senha precisa de pelo menos 8 caracteres.")
    .min(8, "A senha precisa de pelo menos 8 caracteres.")
    .max(72, "A senha pode ter no máximo 72 caracteres."),
});
