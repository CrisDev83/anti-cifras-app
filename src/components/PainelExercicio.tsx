'use client';

import React, { useMemo, useState, useEffect, useRef } from 'react';
import { ModeloEtapaCompleta } from '@/components/ModeloEtapaCompleta';
import { useSessaoExercicio } from '@/hooks/useSessaoExercicio';
import { useVidas } from '@/hooks/useVidas';
import { obterRotuloOpcao } from '@/utils/ajudaMundo1';
import { getWorld2OptionLabel } from '@/utils/ajudaMundo2';
import { getWorld3OptionLabel } from '@/utils/ajudaMundo3';
import { PropsPainelExercicio } from '@/components/exercicio/exercicio.types';
import { useEtapaAtiva } from '@/hooks/useEtapaAtiva';
import { calcularRotuloAlvo } from '../utils/rotulosUtils';
import { obterInstrucaoDinamica } from '@/utils/instrucoesUtils';

// Em modo de teste, limpa o amarelo das etapas ao recarregar a página
const LIMPAR_ETAPAS_AO_RECARREGAR = false;

function formatarContadorBloqueio(segundos: number): string {
  const total = Math.max(0, Math.floor(segundos));
  const min = Math.floor(total / 60);
  const seg = total % 60;
  return `${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}`;
}

export function PainelExercicio({ noAtivo, mundoAtual = 'mundo1', aoConcluirEtapa }: PropsPainelExercicio) {
  // 1. Estado e lógica da etapa geridos pelo hook modular
  const { etapaSelecionada, setEtapaSelecionada } = useEtapaAtiva(noAtivo, mundoAtual);

  const eMundoDois = mundoAtual === 'mundo2';
  const eMundoTres = mundoAtual === 'mundo3';

  // Etapas concluídas neste nó (visual amarelo, sem bloquear refazer)
  const chaveEtapasConcluidas = `anticifras_etapas_concluidas_${mundoAtual}_${noAtivo}`;
  const [etapasConcluidas, setEtapasConcluidas] = useState<number[]>([]);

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

  // Passamos a etapaSelecionada para o hook saber qual etapa carregar
  const {
    exerciciosEtapa,
    indiceAtual,
    exercicioAtual,
    opcaoSelecionada,
    setOpcaoSelecionada,
    vidas,
    xp,
    acertos,
    erros,
    metaEtapa,
    feedback,
    mostrarModalConclusao,
    tocarSom,
    aoVerificar,
    aoReiniciarEtapa
  } = useSessaoExercicio(noAtivo, mundoAtual, etapaSelecionada, aoConcluirEtapa);

  const estadoVidas = useVidas();
  const errosAnterioresRef = useRef(erros);
  const processandoErroRef = useRef(false);
  const registrarErroRef = useRef(estadoVidas.registrarErro);
  registrarErroRef.current = estadoVidas.registrarErro;

  useEffect(() => {
    if (erros <= errosAnterioresRef.current) {
      errosAnterioresRef.current = erros;
      return;
    }

    const delta = erros - errosAnterioresRef.current;
    errosAnterioresRef.current = erros;

    if (processandoErroRef.current) return;
    processandoErroRef.current = true;

    void (async () => {
      try {
        for (let i = 0; i < delta; i += 1) {
          await registrarErroRef.current();
        }
        window.dispatchEvent(new Event('anticifras:progress-updated'));
      } finally {
        processandoErroRef.current = false;
      }
    })();
  }, [erros]);

  // Lógica separada de Rótulos por Mundo (calculada antes de qualquer retorno condicional)
  const rotuloAlvo = useMemo(() => {
    return calcularRotuloAlvo(
      exercicioAtual,
      noAtivo,
      etapaSelecionada,
      eMundoDois
    );
  }, [exercicioAtual, noAtivo, etapaSelecionada, eMundoDois]);

  // Verificação de segurança após todos os Hooks estarem declarados
  if (!exercicioAtual) return null;

  const bloqueadoPorVidas = !estadoVidas.ilimitado && estadoVidas.bloqueado;
  const vidasExibidas = estadoVidas.ilimitado
    ? 3
    : estadoVidas.carregando
      ? vidas
      : (estadoVidas.vidasExibidas ?? 0);

  const aoVerificarComBloqueio = () => {
    if (bloqueadoPorVidas || estadoVidas.enviandoErro) return;
    aoVerificar();
  };

  // Função para mudar a etapa e reiniciar o progresso da sessão
  const aoSelecionarEtapa = (etapa: number) => {
    if (bloqueadoPorVidas || etapa === etapaSelecionada) return;
    setEtapaSelecionada(etapa);
    aoReiniciarEtapa?.();
  };

  const obterClasseEtapa = (etapa: number) => {
    const estaSelecionada = etapaSelecionada === etapa;
    const estaConcluida = etapasConcluidas.includes(etapa);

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

  const renderizarInstrucao = () => {
    return obterInstrucaoDinamica(exercicioAtual, etapaSelecionada, noAtivo, rotuloAlvo, eMundoDois);
  };

  // Função auxiliar para definir os rótulos das opções de resposta na Etapa 3
  const obterRotuloOpcaoPersonalizado = (letra: string) => {
    const noLower = noAtivo.toLowerCase();
    if (noLower.includes('altura') && etapaSelecionada === 3) {
      const direcaoTexto = (exercicioAtual.alvo === 'AGUDA' || exercicioAtual.alvo === 'ASCENDENTE')
        ? 'Grave -> Agudo'
        : 'Agudo -> Grave';
      return `Som ${letra} faz o movimento ${direcaoTexto}`;
    }
    // Para a Etapa 3 de Timbre, Intensidade e Densidade, as opções indicam a combinação/padrão
    if ((noLower.includes('timbre') || noLower.includes('intensidade') || noLower.includes('densidade')) && etapaSelecionada === 3) {
      return `Som ${letra} é ${rotuloAlvo}`;
    }
    if (noLower.includes('dura') && etapaSelecionada === 3) {
      return `Som ${letra} é a sequência correta`;
    }
    if (eMundoTres) {
      return getWorld3OptionLabel(letra, exercicioAtual, etapaSelecionada);
    }
    if (eMundoDois) {
      return getWorld2OptionLabel(letra, exercicioAtual);
    }
    return obterRotuloOpcao(letra, exercicioAtual, noAtivo);
  };

  const noLower = noAtivo.toLowerCase();
  const audioReferencia = exercicioAtual.referenceAudio || exercicioAtual.somReferencia;
  const eExtracaoPulsoComReferencia = eMundoTres && noLower.includes('pulsacao') && etapaSelecionada === 2;
  const mostraSeletorEtapas = eMundoDois || eMundoTres || noLower.includes('altura') || noLower.includes('densidade') || noLower.includes('dura') || noLower.includes('intensidade') || noLower.includes('timbre') || noLower.includes('harmonia') || noLower.includes('ritmo') || noLower.includes('melodia');
  const totalExercicios = exerciciosEtapa.length;

  return (
    <>
      <section className="xl:col-span-5 rounded-xl bg-surface-container border border-outline-variant/40 p-6 flex flex-col justify-between shadow-2xl">
        <div>
          {/* Header Status + Mini-Seletor de Etapas (E1 / E2 / E3) */}
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
              <span className="text-caption-signal font-caption-signal text-primary font-bold uppercase tracking-wider">
                {noAtivo.toUpperCase()}
              </span>

              {/* Seletor Compacto E1 / E2 / E3 */}
              {mostraSeletorEtapas && (
                <div className="flex items-center bg-surface-container-lowest border border-outline-variant/60 rounded-full p-0.5">
                  <button
                    type="button"
                    disabled={bloqueadoPorVidas}
                    onClick={() => aoSelecionarEtapa(1)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-all ${
                      bloqueadoPorVidas ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                    } ${obterClasseEtapa(1)}`}
                  >
                    E1
                  </button>
                  <button
                    type="button"
                    disabled={bloqueadoPorVidas}
                    onClick={() => aoSelecionarEtapa(2)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-all ${
                      bloqueadoPorVidas ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                    } ${obterClasseEtapa(2)}`}
                  >
                    E2
                  </button>
                  {/* Botão E3 ativado para nós com 3 etapas */}
                  {(noLower.includes('altura') || noLower.includes('dura') || noLower.includes('timbre') || noLower.includes('intensidade') || noLower.includes('densidade') || noLower.includes('harmonia') || noLower.includes('ritmo') || noLower.includes('melodia') || noLower === 'swingstraight') && (
                    <button
                      type="button"
                      disabled={bloqueadoPorVidas}
                      onClick={() => aoSelecionarEtapa(3)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-all ${
                        bloqueadoPorVidas ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                      } ${obterClasseEtapa(3)}`}
                    >
                      E3
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Vidas / Corações */}
            <div className="flex items-center gap-1 text-sm">
              {estadoVidas.ilimitado ? (
                <span className="text-xs font-label-mono font-bold text-rose-300">❤️ ∞</span>
              ) : (
                Array.from({ length: 3 }).map((_, i) => (
                  <span key={i}>{i < vidasExibidas ? '❤️' : '🖤'}</span>
                ))
              )}
            </div>
          </div>

          {/* Aviso de Bloqueio de 1h */}
          {bloqueadoPorVidas && (
            <div className="mb-4 rounded-lg border border-rose-500/50 bg-rose-500/15 p-3 text-center">
              <div className="text-xs font-bold uppercase tracking-wider text-rose-300">
                Vidas esgotadas — bloqueio de 1 hora
              </div>
              <div className="mt-1 font-label-mono text-sm font-bold text-rose-200">
                Tempo restante: {formatarContadorBloqueio(estadoVidas.segundosRestantes)}
              </div>
            </div>
          )}

          {/* Conteúdo do exercício bloqueado durante a janela de 1 hora */}
          <div
            aria-disabled={bloqueadoPorVidas}
            className={bloqueadoPorVidas ? 'pointer-events-none select-none opacity-40' : ''}
          >
            {/* Progresso */}
            <div className="flex justify-end items-baseline mb-4">
              <span className="text-xs font-label-mono text-on-surface-variant">
                Exercício {indiceAtual + 1} de {totalExercicios}
              </span>
            </div>

            {/* Instrução Acústica Dinâmica */}
            <div className="bg-surface-container-lowest p-4 rounded-lg border border-outline-variant/40 mb-5">
              <div className="text-caption-signal font-caption-signal text-on-surface-variant uppercase mb-1 font-semibold">
                INSTRUÇÃO ACÚSTICA
              </div>
              <div className="text-body-md font-body-md">
                {renderizarInstrucao()}
              </div>
            </div>

            {/* Referência / Ancoragem Opcional (Pulsação) */}
            {audioReferencia && (
              <button
                type="button"
                disabled={bloqueadoPorVidas}
                onClick={() => tocarSom(audioReferencia)}
                className="w-full mb-3 bg-primary/10 border border-primary/40 p-3 rounded-lg text-left hover:border-primary transition-colors cursor-pointer"
              >
                <div className="text-caption-signal font-caption-signal text-primary uppercase">
                  {audioReferencia?.rotulo || audioReferencia?.label || 'Referência Musical + Pulso'}
                </div>
                <div className="font-title-sm font-bold text-on-surface text-sm mt-1 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base text-primary">graphic_eq</span> Tocar Referência
                </div>
              </button>
            )}

            {/* Player de Sons */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <button
                type="button"
                disabled={bloqueadoPorVidas}
                onClick={() => tocarSom(exercicioAtual.somA || exercicioAtual.soundA)}
                className="bg-surface-container-lowest border border-outline-variant p-3 rounded-lg text-left hover:border-primary transition-colors cursor-pointer"
              >
                <div className="text-caption-signal font-caption-signal text-on-surface-variant">
                  {exercicioAtual.somA?.rotulo || exercicioAtual.soundA?.label || "Som 01"}
                </div>
                <div className="font-title-sm font-bold text-primary text-sm mt-1 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base">volume_up</span> Tocar Som A
                </div>
              </button>

              <button
                type="button"
                disabled={bloqueadoPorVidas}
                onClick={() => tocarSom(exercicioAtual.somB || exercicioAtual.soundB)}
                className="bg-surface-container-lowest border border-outline-variant p-3 rounded-lg text-left hover:border-primary transition-colors cursor-pointer"
              >
                <div className="text-caption-signal font-caption-signal text-on-surface-variant">
                  {exercicioAtual.somB?.rotulo || exercicioAtual.soundB?.label || "Som 02"}
                </div>
                <div className="font-title-sm font-bold text-primary text-sm mt-1 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base">volume_up</span> Tocar Som B
                </div>
              </button>
            </div>

            {/* Opções de Resposta */}
            <div className="flex flex-col gap-2.5 mb-6">
              {[
                { id: 'A', label: obterRotuloOpcaoPersonalizado('A') },
                { id: 'B', label: obterRotuloOpcaoPersonalizado('B') },
                ...(!eExtracaoPulsoComReferencia ? [{ id: 'EQUAL', label: 'Ambos são iguais' }] : [])
              ].map((opcao) => (
                <button
                  type="button"
                  key={opcao.id}
                  disabled={bloqueadoPorVidas}
                  onClick={() => setOpcaoSelecionada(opcao.id)}
                  className={`p-3 rounded-lg border flex justify-between items-center text-sm transition-all text-left ${
                    bloqueadoPorVidas
                      ? 'opacity-50 cursor-not-allowed border-outline-variant/30 bg-surface-container-lowest text-on-surface-variant'
                      : opcaoSelecionada === opcao.id
                        ? 'border-primary-container bg-primary-container/10 text-on-surface cursor-pointer'
                        : 'border-outline-variant/40 bg-surface-container-lowest text-on-surface-variant hover:border-outline-variant cursor-pointer'
                  }`}
                >
                  <span>{opcao.label}</span>
                  <span className="text-[10px] font-label-mono opacity-60">[{opcao.id === 'A' ? '1' : opcao.id === 'B' ? '2' : '3'}]</span>
                </button>
              ))}
            </div>

            {/* Feedback */}
            {feedback && (
              <div className={`p-3 mb-4 rounded text-center font-bold text-sm ${feedback.includes('Correto') ? 'bg-tertiary/20 text-tertiary border border-tertiary/40' : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'}`}>
                {feedback}
              </div>
            )}
          </div>
        </div>

        {/* Rodapé / Botão de Verificação */}
        <div>
          <button
            type="button"
            disabled={bloqueadoPorVidas || estadoVidas.enviandoErro}
            onClick={aoVerificarComBloqueio}
            className={`w-full py-3 px-4 rounded font-title-sm font-bold text-sm tracking-wider uppercase transition-all ${
              bloqueadoPorVidas || estadoVidas.enviandoErro
                ? 'bg-surface-container-highest text-on-surface-variant border border-outline-variant/40 cursor-not-allowed'
                : 'bg-primary-container text-on-primary shadow-[0_0_16px_rgba(6,182,212,0.3)] hover:brightness-110 cursor-pointer'
            }`}
          >
            {bloqueadoPorVidas
              ? `BLOQUEADO (${formatarContadorBloqueio(estadoVidas.segundosRestantes)})`
              : 'VERIFICAR RESPOSTA'}
          </button>

          <div
            aria-disabled={bloqueadoPorVidas}
            className={`grid grid-cols-3 text-xs font-label-mono text-on-surface-variant mt-3 pt-2 border-t border-outline-variant/20 text-center ${
              bloqueadoPorVidas ? 'opacity-40 select-none' : ''
            }`}
          >
            <div>XP: <strong className="text-yellow-400">{xp}</strong></div>
            <div>Erros: <strong className="text-rose-400">{erros}</strong></div>
            <div>Progresso: <strong className="text-primary">{acertos}/{metaEtapa}</strong></div>
          </div>
        </div>
      </section>

      <ModeloEtapaCompleta
        estaAberto={mostrarModalConclusao}
        erros={erros}
        totalExercicios={metaEtapa}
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

          window.dispatchEvent(new Event('anticifras:progress-updated'));

          if (aoConcluirEtapa) {
            aoConcluirEtapa(noAtivo, etapaSelecionada);
          }

          const proximaEtapa = Math.min(etapaSelecionada + 1, 3);
          if (proximaEtapa !== etapaSelecionada) {
            setEtapaSelecionada(proximaEtapa);
            aoReiniciarEtapa?.();
          }
        }}
      />
    </>
  );
}
