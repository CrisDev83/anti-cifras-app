import { HarmoniaExercise } from './types';

type EstiloMundo2 = 'choro' | 'house' | 'pop' | 'rock' | 'vanera';

interface ParSubtracaoHarmonia {
  estilo: EstiloMundo2;
  label: string;
  original: string;
  semHarmonia: string;
}

export const gerarEtapaTresHarmonia = (): HarmoniaExercise[] => {
  const pares: ParSubtracaoHarmonia[] = [
    {
      estilo: 'choro',
      label: 'Choro',
      original: '/audio/originais/choro_completo.mp3',
      semHarmonia: '/audio/harmonia/etapa3/choro_sem_harmonia.mp3',
    },
    {
      estilo: 'house',
      label: 'House',
      original: '/audio/originais/house_completa.mp3',
      semHarmonia: '/audio/harmonia/etapa3/house_sem_harmona.mp3',
    },
    {
      estilo: 'pop',
      label: 'Pop',
      original: '/audio/originais/pop_completa.mp3',
      semHarmonia: '/audio/harmonia/etapa3/pop_sem_harmonia.mp3',
    },
    {
      estilo: 'rock',
      label: 'Rock',
      original: '/audio/originais/rock_completa.mp3',
      semHarmonia: '/audio/harmonia/etapa3/rock_sem_harmona.mp3',
    },
    {
      estilo: 'vanera',
      label: 'Vanera',
      original: '/audio/originais/vanera_completa.mp3',
      semHarmonia: '/audio/harmonia/etapa3/vanera_sem_harmonia.mp3',
    },
  ];

  const exerciciosBrutos: Omit<HarmoniaExercise, 'id' | 'questionNumber'>[] = [];

  // 1. 4 exercícios de subtração (qual NÃO tem o principal elemento harmônico?)
  const estilosEmbaralhados = [...pares].sort(() => Math.random() - 0.5);
  const selecionados = estilosEmbaralhados.slice(0, 4);

  for (const par of selecionados) {
    const semHarmoniaEmA = Math.random() < 0.5;

    exerciciosBrutos.push({
      stage: 3,
      title: `Harmonia — ${par.label}`,
      target: 'HARMONIA',
      soundA: {
        label: 'Som 01',
        src: semHarmoniaEmA ? par.semHarmonia : par.original,
      },
      soundB: {
        label: 'Som 02',
        src: semHarmoniaEmA ? par.original : par.semHarmonia,
      },
      correctAnswer: semHarmoniaEmA ? 'A' : 'B',
      difficulty: 'difícil',
    });
  }

  // 2. 1 exercício onde os sons são IGUAIS
  const parIgual = pares[Math.floor(Math.random() * pares.length)];
  exerciciosBrutos.push({
    stage: 3,
    title: `Harmonia — ${parIgual.label}`,
    target: 'IGUAL',
    soundA: { label: 'Som 01', src: parIgual.original },
    soundB: { label: 'Som 02', src: parIgual.original },
    correctAnswer: 'EQUAL',
    difficulty: 'difícil',
  });

  // 3. Embaralha e atribui IDs + números de questão
  const embaralhados = exerciciosBrutos.sort(() => Math.random() - 0.5);

  return embaralhados.map((ex, indice) => ({
    ...ex,
    id: 450 + indice + 1,
    questionNumber: indice + 1,
  }));
};
