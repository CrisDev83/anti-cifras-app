export type AlvoPulsacao = 'A' | 'B' | 'IGUAL';
export type RespostaPulsacao = 'A' | 'B' | 'EQUAL';

export interface FaixaAudioPulsacao {
  id: string;
  rotulo: string;
  label?: string;
  url?: string;
  bpm?: number;
  comMetronomo?: boolean;
}

export interface ExercicioPulsacao {
  id: string;
  stage: 1 | 2;
  etapa: 1 | 2;
  titulo: string;
  alvo: AlvoPulsacao;
  correctAnswer: RespostaPulsacao;
  somA: FaixaAudioPulsacao;
  somB: FaixaAudioPulsacao;
  audioReferencia?: FaixaAudioPulsacao; // usado na Etapa 2
}
