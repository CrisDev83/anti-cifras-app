import { gerarEtapaUmPulsacao } from '@/data/mundo3/pulsacao';

const WORLD3_NODE_LOADERS: Record<string, () => any[]> = {
  pulsacao: () => [...gerarEtapaUmPulsacao()],
};

export const fetchWorld3Exercises = (node: string): any[] => {
  const loader = WORLD3_NODE_LOADERS[node.trim().toLowerCase()];
  return loader ? loader() : [];
};

export const getWorld3TargetLabel = (_exercise: any, activeNode: string): string =>
  activeNode.toUpperCase();

export const getWorld3OptionLabel = (letter: string, _exercise: any, stage: number): string => {
  if (letter === 'EQUAL') return 'Ambos são iguais';
  return stage === 2
    ? `Opção ${letter} corresponde à pulsação`
    : `Som ${letter} traz a marcação aparente`;
};

export const getWorld3Instruction = (activeNode: string, selectedStage: number): string => {
  if (activeNode.toLowerCase().includes('pulsacao')) {
    return selectedStage === 2
      ? 'Ouça a referência e escolha qual opção traz o pulso isolado correspondente.'
      : 'Ouça os dois trechos e identifique qual deles traz a marcação da pulsação aparente.';
  }
  return 'Ouça os trechos e escolha a resposta correta.';
};
