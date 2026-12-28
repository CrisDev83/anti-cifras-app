// src/data/mundo3/swingStraight/etapa3.ts
import { SwingExercise } from './types';

const BASE_PATH = '/audio/swingStraight/etapa3';

export const gerarEtapaTresSwingStraight = (): SwingExercise[] => {
  const pares = [
    {
      title: 'Banda',
      reto: `${BASE_PATH}/bandaReto.mp3`,
      swing: `${BASE_PATH}/bandaSwing.mp3`,
    },
    {
      title: 'Banda',
      reto: `${BASE_PATH}/banda2Reto.mp3`,
      swing: `${BASE_PATH}/banda2Swing.mp3`,
    },
    {
      title: 'Guitarra',
      reto: `${BASE_PATH}/guitarReto.mp3`,
      swing: `${BASE_PATH}/guitarSwing.mp3`,
    },
    {
      title: 'Piano',
      reto: `${BASE_PATH}/pianoReto.mp3`,
      swing: `${BASE_PATH}/pianoSwing.mp3`,
    },
    
  ];

  const exerciciosBrutos: Omit<SwingExercise, 'id' | 'questionNumber'>[] = [];

  // 1. Contraste normal (usa todos os pares disponíveis sem estourar o array)
  const paresEmbaralhados = [...pares].sort(() => Math.random() - 0.5);
  const qtdContraste = Math.min(4, paresEmbaralhados.length);

  for (let i = 0; i < qtdContraste; i++) {
    const par = paresEmbaralhados[i];
    const isSwingA = Math.random() < 0.5;
    const srcA = isSwingA ? par.swing : par.reto;
    const srcB = isSwingA ? par.reto : par.swing;

    const pedirSwing = Math.random() < 0.5;
    const target = pedirSwing ? 'SWING' : 'RETO';
    const correctAnswer = pedirSwing
      ? isSwingA
        ? 'A'
        : 'B'
      : isSwingA
        ? 'B'
        : 'A';

    exerciciosBrutos.push({
      stage: 3,
      title: par.title,
      target,
      soundA: { label: 'Som 01', src: srcA },
      soundB: { label: 'Som 02', src: srcB },
      correctAnswer,
      difficulty: 'médio',
    });
  }

  // 2. Caso IGUAL (mesmo arquivo nos dois lados)
  const parIgual = pares[Math.floor(Math.random() * pares.length)];
  const usarSwing = Math.random() < 0.5;
  const mesmaFonte = usarSwing ? parIgual.swing : parIgual.reto;

  exerciciosBrutos.push({
    stage: 3,
    title: parIgual.title,
    target: usarSwing ? 'SWING' : 'RETO',
    soundA: { label: 'Som 01', src: mesmaFonte },
    soundB: { label: 'Som 02', src: mesmaFonte },
    correctAnswer: 'EQUAL',
    difficulty: 'médio',
  });

  // 3. Embaralha e renumera
  const embaralhados = exerciciosBrutos.sort(() => Math.random() - 0.5);

  return embaralhados.map((ex, indice) => ({
    ...ex,
    id: indice + 1,
    questionNumber: indice + 1,
  }));
};

export const etapa3Exercises: SwingExercise[] = gerarEtapaTresSwingStraight();
