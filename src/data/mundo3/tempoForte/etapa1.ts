import { TempoExercise, TempoPulsoAlvo } from './types';

interface TempoPair {
  target: TempoPulsoAlvo;
  trueSrc: string;
  falseSrc: string;
}

const AUDIO_BASE = '/audio/tempoForte/etapa1';

export const generateTempoStageOne = (): TempoExercise[] => {
  // 5 pares focados no contraste entre o pulso alvo acentuado e um distrator
  const pairs: TempoPair[] = [
    {
      target: 1,
      trueSrc: `${AUDIO_BASE}/pulso-1.mp3`,
      falseSrc: `${AUDIO_BASE}/pulso-5.mp3`,
    },
    {
      target: 2,
      trueSrc: `${AUDIO_BASE}/pulso-2.mp3`,
      falseSrc: `${AUDIO_BASE}/pulso-6.mp3`,
    },
    {
      target: 3,
      trueSrc: `${AUDIO_BASE}/pulso-3.mp3`,
      falseSrc: `${AUDIO_BASE}/pulso-7.mp3`,
    },
    {
      target: 4,
      trueSrc: `${AUDIO_BASE}/pulso-4.mp3`,
      falseSrc: `${AUDIO_BASE}/pulso-8.mp3`,
    },
    {
      target: 5,
      trueSrc: `${AUDIO_BASE}/pulso-5.mp3`,
      falseSrc: `${AUDIO_BASE}/pulso-1.mp3`,
    },
  ];

  const rawExercises: Omit<TempoExercise, 'id' | 'questionNumber'>[] = [];

  // 1. Cria 4 exercícios de contraste (alvo vs distrator)
  for (let i = 0; i < 4; i++) {
    const randomPair = pairs[Math.floor(Math.random() * pairs.length)];
    const isTrueA = Math.random() < 0.5;
    const srcA = isTrueA ? randomPair.trueSrc : randomPair.falseSrc;
    const srcB = isTrueA ? randomPair.falseSrc : randomPair.trueSrc;
    const correctAnswer: 'A' | 'B' = isTrueA ? 'A' : 'B';

    rawExercises.push({
      stage: 1,
      title: `Ouça os dois sons. Qual dos dois tem o tempo forte no ${randomPair.target}?`,
      target: randomPair.target,
      soundA: { label: 'Som 01', src: srcA },
      soundB: { label: 'Som 02', src: srcB },
      correctAnswer,
      difficulty: 'fácil',
    });
  }

  // 2. Cria 1 exercício onde os sons são IGUAIS
  for (let i = 0; i < 1; i++) {
    const randomPair = pairs[Math.floor(Math.random() * pairs.length)];
    const useTrue = Math.random() < 0.5;
    const sameSrc = useTrue ? randomPair.trueSrc : randomPair.falseSrc;

    rawExercises.push({
      stage: 1,
      title: `Ouça os dois sons. Qual dos dois tem o tempo forte no ${randomPair.target}?`,
      target: randomPair.target,
      soundA: { label: 'Som 01', src: sameSrc },
      soundB: { label: 'Som 02', src: sameSrc },
      correctAnswer: 'EQUAL' as TempoExercise['correctAnswer'],
      difficulty: 'fácil',
    });
  }

  // 3. Baralha o array completo para espalhar a questão igual ao acaso
  const shuffled = rawExercises.sort(() => Math.random() - 0.5);

  // 4. Atribui os IDs e números de questão definitivos
  return shuffled.map((ex, index) => ({
    ...ex,
    id: index + 1,
    questionNumber: index + 1,
  }));
};

export const allTempoStageOneExercises: TempoExercise[] = generateTempoStageOne();
