export const VIDAS_MAXIMAS_FREE = 3;
export const DURACAO_BLOQUEIO_MS = 60 * 60 * 1000; // 1 hora

export type TipoPlanoVidas = 'free' | 'pro' | 'tester';

export interface EstadoVidas {
  plano: TipoPlanoVidas;
  vidas: number;
  bloqueadoAte: string | null; // ISO string vinda do banco (ou null)
}

export interface ResultadoAvaliacaoVidas {
  ilimitado: boolean;
  vidasExibidas: number | null; // null quando for ilimitado (exibe ❤️ ∞)
  bloqueado: boolean;
  segundosRestantes: number;
  restaurouPorTempo: boolean;
  vidasAtualizadas: number;
  bloqueadoAteAtualizado: string | null;
}

export function isPlanoIlimitado(plano: TipoPlanoVidas): boolean {
  return plano === 'pro' || plano === 'tester';
}

export function avaliarEstadoVidas(
  estado: EstadoVidas,
  agoraMs: number = Date.now()
): ResultadoAvaliacaoVidas {
  if (isPlanoIlimitado(estado.plano)) {
    return {
      ilimitado: true,
      vidasExibidas: null,
      bloqueado: false,
      segundosRestantes: 0,
      restaurouPorTempo: false,
      vidasAtualizadas: VIDAS_MAXIMAS_FREE,
      bloqueadoAteAtualizado: null,
    };
  }

  if (estado.bloqueadoAte) {
    const ateMs = new Date(estado.bloqueadoAte).getTime();

    if (!Number.isNaN(ateMs) && ateMs > agoraMs) {
      return {
        ilimitado: false,
        vidasExibidas: 0,
        bloqueado: true,
        segundosRestantes: Math.ceil((ateMs - agoraMs) / 1000),
        restaurouPorTempo: false,
        vidasAtualizadas: 0,
        bloqueadoAteAtualizado: estado.bloqueadoAte,
      };
    }

    // Bloqueio de 1 hora expirou -> restaura 3/3
    return {
      ilimitado: false,
      vidasExibidas: VIDAS_MAXIMAS_FREE,
      bloqueado: false,
      segundosRestantes: 0,
      restaurouPorTempo: true,
      vidasAtualizadas: VIDAS_MAXIMAS_FREE,
      bloqueadoAteAtualizado: null,
    };
  }

  const vidasSeguras = Math.max(0, Math.min(VIDAS_MAXIMAS_FREE, estado.vidas));

  return {
    ilimitado: false,
    vidasExibidas: vidasSeguras,
    bloqueado: vidasSeguras === 0,
    segundosRestantes: 0,
    restaurouPorTempo: false,
    vidasAtualizadas: vidasSeguras,
    bloqueadoAteAtualizado: null,
  };
}

export function aplicarErroVida(
  estado: EstadoVidas,
  agoraMs: number = Date.now()
): ResultadoAvaliacaoVidas {
  const atual = avaliarEstadoVidas(estado, agoraMs);

  if (atual.ilimitado || atual.bloqueado) {
    return atual;
  }

  const proximasVidas = Math.max(0, atual.vidasAtualizadas - 1);

  if (proximasVidas === 0) {
    return {
      ilimitado: false,
      vidasExibidas: 0,
      bloqueado: true,
      segundosRestantes: Math.ceil(DURACAO_BLOQUEIO_MS / 1000),
      restaurouPorTempo: false,
      vidasAtualizadas: 0,
      bloqueadoAteAtualizado: new Date(agoraMs + DURACAO_BLOQUEIO_MS).toISOString(),
    };
  }

  return {
    ilimitado: false,
    vidasExibidas: proximasVidas,
    bloqueado: false,
    segundosRestantes: 0,
    restaurouPorTempo: false,
    vidasAtualizadas: proximasVidas,
    bloqueadoAteAtualizado: null,
  };
}
