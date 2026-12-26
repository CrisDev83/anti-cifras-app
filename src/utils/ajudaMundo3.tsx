// src/utils/ajudaMundo3.tsx
import { gerarEtapaDoisPulsacao, gerarEtapaUmPulsacao } from '@/data/mundo3/pulsacao';

const WORLD3_NODE_LOADERS: Record<string, (stage?: number) => any[]> = {
  pulsacao: (stage = 1) =>
    stage === 2 ? [...gerarEtapaDoisPulsacao()] : [...gerarEtapaUmPulsacao()],
};

export const fetchWorld3Exercises = (node: string, stage: number = 1): any[] => {
  const loader = WORLD3_NODE_LOADERS[node.trim().toLowerCase()];
  return loader ? loader(stage) : [];
};

export const getWorld3TargetLabel = (_exercise: any, activeNode: string): string =>
  activeNode.toUpperCase();

export const getWorld3OptionLabel = (letter: string, _exercise: any, stage: number): string => {
  if (letter === 'EQUAL') return 'Ambos são iguais';
  if (stage === 1) return `Som ${letter}`;
  if (stage === 2) return `Som ${letter} traz a marcação aparente`;
  return 'Etapa indisponível';
};

export const getWorld3Instruction = (activeNode: string, selectedStage: number): string => {
  if (activeNode.toLowerCase().includes('pulsacao')) {
    if (selectedStage === 1) {
      return 'Ouça os dois trechos e identifique o andamento pedido (mais rápido, mais lento ou iguais).';
    }
    if (selectedStage === 2) {
      return 'Ouça os dois trechos e identifique qual deles traz a marcação da pulsação aparente.';
    }
  }
  return 'Nenhum exercício configurado para esta etapa.';
};
