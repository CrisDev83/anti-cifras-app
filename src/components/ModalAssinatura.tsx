"use client";

import { useState } from "react";

interface ModalAssinaturaProps {
  isOpen: boolean;
  onClose: () => void;
  motivo?: "bloqueio" | "no-pago" | "cabecalho";
}

export default function ModalAssinatura({
  isOpen,
  onClose,
  motivo = "cabecalho",
}: ModalAssinaturaProps) {
  const [mostrarPix, setMostrarPix] = useState(false);
  const [copiado, setCopiado] = useState(false);

  if (!isOpen) return null;

  const chavePixExemplo = "apoio@anticifras.exemplo"; // Troque pela sua chave real no deploy

  const titulo = mostrarPix ? "Apoio via Pix" : "Anti-Cifras Pro";

  const subtitulo = mostrarPix
    ? "Contribuição voluntária para ajudar a manter o projeto no ar."
    : motivo === "bloqueio"
      ? "Você atingiu o limite de vidas novamente. Desbloqueie vidas ilimitadas para treinar sem esperar!"
      : motivo === "no-pago"
        ? "Este conteúdo faz parte do plano anual do Anti-Cifras."
        : "Menos da metade da Netflix — apoie o projeto e mantenha o app no ar.";

  const copiarPix = async () => {
    try {
      await navigator.clipboard.writeText(chavePixExemplo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-outline-variant bg-surface-container p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-syne text-2xl font-bold text-primary">
              {titulo}
            </h2>
            <p className="mt-1 text-sm text-on-surface-variant">{subtitulo}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-lg px-2 py-1 text-sm text-on-surface-variant transition hover:bg-surface-container-low hover:text-on-surface cursor-pointer"
          >
            ✕
          </button>
        </div>

        {!mostrarPix ? (
          <>
            <ul className="mt-6 space-y-2.5 text-sm text-on-surface">
              <li className="flex items-center gap-2">
                <span className="text-primary">✓</span> Vidas ilimitadas (sem espera de 1 hora)
              </li>
              <li className="flex items-center gap-2">
                <span className="text-primary">✓</span> Acesso a todos os mundos e etapas
              </li>
              <li className="flex items-center gap-2">
                <span className="text-primary">✓</span> Ranking e histórico completo de ofensiva
              </li>
            </ul>

            <div className="mt-6 rounded-xl border border-outline-variant bg-surface-container-low p-4 text-center">
              <p className="text-xs uppercase tracking-wider text-on-surface-variant">
                Plano Anual • Menos da metade da Netflix
              </p>
              <p className="mt-1 font-syne text-3xl font-bold text-primary">
                R$ 10,83
                <span className="text-sm font-normal text-on-surface-variant"> /mês</span>
              </p>
              <p className="mt-1 text-xs text-on-surface">
                Total de <span className="font-semibold">R$ 129,90/ano</span> • até 12x no cartão
              </p>
              <p className="mt-1.5 text-[11px] text-on-surface-variant/80">
                Renovação anual automática. Doação via Pix não ativa o Pro.
              </p>
            </div>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => alert("Checkout anual (R$ 129,90 em até 12x) será conectado no deploy!")}
                className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-on-primary transition hover:bg-primary-container cursor-pointer"
              >
                Assinar plano anual
              </button>

              <button
                type="button"
                onClick={() => setMostrarPix(true)}
                className="w-full rounded-xl border border-primary/50 bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary transition hover:bg-primary/20 cursor-pointer"
              >
                Não quero assinar, mas quero ajudar o projeto.
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-xl border border-outline-variant px-4 py-2.5 text-sm font-medium text-on-surface-variant transition hover:bg-surface-container-low hover:text-on-surface cursor-pointer"
              >
                Continuar no gratuito
              </button>
            </div>
          </>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="rounded-xl border border-outline-variant bg-surface-container-low p-4 text-center">
              <p className="text-xs uppercase tracking-wider text-on-surface-variant">
                Doação livre • Economia colaborativa
              </p>
              <p className="mt-1 text-[11px] text-on-surface-variant/80">
                Apoio voluntário ao projeto — não libera o Pro nem vidas ilimitadas.
              </p>
              <div className="mx-auto mt-3 flex h-40 w-40 items-center justify-center rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest text-xs text-on-surface-variant">
                QR Code Pix aqui
              </div>
              <p className="mt-3 break-all text-xs text-on-surface">
                Chave: <span className="font-mono text-primary">{chavePixExemplo}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={copiarPix}
              className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-on-primary transition hover:bg-primary-container cursor-pointer"
            >
              {copiado ? "Chave Pix copiada!" : "Copiar chave Pix"}
            </button>

            <button
              type="button"
              onClick={() => setMostrarPix(false)}
              className="w-full rounded-xl border border-outline-variant px-4 py-2.5 text-sm font-medium text-on-surface-variant transition hover:bg-surface-container-low hover:text-on-surface cursor-pointer"
            >
              Voltar para o plano anual
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
