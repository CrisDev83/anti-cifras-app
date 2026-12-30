"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

export function HeaderUserMenu() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  if (status === "loading") {
    return (
      <div className="h-9 w-24 animate-pulse rounded-xl bg-surface-container-high" />
    );
  }

  if (!session?.user) {
    return (
      <Link
        href="/login"
        className="rounded-xl border border-outline-variant bg-surface-container px-3.5 py-2 text-xs font-semibold text-on-surface transition hover:border-primary hover:text-primary"
      >
        Entrar
      </Link>
    );
  }

  const planLabel = session.user.plan === "pro" ? "Pro" : "Gratuito";
  const initial = (session.user.name || session.user.email || "U")[0].toUpperCase();

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-xl border border-outline-variant bg-surface-container px-2.5 py-1.5 text-left transition hover:border-primary cursor-pointer"
        aria-expanded={open}
      >
        {session.user.image ? (
          <img
            src={session.user.image}
            alt={session.user.name ?? "Usuário"}
            className="h-6 w-6 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
            {initial}
          </span>
        )}
        <span className="hidden sm:inline text-xs font-medium text-on-surface max-w-[120px] truncate">
          {session.user.name ?? session.user.email}
        </span>
        <span className="rounded-md bg-surface-container-high px-1.5 py-0.5 text-[10px] font-semibold text-on-surface-variant">
          {planLabel}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-outline-variant bg-surface-container p-3 shadow-2xl">
          <div className="border-b border-outline-variant/60 pb-2.5">
            <p className="text-xs font-semibold text-on-surface truncate">
              {session.user.name ?? "Aluno"}
            </p>
            <p className="text-[11px] text-on-surface-variant truncate">
              {session.user.email}
            </p>
            <div className="mt-2 inline-flex items-center rounded-md border border-outline-variant bg-surface-container-low px-2 py-0.5 text-[10px] font-semibold text-primary">
              Perfil: {planLabel}
            </div>
          </div>

          <div className="mt-2 flex flex-col gap-1">
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="w-full rounded-xl px-3 py-2 text-left text-xs font-semibold text-error transition hover:bg-error/10 cursor-pointer"
            >
              Sair da conta
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
