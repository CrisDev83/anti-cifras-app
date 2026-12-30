import { buscarExerciciosIntervalo } from '@/data/mundo4';

export function fetchWorld4Exercises(noAtivo: string, etapaSelecionada: number = 1) {
  const noLower = (noAtivo || '').toLowerCase();

  if (noLower.includes('intervalo')) {
    const exercicios = buscarExerciciosIntervalo(etapaSelecionada);
    return exercicios.length > 0 ? exercicios : buscarExerciciosIntervalo(1);
  }

  return [];
}
