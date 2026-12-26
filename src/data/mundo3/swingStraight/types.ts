export type SwingFeel = 'RETO' | 'SWING';
export type SwingAlvo = SwingFeel | '1f-1fr'; // ajuste se quiser padronizar só em SwingFeel
export type SwingCorrectAnswer = 'A' | 'B' | 'EQUAL';

export interface SwingExercise {
  id: number;
  stage: number;
  questionNumber: number;
  title: string;
  target: SwingFeel;
  soundA: { label: string; src: string };
  soundB: { label: string; src: string };
  correctAnswer: SwingCorrectAnswer;
  difficulty: 'fácil' | 'médio' | 'difícil' | 'perito';
}
