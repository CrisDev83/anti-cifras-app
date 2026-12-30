import {
  exerciciosIntervaloEtapa1,
  gerarEtapaUmIntervalos,
} from './etapa1';
import { ExercicioIntervalo } from './types';

export * from './types';
export { exerciciosIntervaloEtapa1, gerarEtapaUmIntervalos };

export function buscarExerciciosIntervalo(etapa?: number): ExercicioIntervalo[] {
  if (!etapa || etapa === 1) {
    const gerados = gerarEtapaUmIntervalos();
    return gerados.length > 0 ? gerados : exerciciosIntervaloEtapa1;
  }

  // Etapas 2 e 3 ainda não têm arquivos próprios; mantém fallback seguro para não quebrar o painel
  return exerciciosIntervaloEtapa1.filter((ex) => ex.stage === etapa);
}

export const obterExerciciosIntervaloPorEtapa = buscarExerciciosIntervalo;
