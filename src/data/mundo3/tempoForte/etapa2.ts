import { TempoExercise, TempoPulsoAlvo } from './types';

type BpmOption = 105 | 120;
type PadraoForteFracos = '1f-1fr' | '1f-2fr' | '1f-3fr';

interface ContrastPair {
  targetPadrao: PadraoForteFracos;
  distratorPadrao: PadraoForteFracos;
  labelAlvo: string;
}

const AUDIO_BASE = '/audio/tempoForte/etapa2';
const BPMS: BpmOption[] = [105, 120];
const PADROES: PadraoForteFracos[] = ['1f-1fr', '1f-2fr', '1f-3fr'];

const buildAudioSrc = (padrao: PadraoForteFracos, bpm: BpmOption): string =>
  `${AUDIO_BASE}/${padrao}-${bpm}bpm.mp3`;

const LABEL_PADRAO: Record<PadraoForteFracos, string> = {
  '1f-1fr': '1 tempo forte e 1 fraco',
  '1f-2fr': '1 tempo forte e 2 fracos',
  '1f-3fr': '1 tempo forte e 3 fracos',
};

const pickRandom = <T>(items: T[]): T =>
  items[Math.floor(Math.random() * items.length)];

export const generateTempoStageTwo = (): TempoExercise[] => {
  const contrastPairs: ContrastPair[] = [
    {
      targetPadrao: '1f-1fr',
      distratorPadrao: '1f-2fr',
      labelAlvo: LABEL_PADRAO['1f-1fr'],
    },
    {
      targetPadrao: '1f-2fr',
      distratorPadrao: '1f-3fr',
      labelAlvo: LABEL_PADRAO['1f-2fr'],
    },
    {
      targetPadrao: '1f-1fr',
      distratorPadrao: '1f-3fr',
      labelAlvo: LABEL_PADRAO['1f-1fr'],
    },
    {
      targetPadrao: '1f-3fr',
      distratorPadrao: '1f-2fr',
      labelAlvo: LABEL_PADRAO['1f-3fr'],
    },
  ];

  const rawExercises: Omit<TempoExercise, 'id' | 'questionNumber'>[] = [];

  // 1. Cria 4 exercícios de comparação (mesmo BPM dentro do par A/B)
  for (let i = 0; i < 4; i++) {
    const pair = pickRandom(contrastPairs);
    const bpm = pickRandom(BPMS);
    const isTargetA = Math.random() < 0.5;

    const srcTarget = buildAudioSrc(pair.targetPadrao, bpm);
    const srcDistrator = buildAudioSrc(pair.distratorPadrao, bpm);

    const srcA = isTargetA ? srcTarget : srcDistrator;
    const srcB = isTargetA ? srcDistrator : srcTarget;
    const correctAnswer: 'A' | 'B' = isTargetA ? 'A' : 'B';

    rawExercises.push({
      stage: 2,
      title: `Ouça os dois sons (${bpm} BPM). Qual deles tem ${pair.labelAlvo}?`,
      target: pair.targetPadrao as unknown as TempoPulsoAlvo,
      soundA: { label: 'Som 01', src: srcA },
      soundB: { label: 'Som 02', src: srcB },
      correctAnswer,
      difficulty: 'médio',
    });
  }

  // 2. Cria 1 exercício onde ambos os sons são IGUAIS (EQUAL)
  for (let i = 0; i < 1; i++) {
    const equalBpm = pickRandom(BPMS);
    const equalPadrao = pickRandom(PADROES);
    const equalSrc = buildAudioSrc(equalPadrao, equalBpm);

    rawExercises.push({
      stage: 2,
      title: `Ouça os dois sons (${equalBpm} BPM). Eles têm a mesma contagem de forte e fracos?`,
      target: equalPadrao as unknown as TempoPulsoAlvo,
      soundA: { label: 'Som 01', src: equalSrc },
      soundB: { label: 'Som 02', src: equalSrc },
      correctAnswer: 'EQUAL' as TempoExercise['correctAnswer'],
      difficulty: 'médio',
    });
  }

  // 3. Baralha o array completo para espalhar a questão igual ao acaso
  const shuffled = rawExercises.sort(() => Math.random() - 0.5);

  // 4. Atribui os IDs e números de questão definitivos
  return shuffled.map((ex, index) => ({
    ...ex,
    id: index + 1,
    questionNumber: index + 1,
  }));
};

export const allTempoStageTwoExercises: TempoExercise[] = generateTempoStageTwo();
