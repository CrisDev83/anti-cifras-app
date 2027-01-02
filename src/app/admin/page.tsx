import { Suspense } from "react";
import Link from "next/link";
import { Plan } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { isTesterEmail } from "@/lib/plan";
import { resetUserProgress, toggleUserPlan } from "./actions";
import { ConfirmSubmitButton } from "./ConfirmSubmitButton";

interface AdminPageProps {
  searchParams: Promise<{ q?: string; plan?: string }>;
}

async function AdminContent({ searchParams }: AdminPageProps) {
  const session = await requireAdmin();
  const params = await searchParams;

  const query = params.q?.trim() ?? "";
  const planFilter =
    params.plan === "free" || params.plan === "pro"
      ? (params.plan as Plan)
      : undefined;

  const [totalUsers, proUsers, freeUsers, users] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { plan: "pro" } }),
    prisma.user.count({ where: { plan: "free" } }),
    prisma.user.findMany({
      where: {
        ...(planFilter ? { plan: planFilter } : {}),
        ...(query
          ? {
              OR: [
                { name: { contains: query, mode: "insensitive" } },
                { email: { contains: query, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        progress: true,
        _count: { select: { completedExercises: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  return (
    <main className="mx-auto max-w-6xl p-6 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Painel Admin — Anti-Cifras</h1>
          <p className="text-sm opacity-70">
            Sessão ativa: {session.user?.email}
          </p>
        </div>
        <Link
          href="/"
          className="rounded-md border px-3 py-1.5 text-sm hover:bg-black/5"
        >
          Voltar ao app
        </Link>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border p-4">
          <p className="text-xs uppercase opacity-60">Total de Utilizadores</p>
          <p className="mt-1 text-3xl font-bold">{totalUsers}</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-xs uppercase opacity-60">Plano Pro</p>
          <p className="mt-1 text-3xl font-bold">{proUsers}</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-xs uppercase opacity-60">Plano Free</p>
          <p className="mt-1 text-3xl font-bold">{freeUsers}</p>
        </div>
      </section>

      <form className="flex flex-wrap gap-2" method="get" action="/admin">
        <input
          type="text"
          name="q"
          defaultValue={query}
          placeholder="Buscar por nome ou e-mail..."
          className="flex-1 min-w-[220px] rounded-md border px-3 py-2 text-sm"
        />
        <select
          name="plan"
          defaultValue={planFilter ?? ""}
          className="rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100"
        >
          <option value="" className="bg-zinc-950 text-zinc-100">
            Todos os planos
          </option>
          <option value="free" className="bg-zinc-950 text-zinc-100">
            Free
          </option>
          <option value="pro" className="bg-zinc-950 text-zinc-100">
            Pro
          </option>
        </select>
        <button
          type="submit"
          className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-black/5"
        >
          Filtrar
        </button>
      </form>

      <section className="overflow-x-auto rounded-lg border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-black/5 text-xs uppercase">
            <tr>
              <th className="p-3">Utilizador</th>
              <th className="p-3">Plano</th>
              <th className="p-3">XP / Streak</th>
              <th className="p-3">Exercícios</th>
              <th className="p-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center opacity-60">
                  Nenhum utilizador encontrado.
                </td>
              </tr>
            ) : (
              users.map((user) => {
                const nextPlan: Plan = user.plan === "pro" ? "free" : "pro";
                return (
                  <tr key={user.id}>
                    <td className="p-3">
                      <div className="font-medium">{user.name ?? "Sem nome"}</div>
                      <div className="text-xs opacity-70">{user.email}</div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-full border px-2.5 py-0.5 text-xs font-medium uppercase">
                          {user.plan}
                        </span>
                        {isTesterEmail(user.email) && (
                          <span className="rounded-full border border-cyan-500/50 bg-cyan-500/10 px-2.5 py-0.5 text-xs font-medium uppercase text-cyan-300">
                            Tester
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      {user.progress?.xp ?? 0} XP · {user.progress?.streak ?? 0}d
                    </td>
                    <td className="p-3">{user._count.completedExercises}</td>
                    <td className="p-3">
                      <div className="flex justify-end gap-2">
                        <form
                          action={async () => {
                            "use server";
                            await toggleUserPlan(user.id, nextPlan);
                          }}
                        >
                          <ConfirmSubmitButton
                            message={`Alterar o plano de ${user.email} para ${nextPlan.toUpperCase()}?`}
                            className="rounded-md border px-2.5 py-1 text-xs hover:bg-black/5"
                          >
                            Mudar para {nextPlan.toUpperCase()}
                          </ConfirmSubmitButton>
                        </form>
                        <form
                          action={async () => {
                            "use server";
                            await resetUserProgress(user.id);
                          }}
                        >
                          <ConfirmSubmitButton
                            message={`Resetar todo o progresso de ${user.email}? Essa ação não pode ser desfeita.`}
                            className="rounded-md border px-2.5 py-1 text-xs hover:bg-black/5"
                          >
                            Resetar progresso
                          </ConfirmSubmitButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </section>
    </main>
  );
}

export default function AdminPage(props: AdminPageProps) {
  return (
    <Suspense fallback={<div className="p-6 text-sm opacity-70">Carregando painel...</div>}>
      <AdminContent {...props} />
    </Suspense>
  );
}
