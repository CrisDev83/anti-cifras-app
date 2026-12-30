import { ExercicioIntervalo } from './types';

type TipoIntervalo = 'TERCA_MAIOR' | 'QUINTA_JUSTA';
type Tom = 'C' | 'G' | 'D';
type InstrumentoMp3 = 'piano' | 'sax';

interface ReferenciaMp3 {
  tom: Tom;
  src: string;
}

const LABEL_INTERVALO: Record<TipoIntervalo, string> = {
  TERCA_MAIOR: 'Terça Maior',
  QUINTA_JUSTA: 'Quinta Justa',
};

const MUSICA_REFERENCIA: Record<TipoIntervalo, string> = {
  TERCA_MAIOR: 'Eu sei que vou te amar',
  QUINTA_JUSTA: 'Estrela de cinco pontas',
};

const REFERENCIAS_MP3: Record<TipoIntervalo, ReferenciaMp3[]> = {
  TERCA_MAIOR: [
    { tom: 'C', src: '/audio/intervalos/etapa1/referencia/euSei_C.mp3' },
    { tom: 'G', src: '/audio/intervalos/etapa1/referencia/euSei_G.mp3' },
    { tom: 'D', src: '/audio/intervalos/etapa1/referencia/euSei_D.mp3' },
  ],
  QUINTA_JUSTA: [
    { tom: 'C', src: '/audio/intervalos/etapa1/referencia/esTrela_C.mp3' },
    { tom: 'G', src: '/audio/intervalos/etapa1/referencia/esTrela_G.mp3' },
    { tom: 'D', src: '/audio/intervalos/etapa1/referencia/esTrela_D.mp3' },
  ],
};

const AMOSTRAS_MP3: Record<InstrumentoMp3, Record<TipoIntervalo, Record<Tom, string>>> = {
  piano: {
    TERCA_MAIOR: {
      C: '/audio/intervalos/etapa1/piano3M-C.mp3',
      D: '/audio/intervalos/etapa1/piano3M-D.mp3',
      G: '/audio/intervalos/etapa1/piano3M-G.mp3',
    },
    QUINTA_JUSTA: {
      C: '/audio/intervalos/etapa1/piano5j-C.mp3',
      D: '/audio/intervalos/etapa1/piano5j-D.mp3',
      G: '/audio/intervalos/etapa1/piano5j-G.mp3',
    },
  },
  sax: {
    TERCA_MAIOR: {
      C: '/audio/intervalos/etapa1/sax3M-C.mp3',
      D: '/audio/intervalos/etapa1/sax3M-D.mp3',
      G: '/audio/intervalos/etapa1/sax3M-G.mp3',
    },
    QUINTA_JUSTA: {
      C: '/audio/intervalos/etapa1/sax5j-C.mp3',
      D: '/audio/intervalos/etapa1/sax5j-D.mp3',
      G: '/audio/intervalos/etapa1/sax5j-G.mp3',
    },
  },
};

const INSTRUMENTOS_DISPONIVEIS: InstrumentoMp3[] = ['piano', 'sax'];

function pegarAleatorio<T>(lista: T[]): T {
  return lista[Math.floor(Math.random() * lista.length)];
}

export const gerarEtapaUmIntervalos = (): ExercicioIntervalo[] => {
  const alvos: TipoIntervalo[] = ['TERCA_MAIOR', 'QUINTA_JUSTA'];
  const exerciciosBrutos: Omit<ExercicioIntervalo, 'id'>[] = [];

  // 1. Contraste (4 questões, mesmo tom da referência e mesmo instrumento no par)
  for (let i = 0; i < 4; i++) {
    const alvo = alvos[i % alvos.length];
    const outro: TipoIntervalo = alvo === 'TERCA_MAIOR' ? 'QUINTA_JUSTA' : 'TERCA_MAIOR';

    const ref = pegarAleatorio(REFERENCIAS_MP3[alvo]);
    const instrumento = pegarAleatorio(INSTRUMENTOS_DISPONIVEIS);

    const srcCorreto = AMOSTRAS_MP3[instrumento][alvo][ref.tom];
    const srcDistrator = AMOSTRAS_MP3[instrumento][outro][ref.tom];
    const corretoEmA = Math.random() < 0.5;

    exerciciosBrutos.push({
      stage: 1,
      intervaloLabel: `${LABEL_INTERVALO[alvo]} (tom ${ref.tom})`,
      musicaReferencia: MUSICA_REFERENCIA[alvo],
      instrucao: `Qual dos dois sons é ${LABEL_INTERVALO[alvo].toLowerCase()}, como na referência?`,
      referenceAudio: {
        rotulo: `1. Referência • ${LABEL_INTERVALO[alvo]}`,
        src: ref.src,
      },
      somA: {
        rotulo: 'Som 01',
        src: corretoEmA ? srcCorreto : srcDistrator,
      },
      somB: {
        rotulo: 'Som 02',
        src: corretoEmA ? srcDistrator : srcCorreto,
      },
      correctAnswer: corretoEmA ? 'A' : 'B',
    });
  }

  // 2. Caso IGUAL (1 questão, mesmo intervalo, tom e instrumento)
  const alvoIgual = pegarAleatorio(alvos);
  const refIgual = pegarAleatorio(REFERENCIAS_MP3[alvoIgual]);
  const instrumentoIgual = pegarAleatorio(INSTRUMENTOS_DISPONIVEIS);
  const srcIgual = AMOSTRAS_MP3[instrumentoIgual][alvoIgual][refIgual.tom];

  exerciciosBrutos.push({
    stage: 1,
    intervaloLabel: `${LABEL_INTERVALO[alvoIgual]} (tom ${refIgual.tom})`,
    musicaReferencia: MUSICA_REFERENCIA[alvoIgual],
    instrucao: `Qual dos dois sons é ${LABEL_INTERVALO[alvoIgual].toLowerCase()}, como na referência?`,
    referenceAudio: {
      rotulo: `1. Referência • ${LABEL_INTERVALO[alvoIgual]}`,
      src: refIgual.src,
    },
    somA: { rotulo: 'Som 01', src: srcIgual },
    somB: { rotulo: 'Som 02', src: srcIgual },
    correctAnswer: 'EQUAL',
  });

  const embaralhados = [...exerciciosBrutos].sort(() => Math.random() - 0.5);

  return embaralhados.map((ex, indice) => ({
    ...ex,
    id: `m4-int-e1-${indice + 1}`,
  }));
};

export const exerciciosIntervaloEtapa1: ExercicioIntervalo[] = gerarEtapaUmIntervalos();
