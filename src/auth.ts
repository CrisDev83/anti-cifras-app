import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [Google],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, trigger }) {
      if (trigger === "signIn" || !token.plan) {
        token.plan = "free";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.plan = token.plan === "pro" ? "pro" : "free";
      }
      return session;
    },
  },
});
