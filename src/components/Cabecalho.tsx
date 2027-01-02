'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import ModalAssinatura from '@/components/ModalAssinatura';
import { useVidas } from '@/hooks/useVidas';

export interface UsuarioCabecalho {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  plan?: 'free' | 'pro' | null;
  isTester?: boolean;
}

export interface ProgressoCabecalho {
  xp: number;
  streak: number;
  hearts: number;
  heartsMax: number;
}

interface PropsCabecalho {
  mundoAtual: 'mundo1' | 'mundo2' | 'mundo3' | 'mundo4' | 'mundo5';
  vistaAtual?: 'treino' | 'afinador' | 'rankings' | 'configuracoes';
  usuario?: UsuarioCabecalho | null;
  progresso?: ProgressoCabecalho | null;
}

const PROGRESSO_ZERADO: ProgressoCabecalho = {
  xp: 0,
  streak: 0,
  hearts: 3,
  heartsMax: 3,
};

function formatarContadorBloqueio(segundos: number): string {
  const total = Math.max(0, Math.floor(segundos));
  const min = Math.floor(total / 60);
  const seg = total % 60;
  return `${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}`;
}

export function Cabecalho({
  mundoAtual,
  vistaAtual = 'treino',
  usuario = null,
  progresso = null,
}: PropsCabecalho) {
  const [modalAberto, setModalAberto] = useState(false);
  const [menuAberto, setMenuAberto] = useState(false);
  const [sessaoUsuario, setSessaoUsuario] = useState<UsuarioCabecalho | null>(usuario);
  const [carregandoSessao, setCarregandoSessao] = useState(!usuario);
  const [progressoUsuario, setProgressoUsuario] = useState<ProgressoCabecalho>(
    progresso ?? PROGRESSO_ZERADO
  );
  const [erroAvatar, setErroAvatar] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const vidas = useVidas();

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

  useEffect(() => {
    setErroAvatar(false);
  }, [usuarioAtivo?.image]);

  useEffect(() => {
    let ativo = true;

    if (!usuarioAtivo) {
      setProgressoUsuario(progresso ?? PROGRESSO_ZERADO);
      return;
    }

    fetch('/api/progress', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!ativo || !data) return;
        setProgressoUsuario({
          xp: Number(data.xp ?? 0),
          streak: Number(data.streak ?? 0),
          hearts: Number(data.hearts ?? 3),
          heartsMax: Number(data.heartsMax ?? 3),
        });
      })
      .catch(() => {
        if (!ativo) return;
        setProgressoUsuario(progresso ?? PROGRESSO_ZERADO);
      });

    return () => {
      ativo = false;
    };
  }, [usuarioAtivo?.email, progresso]);

  useEffect(() => {
    const aoAtualizarProgresso = () => {
      if (!usuarioAtivo) return;

      void vidas.recarregar();

      fetch('/api/progress', { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!data) return;
          setProgressoUsuario({
            xp: Number(data.xp ?? 0),
            streak: Number(data.streak ?? 0),
            hearts: Number(data.hearts ?? 3),
            heartsMax: Number(data.heartsMax ?? 3),
          });
        })
        .catch(() => {});
    };

    window.addEventListener('anticifras:progress-updated', aoAtualizarProgresso);
    return () => {
      window.removeEventListener('anticifras:progress-updated', aoAtualizarProgresso);
    };
  }, [usuarioAtivo?.email, vidas]);

  const nomeMundo = {
    mundo1: 'Mundo 1: Propriedades do Som',
    mundo2: 'Mundo 2: Elementos da Música',
    mundo3: 'Mundo 3: Ritmo',
    mundo4: 'Mundo 4: Melodia',
    mundo5: 'Mundo 5: Harmonia',
  }[mundoAtual];

  const temAcessoIlimitado =
    Boolean(usuarioAtivo?.isTester) ||
    usuarioAtivo?.plan === 'pro' ||
    vidas.ilimitado;

  const planoTexto = usuarioAtivo?.isTester
    ? 'Tester'
    : temAcessoIlimitado
      ? 'Pro'
      : 'Gratuito';

  const inicial = (usuarioAtivo?.name || usuarioAtivo?.email || 'U')[0].toUpperCase();

  const exibirContadorVidas = usuarioAtivo
    ? temAcessoIlimitado
      ? '∞'
      : `${vidas.vidasExibidas ?? 0}/3`
    : `${progressoUsuario.hearts}/${progressoUsuario.heartsMax}`;

  return (
    <>
      <header className="bg-surface-container-lowest/85 backdrop-blur-md sticky top-0 z-40 border-b border-outline-variant/30">
        <div className="flex justify-between items-center w-full px-4 md:px-8 max-w-7xl mx-auto h-16 gap-3">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded bg-primary/10 border border-primary/30 flex items-center justify-center text-primary shadow-[0_0_12px_rgba(76,215,246,0.25)]">
              <span className="material-symbols-outlined text-xl">graphic_eq</span>
            </div>
            <div className="flex flex-col">
              <span className="text-headline-md font-headline-md font-bold text-primary tracking-tight leading-none whitespace-nowrap">
                Anti-Cifras
              </span>
              <span className="text-caption-signal font-caption-signal text-on-surface-variant uppercase tracking-widest mt-0.5 whitespace-nowrap">
                Música Inteligente
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center min-w-0">
            <button className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container/60 hover:bg-surface-container border border-outline-variant/40 text-on-surface transition-colors cursor-pointer whitespace-nowrap">
              <span className="w-2 h-2 rounded-full bg-primary animate-ping shrink-0"></span>
              <span className="text-label-mono font-label-mono text-on-surface font-semibold tracking-wide truncate">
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

          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setModalAberto(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 hover:bg-primary hover:text-on-primary border border-primary/40 text-primary text-label-mono font-label-mono font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Ajude o projeto
            </button>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container border border-outline-variant/30 whitespace-nowrap shrink-0">
              <span className="text-amber-400 text-sm font-bold">🔥</span>
              <span className="text-label-mono font-label-mono font-bold text-amber-300">
                {progressoUsuario.streak} {progressoUsuario.streak === 1 ? 'dia' : 'dias'}
              </span>
            </div>
            <div
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container border whitespace-nowrap shrink-0 ${
                vidas.bloqueado && !temAcessoIlimitado
                  ? 'border-rose-500/60 bg-rose-500/10'
                  : 'border-outline-variant/30'
              }`}
              title={
                vidas.bloqueado && !temAcessoIlimitado
                  ? `Bloqueado por 1h. Restam ${formatarContadorBloqueio(vidas.segundosRestantes)}`
                  : undefined
              }
            >
              <span className="text-rose-500 text-sm font-bold">❤️</span>
              <span className="text-label-mono font-label-mono font-bold text-rose-300">
                {exibirContadorVidas}
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container border border-outline-variant/30 whitespace-nowrap shrink-0">
              <span className="text-yellow-400 text-sm font-bold">⭐</span>
              <span className="text-label-mono font-label-mono font-bold text-yellow-300">
                {progressoUsuario.xp} XP
              </span>
            </div>

            {carregandoSessao && !usuarioAtivo ? (
              <div className="h-7 w-20 rounded-full bg-surface-container border border-outline-variant/30 animate-pulse shrink-0" />
            ) : usuarioAtivo ? (
              <div ref={menuRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setMenuAberto((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full border border-outline-variant/40 bg-surface-container px-2.5 py-1 text-left transition hover:border-primary/60 cursor-pointer whitespace-nowrap"
                  aria-expanded={menuAberto}
                >
                  {usuarioAtivo.image && !erroAvatar ? (
                    <img
                      src={usuarioAtivo.image}
                      alt={usuarioAtivo.name ?? 'Usuário'}
                      className="h-6 w-6 rounded-full object-cover shrink-0"
                      onError={() => setErroAvatar(true)}
                    />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary shrink-0">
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
                className="rounded-full border border-outline-variant/40 bg-surface-container px-3 py-1 text-xs font-semibold text-on-surface transition hover:border-primary hover:text-primary whitespace-nowrap shrink-0"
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
