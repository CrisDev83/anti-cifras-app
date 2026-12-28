// src/data/mundo3/swingStraight/index.ts
import { etapa1Exercises } from './etapa1';
import { etapa2Exercises } from './etapa2';
import { etapa3Exercises } from './etapa3';
import { SwingExercise } from './types';

export * from './types';
export { etapa1Exercises } from './etapa1';
export { etapa2Exercises } from './etapa2';
export { etapa3Exercises } from './etapa3';

export const swingStraightExercisesByStage: Record<number, SwingExercise[]> = {
  1: etapa1Exercises,
  2: etapa2Exercises,
  3: etapa3Exercises,
};

export function getSwingStraightExercises(stage: number): SwingExercise[] {
  return swingStraightExercisesByStage[stage] ?? etapa1Exercises;
}
