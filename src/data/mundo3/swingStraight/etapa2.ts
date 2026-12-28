import { SwingExercise } from './types';

export const gerarEtapaDoisSwingStraight = (): SwingExercise[] => {
  const pares = [
    {
      title: '',
      reto: '/audio/swingStraight/etapa2/groove1Reto-85bpm.mp3',
      swing: '/audio/swingStraight/etapa2/groove1Swing-85bpm.mp3',
    },
    {
      title: '',
      reto: '/audio/swingStraight/etapa2/groove2Reto-120bpm.mp3',
      swing: '/audio/swingStraight/etapa2/groove2Swing-120bpm.mp3',
    },
    {
      title: '',
      reto: '/audio/swingStraight/etapa2/groove3Reto-80bpm.mp3',
      swing: '/audio/swingStraight/etapa2/groove3Swing-80bpm.mp3',
    },
    {
      title: '',
      reto: '/audio/swingStraight/etapa2/groove4Reto-62bpm.mp3',
      swing: '/audio/swingStraight/etapa2/groove4Swing-62bpm.mp3',
    },
    {
      title: '',
      reto: '/audio/swingStraight/etapa2/groove5Reto-95bpm.mp3',
      swing: '/audio/swingStraight/etapa2/groove5Swing-95bpm.mp3',
    },
  ];

  const exerciciosBrutos: Omit<SwingExercise, 'id' | 'questionNumber'>[] = [];

  // 1. Contraste normal (4 questões, sem repetir groove/BPM)
  const paresEmbaralhados = [...pares].sort(() => Math.random() - 0.5);
  for (let i = 0; i < 4; i++) {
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
      stage: 2,
      title: par.title,
      target,
      soundA: { label: 'Som 01', src: srcA },
      soundB: { label: 'Som 02', src: srcB },
      correctAnswer,
      difficulty: 'fácil',
    });
  }

  // 2. Caso IGUAL (1 questão, mesmo arquivo nos dois lados)
  const parIgual = pares[Math.floor(Math.random() * pares.length)];
  const usarSwing = Math.random() < 0.5;
  const mesmaFonte = usarSwing ? parIgual.swing : parIgual.reto;

  exerciciosBrutos.push({
    stage: 2,
    title: parIgual.title,
    target: usarSwing ? 'SWING' : 'RETO',
    soundA: { label: 'Som 01', src: mesmaFonte },
    soundB: { label: 'Som 02', src: mesmaFonte },
    correctAnswer: 'EQUAL',
    difficulty: 'fácil',
  });

  // 3. Embaralha e renumera
  const embaralhados = exerciciosBrutos.sort(() => Math.random() - 0.5);

  return embaralhados.map((ex, indice) => ({
    ...ex,
    id: indice + 1,
    questionNumber: indice + 1,
  }));
};

export const etapa2Exercises: SwingExercise[] = gerarEtapaDoisSwingStraight();
