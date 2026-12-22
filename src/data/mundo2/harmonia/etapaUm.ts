
import { HarmoniaExercise } from './types';

export const generateHarmoniaStageOne = (): HarmoniaExercise[] => {
  // 5 Pares focados no contraste entre Harmonia (Bloco Sonoro / Acordes) e Não-Harmonia (Percussão / Nota Solo)
  const pairs = [
    {
      title: "Harmonia — Elemento Harmonia",
      harmonia: '/audio/harmonia/etapa1/acordePiano.mp3', 
      outro: '/audio/ritmo/etapa1/toqueBumbo.mp3'   
    },
    {
      title: "Harmonia — Elemento Harmonia",
      harmonia: '/audio/harmonia/etapa1/harmoniaMetais.mp3', 
      outro: '/audio/ritmo/etapa1/golpeCaixa.mp3'     
    },
    {
      title: "Harmonia — Elemento Harmonia",
      harmonia: '/audio/harmonia/etapa1/acordeVocal.mp3', 
      outro: '/audio/melodia/etapa1/notaVocal.mp3'  
    },
    {
      title: "Harmonia — Elemento Harmonia",
      harmonia: '/audio/harmonia/etapa1/acordeSintetizador.mp3', 
      outro: '/audio/ritmo/etapa1/blocoMadeira.mp3'  
    },
    {
      title: "Harmonia — Elemento Harmonia",
      harmonia: '/audio/harmonia/etapa1/acordeGuitar.mp3', 
      outro: '/audio/melodia/etapa1/notaAssobio.mp3'  
    },
  ];

  const rawExercises: Omit<HarmoniaExercise, 'id' | 'questionNumber'>[] = [];

  // 1. Cria 4 exercícios de contraste (Harmonia vs Outro)
  for (let i = 0; i < 4; i++) {
    const randomPair = pairs[Math.floor(Math.random() * pairs.length)];
    const isHarmoniaA = Math.random() < 0.5;
    const srcA = isHarmoniaA ? randomPair.harmonia : randomPair.outro;
    const srcB = isHarmoniaA ? randomPair.outro : randomPair.harmonia;

    let correctAnswer: 'A' | 'B' = isHarmoniaA ? 'A' : 'B';

    rawExercises.push({
      stage: 1,
      title: randomPair.title,
      target: 'HARMONIA',
      soundA: { label: "Som 01", src: srcA },
      soundB: { label: "Som 02", src: srcB },
      correctAnswer,
      difficulty: 'fácil'
    });
  }

  // 2. Cria 1 exercício onde os sons são IGUAIS (ambos harmonia ou ambos não-harmonia)
  for (let i = 0; i < 1; i++) {
  const randomPair = pairs[Math.floor(Math.random() * pairs.length)];
  const useHarmonia = Math.random() < 0.5;
  const sameSrc = useHarmonia ? randomPair.harmonia : randomPair.outro;

  rawExercises.push({
    stage: 1,
    title: randomPair.title,
    target: 'IGUAL',
    soundA: { label: "Som 01", src: sameSrc },
    soundB: { label: "Som 02", src: sameSrc },
    correctAnswer: 'EQUAL',
    difficulty: 'fácil'
  });
}

  // 3. Baralha o array completo
  const shuffled = rawExercises.sort(() => Math.random() - 0.5);

  // 4. Atribui IDs e números de questão definitivos
  return shuffled.map((ex, index) => ({
    ...ex,
    id: index + 1,
    questionNumber: index + 1
  }));
};

export const allHarmoniaStagesExercises: HarmoniaExercise[] = generateHarmoniaStageOne();