import { MelodiaExercise } from './types';

type EstiloMundo2 = 'choro' | 'house' | 'pop' | 'rock' | 'vanera';

interface ParSubtracaoMelodia {
  estilo: EstiloMundo2;
  label: string;
  original: string;
  semMelodia: string;
}

export const gerarEtapaTresMelodia = (): MelodiaExercise[] => {
  const pares: ParSubtracaoMelodia[] = [
    {
      estilo: 'choro',
      label: 'Choro',
      original: '/audio/originais/choro_completo.mp3',
      semMelodia: '/audio/melodia/etapa3/choro_sem_melodia.mp3',
    },
    {
      estilo: 'house',
      label: 'House',
      original: '/audio/originais/house_completa.mp3',
      semMelodia: '/audio/melodia/etapa3/house_sem_melo.mp3',
    },
    {
      estilo: 'pop',
      label: 'Pop',
      original: '/audio/originais/pop_completa.mp3',
      semMelodia: '/audio/melodia/etapa3/pop_sem_vocal.mp3',
    },
    {
      estilo: 'rock',
      label: 'Rock',
      original: '/audio/originais/rock_completa.mp3',
      semMelodia: '/audio/melodia/etapa3/rock_sem_melo.mp3',
    },
    {
      estilo: 'vanera',
      label: 'Vanera',
      original: '/audio/originais/vanera_completa.mp3',
      semMelodia: '/audio/melodia/etapa3/vanera_sem_melodia.mp3',
    },
  ];

  const exerciciosBrutos: Omit<MelodiaExercise, 'id' | 'questionNumber'>[] = [];

  // 1. 4 exercícios de subtração (qual NÃO tem o principal elemento melódico?)
  const estilosEmbaralhados = [...pares].sort(() => Math.random() - 0.5);
  const selecionados = estilosEmbaralhados.slice(0, 4);

  for (const par of selecionados) {
    const semMelodiaEmA = Math.random() < 0.5;

    exerciciosBrutos.push({
      stage: 3,
      title: `Melodia — ${par.label}`,
      target: 'MELODIA',
      soundA: {
        label: 'Som 01',
        src: semMelodiaEmA ? par.semMelodia : par.original,
      },
      soundB: {
        label: 'Som 02',
        src: semMelodiaEmA ? par.original : par.semMelodia,
      },
      correctAnswer: semMelodiaEmA ? 'A' : 'B',
      difficulty: 'difícil',
    });
  }

  // 2. 1 exercício onde os sons são IGUAIS
  const parIgual = pares[Math.floor(Math.random() * pares.length)];
  exerciciosBrutos.push({
    stage: 3,
    title: `Melodia — ${parIgual.label}`,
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
    id: 250 + indice + 1,
    questionNumber: indice + 1,
  }));
};
