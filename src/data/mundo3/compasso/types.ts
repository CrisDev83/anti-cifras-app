export type CompassoFormula =
  | 'BINARIO'
  | 'TERNARIO'
  | 'QUATERNARIO'
  | 'SEIS_POR_OITO';

export type CompassoCorrectAnswer = 'A' | 'B' | 'EQUAL';

export interface CompassoPoolItem {
  src: string;
  formula: CompassoFormula;
}

export interface CompassoExercise {
  id: number;
  stage: number;
  questionNumber: number;
  title: string;
  target: CompassoFormula;
  soundA: { label: string; src: string };
  soundB: { label: string; src: string };
  correctAnswer: CompassoCorrectAnswer;
  difficulty: 'fácil' | 'médio' | 'difícil' | 'perito';
}

export const COMPASSO_LABELS: Record<CompassoFormula, string> = {
  BINARIO: 'Binário',
  TERNARIO: 'Ternário',
  QUATERNARIO: 'Quaternário',
  SEIS_POR_OITO: 'Seis por Oito',
};
