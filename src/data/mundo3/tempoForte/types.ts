export type TempoPulsoAlvo = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type TempoPadraoAlvo = '1f-1fr' | '1f-2fr' | '1f-3fr';
export type TempoCorrectAnswer = 'A' | 'B' | 'EQUAL';

export interface TempoExercise {
  id: number;
  stage: number;
  questionNumber: number;
  title: string;
  target: TempoPulsoAlvo | TempoPadraoAlvo;
  soundA: { label: string; src: string };
  soundB: { label: string; src: string };
  correctAnswer: TempoCorrectAnswer;
  difficulty: 'fácil' | 'médio' | 'difícil' | 'perito';
}
