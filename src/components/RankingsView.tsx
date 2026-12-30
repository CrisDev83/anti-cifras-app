"use client";

import { useState } from "react";

export interface EntradaRanking {
  id: string;
  nome: string;
  xp: number;
  ofensivaDias: number;
  nivel: string;
  isPro?: boolean;
  isAtual?: boolean;
}

interface RankingsViewProps {
  xpUsuario?: number;
  ofensivaUsuario?: number;
  isPro?: boolean;
  onAbrirAssinatura?: () => void;
}

const RANKING_MOCK: EntradaRanking[] = [
  { id: "1", nome: "Marina S.", xp: 1420, ofensivaDias: 21, nivel: "Mundo 4", isPro: true },
  { id: "2", nome: "Rafael T.", xp: 1180, ofensivaDias: 14, nivel: "Mundo 3", isPro: true },
  { id: "3", nome: "Camila R.", xp: 940, ofensivaDias: 11, nivel: "Mundo 3" },
  { id: "4", nome: "Lucas M.", xp: 610, ofensivaDias: 7, nivel: "Mundo 2" },
  { id: "5", nome: "Beatriz F.", xp: 390, ofensivaDias: 4, nivel: "Mundo 1" },
];

export function RankingsView({
  xpUsuario = 250,
  ofensivaUsuario = 5,
  isPro = false,
  onAbrirAssinatura,
}: RankingsViewProps) {
  const [criterio, setCriterio] = useState<"xp" | "ofensiva">("xp");

  const entradas: EntradaRanking[] = [
    ...RANKING_MOCK,
    {
      id: "atual",
      nome: "Você",
      xp: xpUsuario,
      ofensivaDias: ofensivaUsuario,
      nivel: "Mundo 1",
      isPro,
      isAtual: true,
    },
  ].sort((a, b) =>
    criterio === "xp" ? b.xp - a.xp : b.ofensivaDias - a.ofensivaDias
  );

  const medalha = (pos: number) => {
    if (pos === 0) return "🥇";
    if (pos === 1) return "🥈";
    if (pos === 2) return "🥉";
    return `#${pos + 1}`;
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-block rounded border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-primary">
            Temporada • MVP Local
          </span>
          <h1 className="mt-2 font-syne text-2xl font-bold text-on-surface">
            Rankings
          </h1>
          <p className="text-sm text-on-surface-variant">
            Comparativo de consistência auditiva. Dados reais entram quando ligarmos o PostgreSQL.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-outline-variant/40 bg-surface-container p-1">
          <button
            type="button"
            onClick={() => setCriterio("xp")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              criterio === "xp"
                ? "bg-primary text-on-primary"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Por XP
          </button>
          <button
            type="button"
            onClick={() => setCriterio("ofensiva")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              criterio === "ofensiva"
                ? "bg-primary text-on-primary"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Por Ofensiva
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-outline-variant/40 bg-surface-container">
        <div className="divide-y divide-outline-variant/20">
          {entradas.map((item, idx) => (
            <div
              key={item.id}
              className={`flex items-center justify-between gap-4 px-4 py-3.5 sm:px-6 ${
                item.isAtual ? "bg-primary/10" : "hover:bg-surface-container-low/60"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <span className="w-8 text-center font-mono text-sm font-bold text-on-surface-variant">
                  {medalha(idx)}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-on-surface">
                      {item.nome}
                    </span>
                    {item.isPro && (
                      <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-primary">
                        Pro
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-on-surface-variant">{item.nivel}</span>
                </div>
              </div>

              <div className="text-right font-mono">
                <div className="text-sm font-bold text-primary">
                  {criterio === "xp" ? `${item.xp} XP` : `🔥 ${item.ofensivaDias} dias`}
                </div>
                <div className="text-[11px] text-on-surface-variant">
                  {criterio === "xp" ? `🔥 ${item.ofensivaDias} dias` : `${item.xp} XP`}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {!isPro && onAbrirAssinatura && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-primary/30 bg-surface-container-low p-4 sm:flex-row sm:items-center">
          <div className="text-xs text-on-surface-variant">
            <span className="font-semibold text-on-surface">Histórico completo e selo Pro:</span>{" "}
            no MVP você vê uma prévia local; no plano anual o ranking sincroniza por conta.
          </div>
          <button
            type="button"
            onClick={onAbrirAssinatura}
            className="shrink-0 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-on-primary transition hover:bg-primary-container cursor-pointer"
          >
            Conhecer o Pro
          </button>
        </div>
      )}
    </section>
  );
}
