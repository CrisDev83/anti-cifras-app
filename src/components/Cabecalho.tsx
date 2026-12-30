'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import ModalAssinatura from '@/components/ModalAssinatura';

export interface UsuarioCabecalho {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  plan?: 'free' | 'pro' | null;
}

interface PropsCabecalho {
  mundoAtual: 'mundo1' | 'mundo2' | 'mundo3' | 'mundo4' | 'mundo5';
  vistaAtual?: 'treino' | 'afinador' | 'rankings' | 'configuracoes';
  usuario?: UsuarioCabecalho | null;
}

export function Cabecalho({
  mundoAtual,
  vistaAtual = 'treino',
  usuario = null,
}: PropsCabecalho) {
  const [modalAberto, setModalAberto] = useState(false);
  const [menuAberto, setMenuAberto] = useState(false);
  const [sessaoUsuario, setSessaoUsuario] = useState<UsuarioCabecalho | null>(usuario);
  const [carregandoSessao, setCarregandoSessao] = useState(!usuario);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ativo = true;

    fetch('/api/auth/session', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!ativo) return;
        setSessaoUsuario(data?.user ?? null);
      })
      .catch(() => {
        if (!ativo) return;
        setSessaoUsuario(null);
      })
      .finally(() => {
        if (ativo) setCarregandoSessao(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    const aoClicarFora = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuAberto(false);
      }
    };
    document.addEventListener('mousedown', aoClicarFora);
    return () => document.removeEventListener('mousedown', aoClicarFora);
  }, []);

  const usuarioAtivo = sessaoUsuario ?? usuario;

  const nomeMundo = {
    mundo1: 'Mundo 1: Propriedades do Som',
    mundo2: 'Mundo 2: Elementos da Música',
    mundo3: 'Mundo 3: Ritmo',
    mundo4: 'Mundo 4: Melodia',
    mundo5: 'Mundo 5: Harmonia',
  }[mundoAtual];

  const planoTexto = usuarioAtivo?.plan === 'pro' ? 'Pro' : 'Gratuito';
  const inicial = (usuarioAtivo?.name || usuarioAtivo?.email || 'U')[0].toUpperCase();

  return (
    <>
      <header className="bg-surface-container-lowest/85 backdrop-blur-md sticky top-0 z-40 border-b border-outline-variant/30">
        <div className="flex justify-between items-center w-full px-4 md:px-8 max-w-7xl mx-auto h-16">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-primary/10 border border-primary/30 flex items-center justify-center text-primary shadow-[0_0_12px_rgba(76,215,246,0.25)]">
              <span className="material-symbols-outlined text-xl">graphic_eq</span>
            </div>
            <div className="flex flex-col">
              <span className="text-headline-md font-headline-md font-bold text-primary tracking-tight leading-none">
                Anti-Cifras
              </span>
              <span className="text-caption-signal font-caption-signal text-on-surface-variant uppercase tracking-widest mt-0.5">
                Música Inteligente
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center">
            <button className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container/60 hover:bg-surface-container border border-outline-variant/40 text-on-surface transition-colors cursor-pointer">
              <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
              <span className="text-label-mono font-label-mono text-on-surface font-semibold tracking-wide">
                {vistaAtual === 'configuracoes'
                  ? '⚙️ Configurações'
                  : vistaAtual === 'rankings'
                    ? '🏆 Rankings'
                    : vistaAtual === 'afinador'
                      ? '🎸 Afinador de Referência'
                      : nomeMundo}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <button
              type="button"
              onClick={() => setModalAberto(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 hover:bg-primary hover:text-on-primary border border-primary/40 text-primary text-label-mono font-label-mono font-semibold transition-colors cursor-pointer"
            >
              Ajude o projeto
            </button>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container border border-outline-variant/30">
              <span className="text-amber-400 text-sm font-bold">🔥</span>
              <span className="text-label-mono font-label-mono font-bold text-amber-300">5 dias</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container border border-outline-variant/30">
              <span className="text-rose-500 text-sm font-bold">❤️</span>
              <span className="text-label-mono font-label-mono font-bold text-rose-300">5/5</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container border border-outline-variant/30">
              <span className="text-yellow-400 text-sm font-bold">⭐</span>
              <span className="text-label-mono font-label-mono font-bold text-yellow-300">250 XP</span>
            </div>

            {carregandoSessao && !usuarioAtivo ? (
              <div className="h-7 w-20 rounded-full bg-surface-container border border-outline-variant/30 animate-pulse" />
            ) : usuarioAtivo ? (
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMenuAberto((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full border border-outline-variant/40 bg-surface-container px-2.5 py-1 text-left transition hover:border-primary/60 cursor-pointer"
                  aria-expanded={menuAberto}
                >
                  {usuarioAtivo.image ? (
                    <img
                      src={usuarioAtivo.image}
                      alt={usuarioAtivo.name ?? 'Usuário'}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
                      {inicial}
                    </span>
                  )}
                  <span className="hidden lg:inline text-xs font-medium text-on-surface max-w-[110px] truncate">
                    {usuarioAtivo.name ?? usuarioAtivo.email}
                  </span>
                  <span className="rounded-full bg-surface-container-highest px-2 py-0.5 text-[10px] font-semibold text-primary">
                    {planoTexto}
                  </span>
                </button>

                {menuAberto && (
                  <div className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-outline-variant/50 bg-surface-container p-3 shadow-2xl">
                    <div className="border-b border-outline-variant/40 pb-2.5">
                      <p className="text-xs font-semibold text-on-surface truncate">
                        {usuarioAtivo.name ?? 'Aluno'}
                      </p>
                      <p className="text-[11px] text-on-surface-variant truncate">
                        {usuarioAtivo.email ?? 'Sem e-mail'}
                      </p>
                      <span className="mt-2 inline-flex rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                        Perfil: {planoTexto}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => signOut({ callbackUrl: '/login' })}
                      className="mt-2 w-full rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-400 transition hover:bg-rose-500/10 cursor-pointer"
                    >
                      Sair da conta
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded-full border border-outline-variant/40 bg-surface-container px-3 py-1 text-xs font-semibold text-on-surface transition hover:border-primary hover:text-primary"
              >
                Entrar
              </Link>
            )}
          </div>
        </div>
      </header>

      <ModalAssinatura
        isOpen={modalAberto}
        onClose={() => setModalAberto(false)}
        motivo="cabecalho"
      />
    </>
  );
}
