/* A primeira tranca: sem crachá, estas rotas nem abrem — o Auth.js manda para
   /entrar (o callback `authorized` do auth.ts). Não é a única: cada página e
   cada Server Action conferem de novo quem está chamando, porque o proxy só
   sabe SE alguém entrou, e não O QUE essa pessoa pode fazer. */
export { auth as proxy } from "@/auth";

export const config = {
  matcher: ["/painel", "/vagas/nova", "/vagas/:id/editar", "/empresas/:slug/editar"],
};
