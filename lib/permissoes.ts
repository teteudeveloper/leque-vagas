import type { Pessoa } from "@/lib/tipos";

/**
 * AS REGRAS DE QUEM PODE O QUÊ, num arquivo só.
 *
 * - a TELA usa para decidir o que desenhar (conveniência);
 * - a SERVER ACTION usa para decidir se faz (a tranca).
 *
 * A API não tem login: quem souber o endereço da equipe grava nela. Se a
 * ação não perguntar a estas funções, a regra não existe. Nenhuma delas lê
 * cookie ou vai à API: recebem `quem` (do usuarioAtual()) e, quando precisam,
 * o quê — buscado na API pela ação, e nunca vindo do formulário.
 */

type Quem = Pessoa;

/** Publicar vaga: só quem fala por uma empresa — e sempre pela empresa dela. */
export function podePublicar(quem: Quem | null): quem is Quem & { empresaSlug: string } {
  return quem?.papel === "empresa" && typeof quem.empresaSlug === "string";
}

/** Editar o perfil de uma empresa: só quem fala por ELA. */
export function podeEditarEmpresa(quem: Quem | null, slug: string): quem is Quem {
  return quem?.papel === "empresa" && quem.empresaSlug === slug;
}

/** Candidatar-se: só quem entrou como candidata. */
export function podeCandidatar(quem: Quem | null): quem is Quem {
  return quem?.papel === "candidata";
}

/** Arquivar e desarquivar: só quem publicou. Vaga sem dono ninguém mexe. */
export function podeArquivar(quem: Quem | null, vaga: { autorId: string | null }): quem is Quem {
  return quem !== null && vaga.autorId !== null && vaga.autorId === quem.id;
}

/** Editar e apagar: a MESMA regra do arquivar. Um nome novo, e não uma cópia:
 *  se a regra mudar, muda nos botões todos de uma vez. */
export function podeEditarVaga(quem: Quem | null, vaga: { autorId: string | null }): quem is Quem {
  return podeArquivar(quem, vaga);
}

/** Desistir de uma candidatura: só a pessoa que se candidatou. */
export function podeDesistir(
  quem: Quem | null,
  candidatura: { pessoaId: string | null },
): quem is Quem {
  return quem !== null && candidatura.pessoaId !== null && candidatura.pessoaId === quem.id;
}
