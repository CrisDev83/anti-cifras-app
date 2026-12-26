import { etapa1Exercises } from './etapa1';
import { etapa2Exercises } from './etapa2';
import { SwingExercise } from './types';

export * from './types';
export { etapa1Exercises } from './etapa1';
export { etapa2Exercises } from './etapa2';

export const swingStraightExercisesByStage: Record<number, SwingExercise[]> = {
  1: etapa1Exercises,
  2: etapa2Exercises,
};

export function getSwingStraightExercises(stage: number): SwingExercise[] {
  return swingStraightExercisesByStage[stage] ?? etapa1Exercises;
}
