'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ResultadoAvaliacaoVidas } from '@/lib/vidas';

const ESTADO_INICIAL: ResultadoAvaliacaoVidas = {
  ilimitado: false,
  vidasExibidas: 3,
  bloqueado: false,
  segundosRestantes: 0,
  restaurouPorTempo: false,
  vidasAtualizadas: 3,
  bloqueadoAteAtualizado: null,
};

export function useVidas() {
  const [estado, setEstado] = useState<ResultadoAvaliacaoVidas>(ESTADO_INICIAL);
  const [carregando, setCarregando] = useState(true);
  const [enviandoErro, setEnviandoErro] = useState(false);
  const enviandoErroRef = useRef(false);

  const buscarEstado = useCallback(async () => {
    try {
      const res = await fetch('/api/vidas', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as ResultadoAvaliacaoVidas;
      setEstado(data);
    } finally {
      setCarregando(false);
    }
  }, []);

  const enviarAcao = useCallback(async (action: 'error' | 'sync') => {
    const res = await fetch('/api/vidas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as ResultadoAvaliacaoVidas;
    setEstado(data);
    return data;
  }, []);

  const registrarErro = useCallback(async () => {
    if (enviandoErroRef.current) return null;
    enviandoErroRef.current = true;
    setEnviandoErro(true);
    try {
      return await enviarAcao('error');
    } finally {
      enviandoErroRef.current = false;
      setEnviandoErro(false);
    }
  }, [enviarAcao]);

  const sincronizar = useCallback(async () => {
    return enviarAcao('sync');
  }, [enviarAcao]);

  useEffect(() => {
    void buscarEstado();
  }, [buscarEstado]);

  useEffect(() => {
    if (!estado.bloqueado || estado.segundosRestantes <= 0) return;

    const timer = window.setInterval(() => {
      setEstado((prev) => {
        if (!prev.bloqueado) return prev;
        if (prev.segundosRestantes <= 1) {
          void sincronizar();
          return { ...prev, segundosRestantes: 0 };
        }
        return { ...prev, segundosRestantes: prev.segundosRestantes - 1 };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [estado.bloqueado, estado.segundosRestantes, sincronizar]);

  const textoVidas = estado.ilimitado
    ? '❤️ ∞'
    : `❤️ ${estado.vidasExibidas ?? 0}/3`;

  return {
    ...estado,
    textoVidas,
    carregando,
    enviandoErro,
    registrarErro,
    sincronizar,
    recarregar: buscarEstado,
  };
}
