import { RitmoExercise } from './types';

type EstiloMundo2 = 'choro' | 'house' | 'pop' | 'rock' | 'vanera';

interface ParSubtracao {
  estilo: EstiloMundo2;
  label: string;
  original: string;
  semRitmo: string;
}

export const gerarEtapaTresRitmo = (): RitmoExercise[] => {
  const pares: ParSubtracao[] = [
    {
      estilo: 'choro',
      label: 'Choro',
      original: '/audio/originais/choro_completo.mp3',
      semRitmo: '/audio/ritmo/etapa3/choro_sem_ritmo.mp3',
    },
    {
      estilo: 'house',
      label: 'House',
      original: '/audio/originais/house_completa.mp3',
      semRitmo: '/audio/ritmo/etapa3/house_sem_ritmo.mp3',
    },
    {
      estilo: 'pop',
      label: 'Pop',
      original: '/audio/originais/pop_completa.mp3',
      semRitmo: '/audio/ritmo/etapa3/pop_sem_batera.mp3', // ajustar se renomear para _sem_ritmo.mp3
    },
    {
      estilo: 'rock',
      label: 'Rock',
      original: '/audio/originais/rock_completa.mp3',
      semRitmo: '/audio/ritmo/etapa3/rock_sem_batera.mp3', // conferir no disco
    },
    {
      estilo: 'vanera',
      label: 'Vanera',
      original: '/audio/originais/vanera_completa.mp3',
      semRitmo: '/audio/ritmo/etapa3/vanera_sem_batera.mp3', // conferir no disco
    },
  ];

  const exerciciosBrutos: Omit<RitmoExercise, 'id' | 'questionNumber'>[] = [];

  // 1. 4 exercícios de subtração (qual NÃO tem o principal elemento rítmico?)
  const estilosEmbaralhados = [...pares].sort(() => Math.random() - 0.5);
  const selecionados = estilosEmbaralhados.slice(0, 4);

  for (const par of selecionados) {
    const semRitmoEmA = Math.random() < 0.5;

    exerciciosBrutos.push({
      stage: 3,
      title: `Ritmo — ${par.label}`,
      target: 'RITMO',
      soundA: {
        label: 'Som 01',
        src: semRitmoEmA ? par.semRitmo : par.original,
      },
      soundB: {
        label: 'Som 02',
        src: semRitmoEmA ? par.original : par.semRitmo,
      },
      correctAnswer: semRitmoEmA ? 'A' : 'B',
      difficulty: 'difícil',
    });
  }

  // 2. 1 exercício onde os sons são IGUAIS
  const parIgual = pares[Math.floor(Math.random() * pares.length)];
  exerciciosBrutos.push({
    stage: 3,
    title: `Ritmo — ${parIgual.label}`,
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
