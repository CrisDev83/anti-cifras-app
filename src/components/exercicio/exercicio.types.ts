export interface PropsPainelExercicio {
  noAtivo: string;
  mundoAtual?: 'mundo1' | 'mundo2' | 'mundo3';
  aoConcluirEtapa?: (noId: string, etapa: number) => void;
}