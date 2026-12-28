import {
  CompassoExercise,
  CompassoFormula,
  CompassoPoolItem,
  COMPASSO_LABELS,
} from './types';

export type { CompassoFormula, CompassoPoolItem, CompassoExercise };
export { COMPASSO_LABELS as FORMULAS_COMPASSO };

const POOL_ETAPA_1: CompassoPoolItem[] = [
  // Preencha com os áudios reais em public/audio/compasso/etapa1/
  // Ex.:
  // { src: '/audio/compasso/etapa1/beat-binario-90bpm.mp3', formula: 'BINARIO' },
  // { src: '/audio/compasso/etapa1/beat-ternario-90bpm.mp3', formula: 'TERNARIO' },
  // { src: '/audio/compasso/etapa1/beat-quaternario-90bpm.mp3', formula: 'QUATERNARIO' },
  // { src: '/audio/compasso/etapa1/beat-seis-por-oito-90bpm.mp3', formula: 'SEIS_POR_OITO' },
];

const sortearItem = <T>(lista: T[]): T =>
  lista[Math.floor(Math.random() * lista.length)];

const embaralhar = <T>(lista: T[]): T[] => [...lista].sort(() => Math.random() - 0.5);

export const gerarEtapaUmCompasso = (
  pool: CompassoPoolItem[] = POOL_ETAPA_1
): CompassoExercise[] => {
  if (pool.length === 0) return [];

  const exerciciosBrutos: Omit<CompassoExercise, 'id' | 'questionNumber'>[] = [];
  const paresUsados = new Set<string>();

  // 1. Contraste normal (até 4 questões): sorteio livre de A e B com fórmulas diferentes
  const formulasDisponiveis = new Set(pool.map((item) => item.formula));
  let tentativas = 0;

  while (
    exerciciosBrutos.length < 4 &&
    pool.length >= 2 &&
    formulasDisponiveis.size >= 2 &&
    tentativas < 100
  ) {
    tentativas++;

    const itemA = sortearItem(pool);
    const candidatosB = pool.filter((item) => item.formula !== itemA.formula);
    if (candidatosB.length === 0) continue;

    const itemB = sortearItem(candidatosB);
    const chavePar = `${itemA.src}::${itemB.src}`;

    if (paresUsados.has(chavePar)) continue;
    paresUsados.add(chavePar);

    const pedirA = Math.random() < 0.5;
    const target = pedirA ? itemA.formula : itemB.formula;
    const correctAnswer = pedirA ? 'A' : 'B';

    exerciciosBrutos.push({
      stage: 1,
      title: '',
      target,
      soundA: { label: 'Som 01', src: itemA.src },
      soundB: { label: 'Som 02', src: itemB.src },
      correctAnswer,
      difficulty: 'fácil',
    });
  }

  // 2. Caso EQUAL (1 questão): mesmo áudio em Som 01 e Som 02
  const itemIgual = sortearItem(pool);
  exerciciosBrutos.push({
    stage: 1,
    title: '',
    target: itemIgual.formula,
    soundA: { label: 'Som 01', src: itemIgual.src },
    soundB: { label: 'Som 02', src: itemIgual.src },
    correctAnswer: 'EQUAL',
    difficulty: 'fácil',
  });

  // 3. Embaralha e renumera
  return embaralhar(exerciciosBrutos).map((ex, index) => ({
    ...ex,
    id: index + 1,
    questionNumber: index + 1,
  }));
};

export const etapa1Exercises: CompassoExercise[] = gerarEtapaUmCompasso();
