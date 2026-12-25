import type { ExercicioPulsacao } from './types';

interface ParPulsacaoEtapa1 {
  titulo: string;
  comClick: string;
  semClick: string;
}

export const gerarEtapaUmPulsacao = (): ExercicioPulsacao[] => {
  const pairs: ParPulsacaoEtapa1[] = [
    {
      titulo: 'Pulsação — Gospel (com/sem clique)',
      comClick: '/audio/pulsacao/etapa1/gospel_comClick.mp3',
      semClick: '/audio/pulsacao/etapa1/gospel_semClick.mp3',
    },
    {
      titulo: 'Pulsação — Marcha 2/4 (com/sem clique)',
      comClick: '/audio/pulsacao/etapa1/marcha_comClick.mp3',
      semClick: '/audio/pulsacao/etapa1/marcha_semClick.mp3',
    },
    {
      titulo: 'Pulsação — Pop (com/sem clique)',
      comClick: '/audio/pulsacao/etapa1/pop_comClick.mp3',
      semClick: '/audio/pulsacao/etapa1/pop_semClick.mp3',
    },
    {
      titulo: 'Pulsação — Reggae (com/sem clique)',
      comClick: '/audio/pulsacao/etapa1/reggae_comClick.mp3',
      semClick: '/audio/pulsacao/etapa1/reggae_semClick.mp3',
    },
    {
      titulo: 'Pulsação — Valsa 3/4 (com/sem clique)',
      comClick: '/audio/pulsacao/etapa1/valsa_comClick.mp3',
      semClick: '/audio/pulsacao/etapa1/valsa_semClick.mp3',
    },
  ];

  // 1. Cria 4 exercícios de contraste (com clique vs sem clique)
  const rawExercises = Array.from({ length: 4 }, (_, i) => {
    const par = pairs[i % pairs.length];
    const clickEmA = Math.random() < 0.5;
    const alvo: 'A' | 'B' = clickEmA ? 'A' : 'B';

    return {
      stage: 1,
      etapa: 1,
      titulo: par.titulo,
      alvo,
      correctAnswer: alvo,
      somA: {
        id: `m3-p-e1-c-${i}-a`,
        rotulo: 'Som 01',
        src: clickEmA ? par.comClick : par.semClick,
        comMetronomo: clickEmA,
      },
      somB: {
        id: `m3-p-e1-c-${i}-b`,
        rotulo: 'Som 02',
        src: clickEmA ? par.semClick : par.comClick,
        comMetronomo: !clickEmA,
      },
    };
  });

  // 2. Cria 1 exercício de par igual (ambos com clique ou ambos sem clique)
  const parIgual = pairs[Math.floor(Math.random() * pairs.length)];
  const usarComClick = Math.random() < 0.5;
  const srcIgual = usarComClick ? parIgual.comClick : parIgual.semClick;

  rawExercises.push({
    stage: 1,
    etapa: 1,
    titulo: parIgual.titulo,
    alvo: 'A',
    correctAnswer: 'EQUAL' as unknown as 'A',
    somA: {
      id: 'm3-p-e1-eq-a',
      rotulo: 'Som 01',
      src: srcIgual,
      comMetronomo: usarComClick,
    },
    somB: {
      id: 'm3-p-e1-eq-b',
      rotulo: 'Som 02',
      src: srcIgual,
      comMetronomo: usarComClick,
    },
  });

  // 3. Baralha e atribui IDs no formato original
  const shuffled = [...rawExercises].sort(() => Math.random() - 0.5);

  return shuffled.map((ex, index) => ({
    ...ex,
    id: `m3-pulsacao-e1-${String(index + 1).padStart(2, '0')}`,
  })) as ExercicioPulsacao[];
};

export const generatePulsacaoStageOne = gerarEtapaUmPulsacao;
export const exerciciosPulsacaoEtapa1: ExercicioPulsacao[] = gerarEtapaUmPulsacao();
