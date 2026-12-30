'use client';

import React, { useEffect, useState } from 'react';
import { ModeloEtapaCompleta } from '@/components/ModeloEtapaCompleta';
import { useSessaoExercicio } from '@/hooks/useSessaoExercicio';
import { PropsPainelExercicio } from '@/components/exercicio/exercicio.types';
import { useEtapaAtiva } from '@/hooks/useEtapaAtiva';
import { obterInstrucaoDinamica } from '@/utils/instrucoesUtils';
import { ModoAcesso, podeAcessarEtapa } from '@/lib/acesso';

interface PropsPainelIntervaloExtra extends PropsPainelExercicio {
  modoAcesso?: ModoAcesso;
  aoBloquearEtapa?: () => void;
}

const LIMPAR_ETAPAS_AO_RECARREGAR = true;

const CAMINHO_AUDIO_REFERENCIA_PADRAO = '/audio/intervalo/referencia.mp3';
const CAMINHO_AUDIO_SOM_A_PADRAO = '/audio/intervalo/som-a.mp3';
const CAMINHO_AUDIO_SOM_B_PADRAO = '/audio/intervalo/som-b.mp3';

export function PainelIntervalo({
  noAtivo,
  mundoAtual = 'mundo4',
  modoAcesso = 'gratuito',
  aoBloquearEtapa,
  aoConcluirEtapa,
}: PropsPainelIntervaloExtra) {
  const { etapaSelecionada, setEtapaSelecionada } = useEtapaAtiva(noAtivo, mundoAtual);

  const chaveEtapasConcluidas = `anticifras_etapas_concluidas_${mundoAtual}_${noAtivo}`;
  const [etapasConcluidas, setEtapasConcluidas] = useState<number[]>([]);
  const [ouviuReferencia, setOuviuReferencia] = useState(false);
  const [avisoReferencia, setAvisoReferencia] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (LIMPAR_ETAPAS_AO_RECARREGAR) {
        localStorage.removeItem(chaveEtapasConcluidas);
        setEtapasConcluidas([]);
        return;
      }
      const salvo = localStorage.getItem(chaveEtapasConcluidas);
      if (salvo) {
        const parsed = JSON.parse(salvo);
        if (Array.isArray(parsed)) {
          setEtapasConcluidas(parsed.filter((n) => typeof n === 'number'));
          return;
        }
      }
    } catch {
      // ignora erro de storage
    }
    setEtapasConcluidas([]);
  }, [chaveEtapasConcluidas]);

  const {
    exerciciosEtapa,
    indiceAtual,
    exercicioAtual,
    opcaoSelecionada,
    setOpcaoSelecionada,
    vidas,
    xp,
    erros,
    feedback,
    mostrarModalConclusao,
    tocarSom,
    aoVerificar,
    aoReiniciarEtapa,
  } = useSessaoExercicio(noAtivo, mundoAtual, etapaSelecionada, aoConcluirEtapa);

  // Reseta a exigência de escuta a cada exercício ou etapa
  useEffect(() => {
    setOuviuReferencia(false);
    setAvisoReferencia(null);
  }, [indiceAtual, etapaSelecionada]);

  if (!exercicioAtual) return null;

  const resolverCaminhoAudio = (som: unknown, fallback: string) => {
    if (typeof som === 'string' && som.trim()) return som;
    if (som && typeof som === 'object') {
      const obj = som as { src?: string; url?: string; caminho?: string; arquivo?: string };
      const caminho = obj.src || obj.url || obj.caminho || obj.arquivo;
      if (typeof caminho === 'string' && caminho.trim()) return caminho;
    }
    return fallback;
  };

  const audioReferencia = exercicioAtual.referenceAudio || exercicioAtual.somReferencia;
  const caminhoReferencia = resolverCaminhoAudio(audioReferencia, CAMINHO_AUDIO_REFERENCIA_PADRAO);
  const caminhoSomA = resolverCaminhoAudio(
    exercicioAtual.somA || exercicioAtual.soundA,
    CAMINHO_AUDIO_SOM_A_PADRAO
  );
  const caminhoSomB = resolverCaminhoAudio(
    exercicioAtual.somB || exercicioAtual.soundB,
    CAMINHO_AUDIO_SOM_B_PADRAO
  );
  const totalExercicios = exerciciosEtapa.length;

  const aoTocarReferencia = () => {
    tocarSom(caminhoReferencia);
    setOuviuReferencia(true);
    setAvisoReferencia(null);
  };

  const aoTocarComparacao = (caminhoAudio: string) => {
    if (!ouviuReferencia) {
      setAvisoReferencia('Ouça o som de referência antes de comparar.');
      return;
    }
    tocarSom(caminhoAudio);
  };

  const aoVerificarComReferencia = () => {
    if (!ouviuReferencia) {
      setAvisoReferencia('Ouça o som de referência antes de responder.');
      return;
    }
    aoVerificar();
  };

  const aoSelecionarEtapa = (etapa: number) => {
    if (etapa === etapaSelecionada) return;
    if (!podeAcessarEtapa(mundoAtual, noAtivo, etapa, modoAcesso)) {
      aoBloquearEtapa?.();
      return;
    }
    setEtapaSelecionada(etapa);
    aoReiniciarEtapa?.();
  };

  const obterClasseEtapa = (etapa: number) => {
    const bloqueada = !podeAcessarEtapa(mundoAtual, noAtivo, etapa, modoAcesso);
    const estaSelecionada = etapaSelecionada === etapa;
    const estaConcluida = etapasConcluidas.includes(etapa);

    if (bloqueada) {
      return 'bg-surface-container/60 text-on-surface-variant/50 border border-outline-variant/40';
    }
    if (estaSelecionada) {
      return estaConcluida
        ? 'bg-primary/20 text-amber-300 border border-amber-400/70 shadow-sm'
        : 'bg-primary/20 text-primary border border-primary/50 shadow-sm';
    }
    if (estaConcluida) {
      return 'bg-amber-500/15 text-amber-400 border border-amber-500/40 hover:bg-amber-500/25';
    }
    return 'text-on-surface-variant/60 hover:text-on-surface';
  };

  return (
    <>
      <section className="xl:col-span-5 rounded-xl bg-surface-container border border-outline-variant/40 p-6 flex flex-col justify-between shadow-2xl">
        <div>
          {/* Header Status + E1 / E2 / E3 */}
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
              <span className="text-caption-signal font-caption-signal text-primary font-bold uppercase tracking-wider">
                {noAtivo.toUpperCase()}
              </span>

              <div className="flex items-center bg-surface-container-lowest border border-outline-variant/60 rounded-full p-0.5">
                {[1, 2, 3].map((etapa) => {
                  const bloqueada = !podeAcessarEtapa(mundoAtual, noAtivo, etapa, modoAcesso);
                  return (
                    <button
                      key={etapa}
                      type="button"
                      onClick={() => aoSelecionarEtapa(etapa)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${obterClasseEtapa(etapa)}`}
                    >
                      <span>E{etapa}</span>
                      {bloqueada && (
                        <span className="material-symbols-outlined text-[12px] text-amber-300">
                          lock
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-1 text-sm">
              {Array.from({ length: 5 }).map((_, i) => (
                <span key={i}>{i < vidas ? '❤️' : '🖤'}</span>
              ))}
            </div>
          </div>

          {/* Progresso */}
          <div className="flex justify-end items-baseline mb-4">
            <span className="text-xs font-label-mono text-on-surface-variant">
              Exercício {indiceAtual + 1} de {totalExercicios}
            </span>
          </div>

          {/* 1. Passo 1: Áudio de Referência */}
          <button
            type="button"
            onClick={aoTocarReferencia}
            className={`w-full mb-4 p-3 rounded-lg text-left transition-colors cursor-pointer border ${
              ouviuReferencia
                ? 'bg-tertiary/10 border-tertiary/50'
                : 'bg-primary/10 border-primary/50 hover:border-primary'
            }`}
          >
            <div className="flex items-center justify-between text-caption-signal font-caption-signal text-primary uppercase">
              <span>{audioReferencia?.rotulo || audioReferencia?.label || '1. Som de Referência'}</span>
              <span className="text-[11px]">{ouviuReferencia ? 'OUVIDO' : 'OBRIGATÓRIO'}</span>
            </div>
            <div className="font-title-sm font-bold text-on-surface text-sm mt-1 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base text-primary">graphic_eq</span>
              Tocar Referência
            </div>
          </button>

          {/* 2. Instrução Acústica */}
          <div className="bg-surface-container-lowest p-4 rounded-lg border border-outline-variant/40 mb-5">
            <div className="text-caption-signal font-caption-signal text-on-surface-variant uppercase mb-1 font-semibold">
              INSTRUÇÃO ACÚSTICA
            </div>
            <div className="text-body-md font-body-md">
              {obterInstrucaoDinamica(
                exercicioAtual,
                etapaSelecionada,
                noAtivo,
                exercicioAtual.intervaloLabel || 'INTERVALO'
              )}
            </div>
          </div>

          {/* 3. Sons para Comparação */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <button
              type="button"
              onClick={() => aoTocarComparacao(caminhoSomA)}
              className="bg-surface-container-lowest border border-outline-variant p-3 rounded-lg text-left hover:border-primary transition-colors cursor-pointer"
            >
              <div className="text-caption-signal font-caption-signal text-on-surface-variant">
                {exercicioAtual.somA?.rotulo || exercicioAtual.soundA?.label || 'Som 01'}
              </div>
              <div className="font-title-sm font-bold text-primary text-sm mt-1 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base">volume_up</span> Tocar Som A
              </div>
            </button>

            <button
              type="button"
              onClick={() => aoTocarComparacao(caminhoSomB)}
              className="bg-surface-container-lowest border border-outline-variant p-3 rounded-lg text-left hover:border-primary transition-colors cursor-pointer"
            >
              <div className="text-caption-signal font-caption-signal text-on-surface-variant">
                {exercicioAtual.somB?.rotulo || exercicioAtual.soundB?.label || 'Som 02'}
              </div>
              <div className="font-title-sm font-bold text-primary text-sm mt-1 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base">volume_up</span> Tocar Som B
              </div>
            </button>
          </div>

          {avisoReferencia && (
            <div className="p-2.5 mb-3 rounded text-xs text-amber-300 bg-amber-500/15 border border-amber-500/40">
              {avisoReferencia}
            </div>
          )}

          {/* Opções de Resposta */}
          <div className="flex flex-col gap-2.5 mb-6">
            {[
              { id: 'A', label: 'Som A corresponde ao intervalo' },
              { id: 'B', label: 'Som B corresponde ao intervalo' },
              { id: 'EQUAL', label: 'Ambos são iguais' },
            ].map((opcao) => (
              <button
                type="button"
                key={opcao.id}
                onClick={() => setOpcaoSelecionada(opcao.id)}
                className={`p-3 rounded-lg border cursor-pointer flex justify-between items-center text-sm transition-all text-left ${
                  opcaoSelecionada === opcao.id
                    ? 'border-primary-container bg-primary-container/10 text-on-surface'
                    : 'border-outline-variant/40 bg-surface-container-lowest text-on-surface-variant hover:border-outline-variant'
                }`}
              >
                <span>{opcao.label}</span>
                <span className="text-[10px] font-label-mono opacity-60">
                  [{opcao.id === 'A' ? '1' : opcao.id === 'B' ? '2' : '3'}]
                </span>
              </button>
            ))}
          </div>

          {feedback && (
            <div
              className={`p-3 mb-4 rounded text-center font-bold text-sm ${
                feedback.includes('Correto')
                  ? 'bg-tertiary/20 text-tertiary border border-tertiary/40'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              }`}
            >
              {feedback}
            </div>
          )}
        </div>

        {/* Rodapé */}
        <div>
          <button
            type="button"
            onClick={aoVerificarComReferencia}
            className="w-full py-3 px-4 rounded bg-primary-container text-on-primary font-title-sm font-bold text-sm tracking-wider uppercase shadow-[0_0_16px_rgba(6,182,212,0.3)] hover:brightness-110 transition-all cursor-pointer"
          >
            VERIFICAR RESPOSTA
          </button>

          <div className="grid grid-cols-3 text-xs font-label-mono text-on-surface-variant mt-3 pt-2 border-t border-outline-variant/20 text-center">
            <div>
              XP: <strong className="text-yellow-400">{xp}</strong>
            </div>
            <div>
              Erros: <strong className="text-rose-400">{erros}</strong>
            </div>
            <div>
              Progresso:{' '}
              <strong className="text-primary">
                {indiceAtual + 1}/{totalExercicios}
              </strong>
            </div>
          </div>
        </div>
      </section>

      <ModeloEtapaCompleta
        estaAberto={mostrarModalConclusao}
        erros={erros}
        totalExercicios={totalExercicios}
        aoReiniciar={aoReiniciarEtapa}
        noAtivo={noAtivo}
        etapaSelecionada={etapaSelecionada}
        aoConcluirEtapa={() => {
          setEtapasConcluidas((prev) => {
            if (prev.includes(etapaSelecionada)) return prev;
            const atualizado = [...prev, etapaSelecionada];
            if (!LIMPAR_ETAPAS_AO_RECARREGAR) {
              try {
                localStorage.setItem(chaveEtapasConcluidas, JSON.stringify(atualizado));
              } catch {
                // ignora erro de storage
              }
            }
            return atualizado;
          });

          if (aoConcluirEtapa) {
            aoConcluirEtapa(noAtivo, etapaSelecionada);
          }

          const proximaEtapa = Math.min(etapaSelecionada + 1, 3);
          if (proximaEtapa !== etapaSelecionada) {
            if (!podeAcessarEtapa(mundoAtual, noAtivo, proximaEtapa, modoAcesso)) {
              aoBloquearEtapa?.();
              return;
            }
            setEtapaSelecionada(proximaEtapa);
            aoReiniciarEtapa?.();
          }
        }}
      />
    </>
  );
}
