'use client';

import { useState, useEffect, useCallback } from 'react';

// Função auxiliar interna para definir o total correto de etapas por nó
const obterTotalEtapas = (idNo: string): number => {
  const lower = idNo.toLowerCase();
  // Altura, Duração, Timbre, Intensidade, Densidade, Ritmo, Melodia e Harmonia têm 3 etapas
  if (
    lower.includes('altura') ||
    lower.includes('dura') ||
    lower.includes('timbre') ||
    lower.includes('intensidade') ||
    lower.includes('densidade') ||
    lower.includes('ritmo') ||
    lower.includes('melodia') ||
    lower.includes('harmonia')
  ) {
    return 3;
  }
  return 2;
};

const lerProgressoLocal = (): Record<string, number[]> => {
  if (typeof window === 'undefined') return {};

  const mapa: Record<string, number[]> = {};
  const prefixo = 'anticifras_etapas_concluidas_';

  for (let i = 0; i < window.localStorage.length; i += 1) {
    const chave = window.localStorage.key(i);
    if (!chave || !chave.startsWith(prefixo)) continue;

    const sufixo = chave.slice(prefixo.length);
    const partes = sufixo.split('_');
    const noId = (partes.slice(1).join('_') || sufixo).toLowerCase();

    try {
      const bruto = JSON.parse(window.localStorage.getItem(chave) || '[]');
      if (!Array.isArray(bruto)) continue;

      const etapas = Array.from(
        new Set(
          bruto
            .map((item) =>
              typeof item === 'object' && item !== null
                ? Number((item as { etapa?: unknown; numero?: unknown }).etapa ?? (item as { numero?: unknown }).numero)
                : Number(item)
            )
            .filter((n) => !Number.isNaN(n) && n > 0)
        )
      ).sort((a, b) => a - b);

      if (etapas.length > 0) {
        mapa[noId] = Array.from(new Set([...(mapa[noId] || []), ...etapas])).sort((a, b) => a - b);
      }
    } catch {
      // ignora chave malformada no localStorage
    }
  }

  return mapa;
};

export function useProgressoMundo() {
  const [progressoNos, setProgressoNos] = useState<Record<string, number[]>>({});

  const sincronizar = useCallback(() => {
    setProgressoNos(lerProgressoLocal());
  }, []);

  useEffect(() => {
    sincronizar();

    window.addEventListener('anticifras:progress-updated', sincronizar);
    window.addEventListener('storage', sincronizar);

    return () => {
      window.removeEventListener('anticifras:progress-updated', sincronizar);
      window.removeEventListener('storage', sincronizar);
    };
  }, [sincronizar]);

  const registrarConclusaoEtapaEspecifica = (noId: string, numeroEtapa: number | string) => {
    const chave = noId.toLowerCase();
    const etapaNum = Number(numeroEtapa);

    if (Number.isNaN(etapaNum)) return;

    setProgressoNos((anterior) => {
      const etapasAtuais = anterior[chave] || [];

      if (!etapasAtuais.includes(etapaNum)) {
        const novasEtapas = Array.from(new Set([...etapasAtuais, etapaNum])).sort((a, b) => a - b);
        return { ...anterior, [chave]: novasEtapas };
      }
      return anterior;
    });
  };

  const obterTextoProgresso = (noId: string, totalEtapasOverride?: number) => {
    const chave = noId.toLowerCase();
    const totalEtapas = totalEtapasOverride !== undefined ? totalEtapasOverride : obterTotalEtapas(chave);
    const etapasConcluidas = progressoNos[chave] || [];
    const qtd = Math.min(etapasConcluidas.length, totalEtapas);
    return `${qtd}/${totalEtapas}`;
  };

  return {
    progressoNos,
    registrarConclusaoEtapaEspecifica,
    obterTextoProgresso,
  };
}
