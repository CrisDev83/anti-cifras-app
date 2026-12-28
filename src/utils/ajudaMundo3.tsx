// src/utils/ajudaMundo3.tsx
import { gerarEtapaDoisPulsacao, gerarEtapaUmPulsacao } from '@/data/mundo3/pulsacao';
import {
  generateTempoStageOne,
  generateTempoStageTwo,
} from '@/data/mundo3/tempoForte';
import {
  etapa1Exercises as gerarEtapaUmSwingStraight,
  etapa2Exercises as gerarEtapaDoisSwingStraight,
  etapa3Exercises as gerarEtapaTresSwingStraight,
} from '@/data/mundo3/swingStraight';
import {
  gerarEtapaUmCompasso,
} from '@/data/mundo3/compasso';

const WORLD3_NODE_LOADERS: Record<string, (stage?: number) => any[]> = {
  pulsacao: (stage = 1) =>
    stage === 2 ? [...gerarEtapaDoisPulsacao()] : [...gerarEtapaUmPulsacao()],
  tempo: (stage = 1) => {
    if (stage === 1) return [...generateTempoStageOne()];
    if (stage === 2) return [...generateTempoStageTwo()];
    return [];
  },
  swing: (stage = 1) => {
    if (stage === 1) return [...gerarEtapaUmSwingStraight];
    if (stage === 2) return [...gerarEtapaDoisSwingStraight];
    if (stage === 3) return [...gerarEtapaTresSwingStraight];
    return [];
  },
  swingstraight: (stage = 1) => {
    if (stage === 1) return [...gerarEtapaUmSwingStraight];
    if (stage === 2) return [...gerarEtapaDoisSwingStraight];
    if (stage === 3) return [...gerarEtapaTresSwingStraight];
    return [];
  },
  compasso: (stage = 1) => {
    if (stage === 1) return [...gerarEtapaUmCompasso()];
    return [];
  },
};

export const fetchWorld3Exercises = (node: string, stage: number = 1): any[] => {
  const normalized = node.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  const loader =
    WORLD3_NODE_LOADERS[normalized] ??
    (normalized.includes('swing')
      ? WORLD3_NODE_LOADERS.swing
      : normalized.includes('compasso')
      ? WORLD3_NODE_LOADERS.compasso
      : undefined);
  return loader ? loader(stage) : [];
};

export const getWorld3TargetLabel = (_exercise: any, activeNode: string): string =>
  activeNode.toUpperCase();

export const getWorld3OptionLabel = (letter: string, _exercise: any, stage: number): string => {
  if (letter === 'EQUAL') return 'Ambos são iguais';
  if (stage === 1 || stage === 2 || stage === 3) return `Som ${letter}`;
  return 'Etapa indisponível';
};

export const getWorld3Instruction = (activeNode: string, selectedStage: number): string => {
  const normalizedNode = activeNode.toLowerCase();

  if (normalizedNode.includes('pulsacao')) {
    if (selectedStage === 1) {
      return 'Ouça os dois trechos e identifique o andamento pedido (mais rápido, mais lento ou iguais).';
    }
    if (selectedStage === 2) {
      return 'Ouça os dois trechos e identifique qual deles traz a marcação da pulsação aparente.';
    }
  }

  if (normalizedNode.includes('tempo')) {
    if (selectedStage === 1) {
      return 'Ouça os dois sons e identifique qual deles tem o tempo forte na posição pedida.';
    }
    if (selectedStage === 2) {
      return 'Ouça os dois sons (no mesmo andamento) e identifique qual tem a contagem de forte e fracos pedida, ou se ambos são iguais.';
    }
  }

  if (normalizedNode.includes('swing') || normalizedNode.includes('straight')) {
    if (selectedStage === 1) {
      return 'Ouça o chimbal nos dois trechos e identifique qual tem o feel pedido (Reto ou Swing).';
    }
    if (selectedStage === 2) {
      return 'Ouça os dois grooves de bateria e identifique qual tem o feel pedido (Reto ou Swing), ou se ambos são iguais.';
    }
    if (selectedStage === 3) {
      return 'Ouça os dois trechos com baixo e bateria e identifique qual tem o feel pedido (Reto ou Swing), ou se ambos são iguais.';
    }
  }

  if (normalizedNode.includes('compasso')) {
    if (selectedStage === 1) {
      return 'Ouça os dois trechos e identifique qual tem o compasso pedido (Binário, Ternário, Quaternário ou Seis por Oito), ou se ambos são iguais.';
    }
    if (selectedStage === 2) {
      return 'Ouça os dois grooves de bateria e identifique qual tem o compasso pedido, ou se ambos são iguais.';
    }
  }

  return 'Nenhum exercício configurado para esta etapa.';
};
