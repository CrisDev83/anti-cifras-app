"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

const isDev = process.env.NODE_ENV === "development";

function LoginForm() {
  const [isLoading, setIsLoading] = useState(false);
  const searchParams = useSearchParams();
  const authError = searchParams.get("error");

  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);
      await signIn("google", { callbackUrl: "/" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDevLogin = async (email: string) => {
    try {
      setIsLoading(true);
      await signIn("dev-seed", { email, callbackUrl: "/" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm rounded-2xl border border-outline-variant bg-surface-container p-8 shadow-2xl">
      <div className="mb-8 text-center">
        <h1 className="font-syne text-3xl font-bold tracking-tight text-primary">
          Anti-Cifras
        </h1>
        <p className="mt-2 text-sm text-on-surface-variant">
          Entre para salvar suas vidas, ofensiva e XP no ranking.
        </p>
      </div>

      {authError && (
        <p className="mb-4 rounded-xl border border-error/40 bg-error/10 px-3 py-2 text-center text-xs text-error">
          Não foi possível concluir o login com o Google. Tente novamente.
        </p>
      )}

      <div className="space-y-3">
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-on-primary transition hover:bg-primary-container disabled:opacity-60 cursor-pointer"
        >
          {isLoading ? "Redirecionando..." : "Entre com Google"}
        </button>

        <button
          type="button"
          disabled
          className="w-full rounded-xl border border-outline-variant bg-surface-container-low px-4 py-3 text-sm font-medium text-on-surface-variant/60 cursor-not-allowed"
        >
          Entre com Facebook (em breve)
        </button>
      </div>

      {isDev && (
        <div className="mt-6 border-t border-outline-variant pt-5 space-y-2">
          <p className="text-center text-[11px] uppercase tracking-wider text-on-surface-variant/80">
            Contas de teste (Dev)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDevLogin("aluno.free@teste.local")}
              disabled={isLoading}
              className="rounded-xl border border-outline-variant bg-surface-container-low px-3 py-2 text-xs font-medium text-on-surface transition hover:border-primary hover:text-primary disabled:opacity-60 cursor-pointer"
            >
              Aluno Free
            </button>
            <button
              type="button"
              onClick={() => handleDevLogin("aluno.pro@teste.local")}
              disabled={isLoading}
              className="rounded-xl border border-outline-variant bg-surface-container-low px-3 py-2 text-xs font-medium text-on-surface transition hover:border-primary hover:text-primary disabled:opacity-60 cursor-pointer"
            >
              Aluno Pro
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 text-center">
        <Link
          href="/"
          className="text-xs text-on-surface-variant underline-offset-4 transition hover:text-primary hover:underline"
        >
          Voltar para o início
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-surface-container-lowest text-on-surface p-4">
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
