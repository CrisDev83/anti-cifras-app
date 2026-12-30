import Soundfont, { type Player } from 'soundfont-player';

// Referências globais de controlo de áudio para evitar sobreposições
let currentAudio: HTMLAudioElement | null = null;
let currentAudioSrc: string | null = null;
let currentVolume: number = 1.0;

// Estado global para reprodução via soundfont-player (evita sobreposição e SSR)
let soundfontCtx: AudioContext | null = null;
let activeSoundfontHandles: Array<{ stop: (when?: number) => void }> = [];
let activeSoundfontTimers: number[] = [];
let currentSoundfontKey: string | null = null;
const soundfontCache = new Map<string, Promise<Player>>();

const NOTAS_MIDI_BASE: Record<string, number> = {
  C: 60,
  'C#': 61,
  DB: 61,
  D: 62,
  'D#': 63,
  EB: 63,
  E: 64,
  F: 65,
  'F#': 66,
  GB: 66,
  G: 67,
  'G#': 68,
  AB: 68,
  A: 69,
  'A#': 70,
  BB: 70,
  B: 71,
};

const INSTRUMENTOS_SOUNDFONT: Record<string, string> = {
  violao: 'acoustic_guitar_nylon',
  guitarra: 'acoustic_guitar_nylon',
  acoustic_guitar_nylon: 'acoustic_guitar_nylon',
  piano: 'acoustic_grand_piano',
  acoustic_grand_piano: 'acoustic_grand_piano',
  cordas: 'string_ensemble_1',
  string_ensemble_1: 'string_ensemble_1',
  violino: 'violin',
  violin: 'violin',
  viola: 'viola',
  sax: 'alto_sax',
  alto_sax: 'alto_sax',
  trompete: 'trumpet',
  trumpet: 'trumpet',
};

const GANHO_POR_INSTRUMENTO: Record<string, number> = {
  acoustic_guitar_nylon: 2.3,
  string_ensemble_1: 2.2,
  violin: 2.1,
  viola: 2.1,
  alto_sax: 1.9,
  acoustic_grand_piano: 1.8,
  trumpet: 1.7,
};

function obterContextoSoundfont(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  if (!soundfontCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    soundfontCtx = new AudioCtx();
  }

  if (soundfontCtx.state === 'suspended') {
    void soundfontCtx.resume();
  }

  return soundfontCtx;
}

function stopSoundfontAudio() {
  for (const timerId of activeSoundfontTimers) {
    window.clearTimeout(timerId);
  }
  activeSoundfontTimers = [];

  for (const handle of activeSoundfontHandles) {
    try {
      handle.stop();
    } catch {
      // ignora handle já encerrado
    }
  }
  activeSoundfontHandles = [];
  currentSoundfontKey = null;
}

function carregarInstrumentoSoundfont(nomeInstrumento: string): Promise<Player> {
  const existente = soundfontCache.get(nomeInstrumento);
  if (existente) return existente;

  const promessa = (async () => {
    const ctx = obterContextoSoundfont();
    if (!ctx) {
      throw new Error('AudioContext indisponível no ambiente atual.');
    }
    return Soundfont.instrument(ctx, nomeInstrumento, {
      soundfont: 'MusyngKite',
      format: 'mp3',
    });
  })().catch((err) => {
    soundfontCache.delete(nomeInstrumento);
    throw err;
  });

  soundfontCache.set(nomeInstrumento, promessa);
  return promessa;
}

function parsearSpecSoundfont(audioSrc: string) {
  // Formato esperado: sf:<instrumento>:<tom>:<semitons>[:<modo>]
  // Exemplo: sf:violao:C:4:ascendente
  const partes = audioSrc.split(':');
  const apelido = (partes[1] || 'violao').toLowerCase();
  const instrumento = INSTRUMENTOS_SOUNDFONT[apelido] || 'acoustic_grand_piano';
  const tomRaw = (partes[2] || 'C').toUpperCase();
  const semitons = Number(partes[3] ?? 4);
  const modo = (partes[4] || 'ascendente').toLowerCase();

  const raizMidi = NOTAS_MIDI_BASE[tomRaw] ?? 60;
  const alvoMidi = raizMidi + (Number.isFinite(semitons) ? semitons : 4);

  return { instrumento, raizMidi, alvoMidi, modo };
}

async function tocarIntervaloSoundfont(audioSrc: string, volume: number) {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
    currentAudioSrc = null;
    currentVolume = 1.0;
  }

  if (currentSoundfontKey === audioSrc && activeSoundfontHandles.length > 0) {
    stopSoundfontAudio();
    return;
  }

  stopSoundfontAudio();
  currentSoundfontKey = audioSrc;

  const { instrumento, raizMidi, alvoMidi, modo } = parsearSpecSoundfont(audioSrc);

  try {
    let player: Player;
    try {
      player = await carregarInstrumentoSoundfont(instrumento);
    } catch {
      if (instrumento === 'acoustic_grand_piano') {
        throw new Error('Falha ao carregar fallback acoustic_grand_piano.');
      }
      player = await carregarInstrumentoSoundfont('acoustic_grand_piano');
    }

    if (currentSoundfontKey !== audioSrc) return;

    const ctx = obterContextoSoundfont();
    if (ctx && ctx.state === 'suspended') {
      await ctx.resume();
    }

    const multiplicador = GANHO_POR_INSTRUMENTO[instrumento] ?? 1.9;
    const ganho = Math.max(0.05, Math.min(2.8, volume * multiplicador));

    if (modo === 'harmonico') {
      const h1 = player.play(raizMidi, undefined, { gain: ganho, duration: 1.5 });
      const h2 = player.play(alvoMidi, undefined, { gain: ganho, duration: 1.5 });
      activeSoundfontHandles.push(h1, h2);
      return;
    }

    const primeiraNota = modo === 'descendente' ? alvoMidi : raizMidi;
    const segundaNota = modo === 'descendente' ? raizMidi : alvoMidi;

    const h1 = player.play(primeiraNota, undefined, { gain: ganho, duration: 0.9 });
    activeSoundfontHandles.push(h1);

    const timerId = window.setTimeout(() => {
      if (currentSoundfontKey !== audioSrc) return;
      const h2 = player.play(segundaNota, undefined, { gain: ganho, duration: 1.3 });
      activeSoundfontHandles.push(h2);
    }, 520);

    activeSoundfontTimers.push(timerId);
  } catch (err) {
    console.error('Erro ao reproduzir intervalo via soundfont-player:', err, 'Spec:', audioSrc);
    if (currentSoundfontKey === audioSrc) {
      currentSoundfontKey = null;
    }
  }
}

export function playSound(soundObj: any) {
  if (!soundObj) return;

  // Extrai o caminho do áudio de forma flexível (suporta src, fonte, file, audio ou string direta)
  const audioSrc = typeof soundObj === 'string' 
    ? soundObj 
    : (soundObj.src || soundObj.fonte || soundObj.file || soundObj.audio);

  // Extrai o volume caso venha definido no objeto (padrão 1.0)
  const volume = (typeof soundObj === 'object' && soundObj !== null && soundObj.volume !== undefined) 
    ? soundObj.volume 
    : 1.0;

  // Ponte para instrumentos reais via soundfont-player (ex.: sf:violao:C:4:ascendente)
  if (typeof audioSrc === 'string' && audioSrc.startsWith('sf:')) {
    void tocarIntervaloSoundfont(audioSrc, volume);
    return;
  }

  // Se encontrou um caminho de áudio válido
  if (audioSrc) {
    stopSoundfontAudio();

    if (currentAudio) {
      // Compara tanto o src quanto o volume para permitir alternar entre sons com o mesmo ficheiro mas volumes diferentes
      if (currentAudioSrc === audioSrc && currentVolume === volume) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        currentAudio = null;
        currentAudioSrc = null;
        currentVolume = 1.0;
        return;
      }
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
      currentAudioSrc = null;
    }

    const audio = new Audio(audioSrc);
    audio.volume = volume;
    currentAudio = audio;
    currentAudioSrc = audioSrc;
    currentVolume = volume;

    audio.play().catch(err => {
      console.error("Erro ao reproduzir o ficheiro de áudio:", err, "Caminho tentado:", audioSrc);
    });

    audio.onended = () => {
      if (currentAudio === audio) {
        currentAudio = null;
        currentAudioSrc = null;
        currentVolume = 1.0;
      }
    };
    return;
  }

  // Caso contrário, usa a síntese por frequência (Web Audio API) como fallback
  stopSoundfontAudio();

  const frequency = soundObj.freq || 440;
  const duration = soundObj.duration || 1.0;
  
  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
  osc.type = 'sine';

  const now = audioCtx.currentTime;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.2, now + 0.05);
  gain.gain.setValueAtTime(0.2, now + duration - 0.1);
  gain.gain.linearRampToValueAtTime(0, now + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

// Função utilitária para parar qualquer som ativo (útil ao mudar de exercício ou etapa)
export function stopCurrentAudio() {
  stopSoundfontAudio();

  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
    currentAudioSrc = null;
    currentVolume = 1.0;
  }
}
