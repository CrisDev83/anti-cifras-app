import type { ExercicioPulsacao, FaixaAudioPulsacao } from './types';

export type PerguntaPulsacao = 'MAIS_RAPIDO' | 'MAIS_LENTO';

export interface ExercicioPulsacaoEtapa1 extends ExercicioPulsacao {
  pergunta: PerguntaPulsacao;
}

const PAIRS = [
  { lento: 60, rapido: 140 },
  { lento: 60, rapido: 120 },
  { lento: 80, rapido: 140 },
  { lento: 60, rapido: 100 },
  { lento: 80, rapido: 120 },
];

const faixa = (bpm: number, letra: 'A' | 'B', idx: number): FaixaAudioPulsacao =>
  ({
    id: `pulsacao-e1-${idx}-${letra.toLowerCase()}-${bpm}`,
    rotulo: `Som ${letra}`,
    label: `Som ${letra}`,
    src: `/audio/pulsacao/etapa1/${bpm}bpm.mp3`,
    url: `/audio/pulsacao/etapa1/${bpm}bpm.mp3`,
    bpm,
  }) as FaixaAudioPulsacao;

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

const shuffle = <T,>(arr: T[]): T[] => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export function gerarEtapaUmPulsacao(total = 5): ExercicioPulsacaoEtapa1[] {
  const contrasteCount = Math.max(0, total - 1);
  const igualCount = total > 0 ? 1 : 0;

  // Garante mistura equilibrada entre MAIS_RAPIDO e MAIS_LENTO sem viés de lote
  const basePerguntas: PerguntaPulsacao[] = ['MAIS_RAPIDO', 'MAIS_LENTO'];
  const filaPerguntas = shuffle(
    Array.from({ length: total }, (_, idx) => basePerguntas[idx % basePerguntas.length])
  );

  const rawExercises: ExercicioPulsacaoEtapa1[] = [];

  // 1. Pares com alto contraste (evita 60/80 e 80/100)
  for (let i = 0; i < contrasteCount; i++) {
    const par = pick(PAIRS);
    const pergunta = filaPerguntas[i];
    const lentoPrimeiro = Math.random() < 0.5;

    const bpmA = lentoPrimeiro ? par.lento : par.rapido;
    const bpmB = lentoPrimeiro ? par.rapido : par.lento;

    const vencedor: 'A' | 'B' =
      pergunta === 'MAIS_RAPIDO'
        ? bpmA > bpmB
          ? 'A'
          : 'B'
        : bpmA < bpmB
          ? 'A'
          : 'B';

    rawExercises.push({
      id: `pulsacao-e1-tmp-${i + 1}`,
      stage: 1,
      etapa: 1,
      titulo: pergunta === 'MAIS_RAPIDO' ? 'Andamento mais rápido' : 'Andamento mais lento',
      pergunta,
      alvo: vencedor,
      correctAnswer: vencedor,
      somA: faixa(bpmA, 'A', i + 1),
      somB: faixa(bpmB, 'B', i + 1),
    });
  }

  // 2. Exercício com andamentos iguais (o aluno descobre ouvindo e marca "Ambos são iguais")
  for (let i = 0; i < igualCount; i++) {
    const par = pick(PAIRS);
    const bpmIgual = Math.random() < 0.5 ? par.lento : par.rapido;
    const pergunta = filaPerguntas[contrasteCount + i] ?? 'MAIS_RAPIDO';

    rawExercises.push({
      id: `pulsacao-e1-tmp-igual-${i + 1}`,
      stage: 1,
      etapa: 1,
      titulo: pergunta === 'MAIS_RAPIDO' ? 'Andamento mais rápido' : 'Andamento mais lento',
      pergunta,
      alvo: 'IGUAL',
      correctAnswer: 'EQUAL',
      somA: faixa(bpmIgual, 'A', contrasteCount + i + 1),
      somB: faixa(bpmIgual, 'B', contrasteCount + i + 1),
    });
  }

  // 3. Embaralha e reatribui IDs finais
  return shuffle(rawExercises).map((ex, index) => ({
    ...ex,
    id: `pulsacao-e1-${index + 1}`,
  }));
}
