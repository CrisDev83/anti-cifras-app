import { useState, useEffect, useRef } from 'react';
import { playSound, stopCurrentAudio } from '@/utils/audioPlayer';
import { buscarExerciciosParaNo } from '@/utils/ajudaMundo1';
import { fetchWorld2Exercises } from '@/utils/ajudaMundo2';
import { fetchWorld3Exercises } from '@/utils/ajudaMundo3';
import { fetchWorld4Exercises } from '@/utils/ajudaMundo4';

// Meta atual de teste (trocar para 20 quando a etapa final tiver 20 exercícios)
const META_ACERTOS_ETAPA = 5;

export function useSessaoExercicio(
  noAtivo: string,
  mundoAtual: string,
  etapaSelecionada: number = 1,
  aoConcluirEtapa?: (noId: string, etapa: number) => void
) {
  const [exerciciosEtapa, setExerciciosEtapa] = useState<any[]>([]);
  const [indiceAtual, setIndiceAtual] = useState(0);
  const [opcaoSelecionada, setOpcaoSelecionada] = useState<string | null>(null);
  const [vidas, setVidas] = useState(3);
  const [xp, setXp] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const [erros, setErros] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [mostrarModalConclusao, setMostrarModalConclusao] = useState(false);

  const ultimoExercicioIdRef = useRef<string | number | null>(null);
  const jaConcluiuEtapaRef = useRef(false);
  const filaIndicesRef = useRef<number[]>([]);

  const embaralharIndices = (total: number, evitarPrimeiro?: number) => {
    const indices = Array.from({ length: total }, (_, idx) => idx);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    if (total > 1 && evitarPrimeiro !== undefined && indices[0] === evitarPrimeiro) {
      const trocaIdx = indices.findIndex((idx) => idx !== evitarPrimeiro);
      if (trocaIdx > 0) {
        [indices[0], indices[trocaIdx]] = [indices[trocaIdx], indices[0]];
      }
    }
    return indices;
  };

  const persistirProgresso = (xpDelta: number) => {
    fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({ xpDelta }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          window.dispatchEvent(new Event('anticifras:progress-updated'));
        }
      })
      .catch(() => {});
  };

  const carregarExercicios = () => {
    if (mundoAtual === 'world2' || mundoAtual === 'mundo2') {
      return fetchWorld2Exercises(noAtivo);
    }
    if (mundoAtual === 'world3' || mundoAtual === 'mundo3') {
      return fetchWorld3Exercises(noAtivo, etapaSelecionada);
    }
    if (mundoAtual === 'world4' || mundoAtual === 'mundo4') {
      return fetchWorld4Exercises(noAtivo, etapaSelecionada);
    }
    return buscarExerciciosParaNo(noAtivo);
  };

  const montarListaExercicios = () => {
    const todosExercicios = carregarExercicios();

    const filtrados = todosExercicios.filter((ex: any) => {
      const etapaEx = ex.stage !== undefined ? ex.stage : (ex.etapa !== undefined ? ex.etapa : 1);
      return Number(etapaEx) === Number(etapaSelecionada);
    });

    let exerciciosFinais = filtrados;
    if (exerciciosFinais.length === 0 && todosExercicios.length > 0) {
      const tamanhoFatia = Math.ceil(todosExercicios.length / 3);
      const inicio = (etapaSelecionada - 1) * tamanhoFatia;
      exerciciosFinais = todosExercicios.slice(inicio, inicio + tamanhoFatia);
      if (exerciciosFinais.length === 0) {
        exerciciosFinais = todosExercicios;
      }
    }

    return exerciciosFinais;
  };

  const obterProximoIndiceDaFila = (lista: any[], atual: number, recolocarAtual: boolean) => {
    if (lista.length <= 1) return 0;

    let fila = filaIndicesRef.current.filter((idx) => idx !== atual && idx >= 0 && idx < lista.length);

    if (recolocarAtual) {
      fila.push(atual);
    }

    if (fila.length === 0) {
      fila = embaralharIndices(lista.length, atual);
    }

    const proximo = fila.shift() ?? 0;
    filaIndicesRef.current = fila;
    return proximo;
  };

  useEffect(() => {
    stopCurrentAudio();
    const lista = montarListaExercicios();
    const filaInicial = embaralharIndices(lista.length);
    const primeiroIndice = filaInicial.shift() ?? 0;
    filaIndicesRef.current = filaInicial;

    setExerciciosEtapa(lista);
    setIndiceAtual(primeiroIndice);
    setXp(0);
    setAcertos(0);
    setErros(0);
    setOpcaoSelecionada(null);
    setFeedback(null);
    setMostrarModalConclusao(false);
    jaConcluiuEtapaRef.current = false;
    ultimoExercicioIdRef.current = lista[primeiroIndice]?.id ?? primeiroIndice;
  }, [noAtivo, mundoAtual, etapaSelecionada]);

  useEffect(() => {
    if (mostrarModalConclusao && acertos >= META_ACERTOS_ETAPA && !jaConcluiuEtapaRef.current) {
      jaConcluiuEtapaRef.current = true;
      aoConcluirEtapa?.(noAtivo, etapaSelecionada);
    }
  }, [mostrarModalConclusao, acertos, noAtivo, etapaSelecionada, aoConcluirEtapa]);

  const exercicioAtual = exerciciosEtapa[indiceAtual];
  const metaEtapa = Math.min(META_ACERTOS_ETAPA, Math.max(1, exerciciosEtapa.length || META_ACERTOS_ETAPA));

  const aoReiniciarEtapa = () => {
    stopCurrentAudio();
    const lista = montarListaExercicios();
    const filaInicial = embaralharIndices(lista.length);
    const primeiroIndice = filaInicial.shift() ?? 0;
    filaIndicesRef.current = filaInicial;

    setMostrarModalConclusao(false);
    setFeedback(null);
    setExerciciosEtapa(lista);
    setIndiceAtual(primeiroIndice);
    setXp(0);
    setAcertos(0);
    setErros(0);
    setVidas(3);
    setOpcaoSelecionada(null);
    jaConcluiuEtapaRef.current = false;
    ultimoExercicioIdRef.current = lista[primeiroIndice]?.id ?? primeiroIndice;
  };

  const aoVerificar = () => {
    if (!opcaoSelecionada || !exercicioAtual) {
      alert('Selecione uma opção antes de verificar!');
      return;
    }

    stopCurrentAudio();
    ultimoExercicioIdRef.current = exercicioAtual?.id ?? indiceAtual;

    const respostaCorretaReal =
      exercicioAtual?.correctAnswer || exercicioAtual?.respostaCerta || exercicioAtual?.respostaCorreta;

    let estaCorreto = false;
    if (exercicioAtual?.alvo === 'IGUAL' || respostaCorretaReal === 'EQUAL' || respostaCorretaReal === 'IGUAL') {
      estaCorreto = ['C', '3', 'IGUAL', 'EQUAL', 'c'].includes(opcaoSelecionada);
    } else {
      estaCorreto = opcaoSelecionada === respostaCorretaReal;
    }

    const novoTotalAcertos = estaCorreto ? acertos + 1 : acertos;
    const novoXpEtapa = estaCorreto ? xp + 10 : xp - 10;

    if (estaCorreto) {
      setFeedback('Correto! +10 XP');
      setAcertos(novoTotalAcertos);
      setXp(novoXpEtapa);
    } else {
      setFeedback('Incorreto! -10 XP');
      setErros((anterior) => anterior + 1);
      setXp(novoXpEtapa);
      setVidas((anterior) => Math.max(0, anterior - 1));
    }

    setTimeout(() => {
      setFeedback(null);
      setOpcaoSelecionada(null);

      if (novoTotalAcertos >= metaEtapa) {
        persistirProgresso(novoXpEtapa);
        setMostrarModalConclusao(true);
        return;
      }

      const proximoIndice = obterProximoIndiceDaFila(exerciciosEtapa, indiceAtual, !estaCorreto);
      setIndiceAtual(proximoIndice);
    }, 1000);
  };

  return {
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
    tocarSom: playSound,
    aoVerificar,
    aoReiniciarEtapa,
  };
}
