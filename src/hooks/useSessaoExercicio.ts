import { useState, useEffect } from 'react';
import { playSound, stopCurrentAudio } from '@/utils/audioPlayer';
import { buscarExerciciosParaNo } from '@/utils/ajudaMundo1';
import { fetchWorld2Exercises } from '@/utils/ajudaMundo2';
import { fetchWorld3Exercises } from '@/utils/ajudaMundo3';
import { fetchWorld4Exercises } from '@/utils/ajudaMundo4';

export function useSessaoExercicio(
  noAtivo: string, 
  mundoAtual: string, 
  etapaSelecionada: number = 1, 
  aoConcluirEtapa?: (noId: string, etapa: number) => void ) {
  const [exerciciosEtapa, setExerciciosEtapa] = useState<any[]>([]);
  const [indiceAtual, setIndiceAtual] = useState(0);
  const [opcaoSelecionada, setOpcaoSelecionada] = useState<string | null>(null);
  const [vidas, setVidas] = useState(5);
  const [xp, setXp] = useState(250);
  const [erros, setErros] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [mostrarModalConclusao, setMostrarModalConclusao] = useState(false);

  // Função centralizada para ir buscar os exercícios corretos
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

  useEffect(() => {
    stopCurrentAudio();
    const todosExercicios = carregarExercicios();
    
    // Filtro estrito por etapa (suportando 'stage' ou 'etapa')
    const filtrados = todosExercicios.filter((ex: any) => {
      const etapaEx = ex.stage !== undefined ? ex.stage : (ex.etapa !== undefined ? ex.etapa : 1);
      return Number(etapaEx) === Number(etapaSelecionada);
    });

    // Se não houver exercícios filtrados especificamente para a E2 ou E3, 
    // separamos a lista total em fatias para garantir que cada etapa tem o seu conteúdo único
    let exerciciosFinais = filtrados;
    if (exerciciosFinais.length === 0 && todosExercicios.length > 0) {
      const tamanhoFatia = Math.ceil(todosExercicios.length / 3);
      const inicio = (etapaSelecionada - 1) * tamanhoFatia;
      exerciciosFinais = todosExercicios.slice(inicio, inicio + tamanhoFatia);
      // Fallback extremo caso a fatia fique vazia
      if (exerciciosFinais.length === 0) {
        exerciciosFinais = todosExercicios;
      }
    }

    setExerciciosEtapa(exerciciosFinais);
    setIndiceAtual(0);
    setOpcaoSelecionada(null);
  }, [noAtivo, mundoAtual, etapaSelecionada]);

  // Efeito corretor: Regista a conclusão da etapa assim que o modal de conclusão é ativado
    useEffect(() => {
      if (mostrarModalConclusao && aoConcluirEtapa) {
        aoConcluirEtapa(noAtivo, etapaSelecionada);
      }
    }, [mostrarModalConclusao, noAtivo, etapaSelecionada, aoConcluirEtapa]);

  const exercicioAtual = exerciciosEtapa[indiceAtual];

  const aoVerificar = () => {
    if (!opcaoSelecionada) {
      alert('Selecione uma opção antes de verificar!');
      return;
    }

    stopCurrentAudio();

    // Suporta tanto 'correctAnswer' quanto 'respostaCerta' ou 'respostaCorreta'
    const respostaCorretaReal = exercicioAtual?.correctAnswer || exercicioAtual?.respostaCerta || exercicioAtual?.respostaCorreta;

    // Validação inteligente e flexível para casos especiais (como a Etapa 3 de som igual)
    let estaCorreto = false;
    if (exercicioAtual?.alvo === 'IGUAL' || respostaCorretaReal === 'EQUAL' || respostaCorretaReal === 'IGUAL') {
      estaCorreto = ['C', '3', 'IGUAL', 'EQUAL', 'c'].includes(opcaoSelecionada);
    } else {
      estaCorreto = (opcaoSelecionada === respostaCorretaReal);
    }

    if (estaCorreto) {
      setFeedback('Correto! +10 XP');
      setXp(anterior => anterior + 10);
    } else {
      setFeedback('Incorreto!');
      setErros(anterior => anterior + 1);
      setVidas(anterior => Math.max(0, anterior - 1));
    }

    setTimeout(() => {
      setFeedback(null);
      if (indiceAtual < exerciciosEtapa.length - 1) {
        setIndiceAtual(anterior => anterior + 1);
        setOpcaoSelecionada(null);
      } else {
        setMostrarModalConclusao(true);
      }
    }, 1000);
  };

  const aoReiniciarEtapa = () => {
    stopCurrentAudio();
    setMostrarModalConclusao(false);
    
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

    setExerciciosEtapa(exerciciosFinais);
    setIndiceAtual(0);
    setErros(0);
    setVidas(5);
    setOpcaoSelecionada(null);
  };

  return {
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
    tocarSom: playSound,
    aoVerificar,
    aoReiniciarEtapa
  };
}
