import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { conferirLogin } from "@/lib/api";
import { EsquemaDoLogin } from "@/lib/esquemas";

/* O porteiro. Quem confere a senha é a API (POST /sessoes): o site nunca vê
   nem guarda senha ou hash. No crachá (o cookie JWT assinado com o
   AUTH_SECRET) vai só o id da pessoa; o resto — nome, papel, empresa — o
   usuarioAtual() pergunta à API a cada pedido. */
export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: { signIn: "/entrar" },
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      credentials: { email: {}, senha: {} },
      // A ÚNICA função que decide se a pessoa é quem diz ser. null = não conferiu.
      async authorize(credenciais) {
        const analise = EsquemaDoLogin.safeParse(credenciais);
        if (!analise.success) return null;
        const pessoa = await conferirLogin(analise.data.email, analise.data.senha);
        if (!pessoa) return null;
        return { id: pessoa.id };
      },
    }),
  ],
  callbacks: {
    // Usado pelo proxy.ts: sem crachá, as rotas do matcher mandam para /entrar.
    authorized({ auth: sessao }) {
      return Boolean(sessao?.user?.id);
    },
    jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      return token;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
