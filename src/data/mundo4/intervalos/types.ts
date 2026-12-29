export type RespostaIntervalo = 'A' | 'B' | 'EQUAL';

export type TipoIntervaloEtapa1 = 'TERCA_MAIOR' | 'QUINTA_JUSTA';

export interface FonteAudioIntervalo {
  rotulo?: string;
  label?: string;
  src: string;
  tom?: string;
}

export interface ExercicioIntervalo {
  id: string | number;
  questionNumber?: number;
  stage: 1 | 2 | 3;
  intervaloAlvo?: TipoIntervaloEtapa1;
  intervaloLabel?: string;
  musicaReferencia?: string;
  instrucao: string;
  referenceAudio: FonteAudioIntervalo;
  somReferencia?: FonteAudioIntervalo;
  somA: FonteAudioIntervalo;
  soundA?: FonteAudioIntervalo;
  somB: FonteAudioIntervalo;
  soundB?: FonteAudioIntervalo;
  correctAnswer: RespostaIntervalo;
}
