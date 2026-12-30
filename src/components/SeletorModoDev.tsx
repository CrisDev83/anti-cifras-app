'use client';

import React from 'react';
import { ModoAcesso, modoTesteHabilitado } from '@/lib/acesso';

interface PropsSeletorModoDev {
  modo: ModoAcesso;
  aoMudarModo: (novoModo: ModoAcesso) => void;
}

const OPCOES: { valor: ModoAcesso; rotulo: string }[] = [
  { valor: 'gratuito', rotulo: 'Gratuito' },
  { valor: 'pro', rotulo: 'Pro' },
  { valor: 'admin', rotulo: 'Admin' },
];

export function SeletorModoDev({ modo, aoMudarModo }: PropsSeletorModoDev) {
  if (!modoTesteHabilitado()) return null;

  return (
    <div className="fixed bottom-20 right-4 z-50 flex items-center gap-1.5 rounded-full border border-outline-variant/50 bg-surface-container/95 px-2.5 py-1.5 shadow-lg backdrop-blur-md">
      <span className="px-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
        DEV
      </span>
      {OPCOES.map((opcao) => {
        const ativo = modo === opcao.valor;
        return (
          <button
            key={opcao.valor}
            type="button"
            onClick={() => aoMudarModo(opcao.valor)}
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
              ativo
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {opcao.rotulo}
          </button>
        );
      })}
    </div>
  );
}
