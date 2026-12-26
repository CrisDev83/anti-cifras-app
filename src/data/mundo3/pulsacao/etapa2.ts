import type { ExercicioPulsacao } from './types';

interface ParPulsacaoEtapa2 {
  titulo: string;
  comClick: string;
  semClick: string;
}

export const gerarEtapaDoisPulsacao = (): ExercicioPulsacao[] => {
  const pairs: ParPulsacaoEtapa2[] = [
    {
      titulo: 'Pulsação — Gospel (com/sem clique)',
      comClick: '/audio/pulsacao/etapa2/gospel_comClick.mp3',
      semClick: '/audio/pulsacao/etapa2/gospel_semClick.mp3',
    },
    {
      titulo: 'Pulsação — Marcha 2/4 (com/sem clique)',
      comClick: '/audio/pulsacao/etapa2/marcha_comClick.mp3',
      semClick: '/audio/pulsacao/etapa2/marcha_semClick.mp3',
    },
    {
      titulo: 'Pulsação — Pop (com/sem clique)',
      comClick: '/audio/pulsacao/etapa2/pop_comClick.mp3',
      semClick: '/audio/pulsacao/etapa2/pop_semClick.mp3',
    },
    {
      titulo: 'Pulsação — Reggae (com/sem clique)',
      comClick: '/audio/pulsacao/etapa2/reggae_comClick.mp3',
      semClick: '/audio/pulsacao/etapa2/reggae_semClick.mp3',
    },
    {
      titulo: 'Pulsação — Valsa 3/4 (com/sem clique)',
      comClick: '/audio/pulsacao/etapa2/valsa_comClick.mp3',
      semClick: '/audio/pulsacao/etapa2/valsa_semClick.mp3',
    },
  ];

  const rawExercises = Array.from({ length: 4 }, (_, i) => {
    const par = pairs[i % pairs.length];
    const clickEmA = Math.random() < 0.5;
    const alvo: 'A' | 'B' = clickEmA ? 'A' : 'B';

    return {
      stage: 2,
      etapa: 2,
      titulo: par.titulo,
      alvo,
      correctAnswer: alvo,
      somA: {
        id: `m3-p-e2-c-${i}-a`,
        rotulo: 'Som 01',
        src: clickEmA ? par.comClick : par.semClick,
        comMetronomo: clickEmA,
      },
      somB: {
        id: `m3-p-e2-c-${i}-b`,
        rotulo: 'Som 02',
        src: clickEmA ? par.semClick : par.comClick,
        comMetronomo: !clickEmA,
      },
    };
  });

  const parIgual = pairs[Math.floor(Math.random() * pairs.length)];
  const usarComClick = Math.random() < 0.5;
  const srcIgual = usarComClick ? parIgual.comClick : parIgual.semClick;

  rawExercises.push({
    stage: 2,
    etapa: 2,
    titulo: parIgual.titulo,
    alvo: 'A',
    correctAnswer: 'EQUAL' as unknown as 'A',
    somA: {
      id: 'm3-p-e2-eq-a',
      rotulo: 'Som 01',
      src: srcIgual,
      comMetronomo: usarComClick,
    },
    somB: {
      id: 'm3-p-e2-eq-b',
      rotulo: 'Som 02',
      src: srcIgual,
      comMetronomo: usarComClick,
    },
  });

  const shuffled = [...rawExercises].sort(() => Math.random() - 0.5);

  return shuffled.map((ex, index) => ({
    ...ex,
    id: `m3-pulsacao-e2-${String(index + 1).padStart(2, '0')}`,
  })) as ExercicioPulsacao[];
};

export const generatePulsacaoStageTwo = gerarEtapaDoisPulsacao;
export const exerciciosPulsacaoEtapa2: ExercicioPulsacao[] = gerarEtapaDoisPulsacao();
