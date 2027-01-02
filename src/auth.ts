import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";
import { getUserPlanFromDb, isTesterEmail } from "@/lib/plan";

const isDev = process.env.NODE_ENV === "development";
const devSeedEmails = new Set([
  "aluno.free@teste.local",
  "aluno.pro@teste.local",
]);

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google,
    ...(isDev
      ? [
          Credentials({
            id: "dev-seed",
            name: "Conta de Teste (Seed)",
            credentials: {
              email: { label: "E-mail de teste", type: "email" },
            },
            async authorize(credentials) {
              const email =
                typeof credentials?.email === "string"
                  ? credentials.email.trim().toLowerCase()
                  : "";

              if (!email || !devSeedEmails.has(email)) {
                return null;
              }

              const dbUser = await prisma.user.findUnique({
                where: { email },
                select: {
                  id: true,
                  email: true,
                  name: true,
                  image: true,
                  plan: true,
                },
              });

              if (!dbUser) {
                return null;
              }

              return dbUser;
            },
          }),
        ]
      : []),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user, trigger }) {
      const email = user?.email ?? token.email;

      if (email && (trigger === "signIn" || !token.userId)) {
        const dbUser = await prisma.user.upsert({
          where: { email },
          update: {
            ...(user?.name ? { name: user.name } : {}),
            ...(user?.image ? { image: user.image } : {}),
          },
          create: {
            email,
            name: user?.name ?? null,
            image: user?.image ?? null,
            progress: {
              create: {
                xp: 250,
              },
            },
          },
          select: {
            id: true,
            plan: true,
          },
        });

        token.userId = dbUser.id;
        token.plan = await getUserPlanFromDb(dbUser.id);
      } else if (typeof token.userId === "string") {
        token.plan = await getUserPlanFromDb(token.userId);
      }

      if (!token.plan) {
        token.plan = "free";
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        if (typeof token.userId === "string") {
          session.user.id = token.userId;
        }
        session.user.plan = token.plan === "pro" ? "pro" : "free";
        session.user.isTester = isTesterEmail(session.user.email);
      }
      return session;
    },
  },
});
