declare module 'soundfont-player' {
  export interface Player {
    play(
      note: string | number,
      time?: number,
      options?: {
        gain?: number;
        attack?: number;
        decay?: number;
        sustain?: number;
        release?: number;
        duration?: number;
        loop?: boolean;
      }
    ): { stop: (when?: number) => void };
    stop(when?: number): void;
  }

  export function instrument(
    ctx: AudioContext,
    name: string,
    options?: {
      soundfont?: 'FluidR3_GM' | 'MusyngKite';
      format?: 'mp3' | 'ogg';
      notes?: Array<string | number>;
    }
  ): Promise<Player>;
}
