import { ExercicioIntervalo } from './types';

type TipoIntervalo = 'TERCA_MAIOR' | 'QUINTA_JUSTA';
type InstrumentoSf =
  | 'violao'
  | 'guitarra'
  | 'piano'
  | 'cordas'
  | 'violino'
  | 'sax'
  | 'trompete';
type ModoSf = 'ascendente' | 'descendente' | 'harmonico';

const SEMITONS_POR_INTERVALO: Record<TipoIntervalo, 4 | 7> = {
  TERCA_MAIOR: 4,
  QUINTA_JUSTA: 7,
};

const LABEL_INTERVALO: Record<TipoIntervalo, string> = {
  TERCA_MAIOR: 'Terça Maior',
  QUINTA_JUSTA: 'Quinta Justa',
};

const MUSICA_REFERENCIA: Record<TipoIntervalo, string> = {
  TERCA_MAIOR: 'Eu sei que vou te amar',
  QUINTA_JUSTA: 'Tema de abertura clássico',
};

const REFERENCIAS_MP3: Record<TipoIntervalo, Array<{ tom: string; src: string }>> = {
  TERCA_MAIOR: [
    { tom: 'C', src: '/audio/intervalo/etapa1/ref-terca-maior-c.mp3' },
    { tom: 'G', src: '/audio/intervalo/etapa1/ref-terca-maior-g.mp3' },
    { tom: 'D', src: '/audio/intervalo/etapa1/ref-terca-maior-d.mp3' },
  ],
  QUINTA_JUSTA: [
    { tom: 'C', src: '/audio/intervalo/etapa1/ref-quinta-justa-c.mp3' },
    { tom: 'G', src: '/audio/intervalo/etapa1/ref-quinta-justa-g.mp3' },
    { tom: 'D', src: '/audio/intervalo/etapa1/ref-quinta-justa-d.mp3' },
  ],
};

const TONS_DISPONIVEIS = ['C', 'D', 'E', 'F', 'G', 'A'];
const INSTRUMENTOS_DISPONIVEIS: InstrumentoSf[] = [
  'violao',
  'guitarra',
  'piano',
  'cordas',
  'violino',
  'sax',
  'trompete',
];

function pegarAleatorio<T>(lista: T[]): T {
  return lista[Math.floor(Math.random() * lista.length)];
}

function criarSrcSf(
  instrumento: InstrumentoSf,
  tom: string,
  intervalo: TipoIntervalo,
  modo: ModoSf = 'ascendente'
): string {
  const semitons = SEMITONS_POR_INTERVALO[intervalo];
  return `sf:${instrumento}:${tom}:${semitons}:${modo}`;
}

export const gerarEtapaUmIntervalos = (): ExercicioIntervalo[] => {
  const alvos: TipoIntervalo[] = ['TERCA_MAIOR', 'QUINTA_JUSTA'];
  const exerciciosBrutos: Omit<ExercicioIntervalo, 'id'>[] = [];

  // 1. Contraste obrigatório: 3ª Maior vs. 5ª Justa SEMPRE na mesma tonalidade
  for (const alvo of alvos) {
    const outro: TipoIntervalo = alvo === 'TERCA_MAIOR' ? 'QUINTA_JUSTA' : 'TERCA_MAIOR';

    const ref = pegarAleatorio(REFERENCIAS_MP3[alvo]);
    const tomComparacao = pegarAleatorio(TONS_DISPONIVEIS);
    const instrumento = pegarAleatorio(INSTRUMENTOS_DISPONIVEIS);
    const modo: ModoSf = pegarAleatorio(['ascendente', 'harmonico']);

    const srcCorreto = criarSrcSf(instrumento, tomComparacao, alvo, modo);
    const srcDistrator = criarSrcSf(instrumento, tomComparacao, outro, modo);
    const corretoEmA = Math.random() < 0.5;

    exerciciosBrutos.push({
      stage: 1,
      intervaloLabel: `${LABEL_INTERVALO[alvo]} (tom ${tomComparacao})`,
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

  // 2. Caso IGUAL: ambos com o mesmo intervalo e mesma tonalidade
  const alvoIgual = pegarAleatorio(alvos);
  const refIgual = pegarAleatorio(REFERENCIAS_MP3[alvoIgual]);
  const tomIgual = pegarAleatorio(TONS_DISPONIVEIS);
  const instrumentoIgual = pegarAleatorio(INSTRUMENTOS_DISPONIVEIS);
  const modoIgual: ModoSf = 'ascendente';

  const srcIgual = criarSrcSf(instrumentoIgual, tomIgual, alvoIgual, modoIgual);

  exerciciosBrutos.push({
    stage: 1,
    intervaloLabel: `${LABEL_INTERVALO[alvoIgual]} (tom ${tomIgual})`,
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
