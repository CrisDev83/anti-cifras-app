'use client';

import React from 'react';

interface PropsModeloEtapaCompleta {
  estaAberto: boolean;
  erros: number;
  totalExercicios: number;
  aoReiniciar: () => void;
  aoConcluirEtapa?: () => void;
  noAtivo?: string;
  etapaSelecionada?: number;
}

export function ModeloEtapaCompleta({
  estaAberto,
  erros,
  totalExercicios,
  aoReiniciar,
  aoConcluirEtapa,
  noAtivo = '',
  etapaSelecionada = 1,
}: PropsModeloEtapaCompleta) {
  if (!estaAberto) return null;

  const acertosMeta = Math.max(1, totalExercicios);
  const errosLimpos = Math.max(0, erros);
  const totalTentativas = acertosMeta + errosLimpos;
  const precisao = Math.round((acertosMeta / totalTentativas) * 100);

  // Formata o nome do nó capitalizado (ex: "altura" -> "Altura")
  const nomeNoFormatado = noAtivo ? noAtivo.charAt(0).toUpperCase() + noAtivo.slice(1) : '';

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-surface-container border border-primary/50 rounded-2xl p-6 max-w-md w-full shadow-[0_0_30px_rgba(6,182,212,0.25)] text-center animate-in fade-in zoom-in duration-200">
        <div className="w-16 h-16 bg-primary/10 border border-primary text-primary rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-3xl">emoji_events</span>
        </div>

        <span className="text-xs font-label-mono text-primary font-bold uppercase tracking-widest">
          SISTEMA BIO-ACÚSTICO
        </span>
        <h3 className="text-2xl font-bold text-on-surface mt-1 mb-2">
          Etapa Concluída!
        </h3>

        {/* Descrição Dinâmica da Etapa e Nó */}
        <p className="text-sm text-on-surface-variant mb-6">
          Etapa <span className="text-primary font-bold">{etapaSelecionada}</span> de{' '}
          <span className="text-primary font-bold">{nomeNoFormatado}</span> concluída com sucesso.
        </p>

        {/* Quadro de Resumo de Desempenho */}
        <div className="grid grid-cols-3 gap-3 bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 mb-6">
          <div className="flex flex-col">
            <span className="text-[10px] text-on-surface-variant uppercase font-label-mono">Acertos</span>
            <span className="text-lg font-bold text-emerald-400">{acertosMeta}</span>
          </div>
          <div className="flex flex-col border-x border-outline-variant/30">
            <span className="text-[10px] text-on-surface-variant uppercase font-label-mono">Erros</span>
            <span className="text-lg font-bold text-rose-400">{errosLimpos}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-on-surface-variant uppercase font-label-mono">Precisão</span>
            <span className="text-lg font-bold text-yellow-400">{precisao}%</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (aoConcluirEtapa) aoConcluirEtapa();
            aoReiniciar();
          }}
          className="w-full py-3 px-4 rounded-lg bg-primary-container text-on-primary font-bold text-sm tracking-wider uppercase shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:brightness-110 transition-all cursor-pointer"
        >
          SALVAR PROGRESSO E CONTINUAR TREINAMENTO
        </button>
      </div>
    </div>
  );
}
