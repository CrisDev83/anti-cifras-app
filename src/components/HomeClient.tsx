'use client';

import React, { useState, useMemo } from 'react';
import { Cabecalho } from '@/components/Cabecalho';
import { BarraLateral } from '@/components/BarraLateral';
import { PrincipalMundo } from '@/components/PrincipalMundo';
import { ConstelacaoNeural } from '@/components/ConstelacaoNeural';
import { PainelExercicio } from '@/components/PainelExercicio';
import { PainelIntervalo } from '@/components/PainelIntervalo';
import { PainelAfinador } from '@/components/PainelAfinador';
import { RankingsView } from '@/components/RankingsView';
import { ConfiguracoesView } from '@/components/ConfiguracoesView';
import { BotaoWhatsAppPro } from '@/components/BotaoWhatsAppPro';
import ModalAssinatura from '@/components/ModalAssinatura';
import { nosMundo1 } from '@/data/mundo1';
import { nosMundo2 } from '@/data/mundo2';
import { nosMundo3 } from '@/data/mundo3';
import { nosMundo4 } from '@/data/mundo4';
import { nosMundo5 } from '@/data/mundo5';
import { useProgressoMundo } from '@/hooks/useProgressoMundo';
import { ModoAcesso, podeAcessarNo } from '@/lib/acesso';

export function HomeClient({
  planoSessao = 'free',
}: {
  planoSessao?: 'free' | 'pro';
}) {
  const [mundoAtual, setMundoAtual] = useState<'mundo1' | 'mundo2' | 'mundo3' | 'mundo4' | 'mundo5'>('mundo1');
  const [noAtivo, setNoAtivo] = useState<string>('altura');
  const [vistaAtual, setVistaAtual] = useState<'treino' | 'afinador' | 'rankings' | 'configuracoes'>('treino');
  const [modalAssinaturaAberto, setModalAssinaturaAberto] = useState(false);
  const [motivoModal, setMotivoModal] = useState<'cabecalho' | 'no-pago'>('cabecalho');

  const modoAcesso: ModoAcesso = planoSessao === 'pro' ? 'pro' : 'gratuito';
  const isPro = modoAcesso === 'pro';

  const { progressoNos, registrarConclusaoEtapaEspecifica, obterTextoProgresso } = useProgressoMundo();

  const nosBrutos =
    mundoAtual === 'mundo1' ? nosMundo1 :
    mundoAtual === 'mundo2' ? nosMundo2 :
    mundoAtual === 'mundo3' ? nosMundo3 :
    mundoAtual === 'mundo4' ? nosMundo4 :
    nosMundo5;

  const nosAtuais = useMemo(() => {
    return nosBrutos.map(no => {
      const idLower = (no.id || '').toLowerCase();
      const isTresEtapasMundo1 =
        mundoAtual === 'mundo1' &&
        ['altura', 'duracao', 'timbre', 'intensidade', 'densidade'].includes(idLower);
      const totalEtapasDoNo =
        (no as any).totalEtapas ?? (isTresEtapasMundo1 ? 3 : 2);

      return {
        ...no,
        progresso: obterTextoProgresso(idLower, totalEtapasDoNo),
        bloqueado: !podeAcessarNo(mundoAtual, idLower, modoAcesso),
      };
    });
  }, [nosBrutos, mundoAtual, progressoNos, obterTextoProgresso, modoAcesso]);

  const aoSelecionarMundo = (mundo: 'mundo1' | 'mundo2' | 'mundo3' | 'mundo4' | 'mundo5') => {
    setMundoAtual(mundo);
    setVistaAtual('treino');
    if (mundo === 'mundo1') {
      setNoAtivo('altura');
    } else if (mundo === 'mundo2') {
      setNoAtivo('ritmo');
    } else if (mundo === 'mundo3') {
      setNoAtivo('pulsacao');
    } else if (mundo === 'mundo4') {
      setNoAtivo('intervalos');
    } else {
      setNoAtivo('triades');
    }
  };

  const handleSelecionarNo = (noId: string) => {
    if (!podeAcessarNo(mundoAtual, noId, modoAcesso)) {
      setMotivoModal('no-pago');
      setModalAssinaturaAberto(true);
      return;
    }
    setNoAtivo(noId);
  };

  const eIntervaloMundo4 = mundoAtual === 'mundo4' && noAtivo.toLowerCase().includes('intervalo');

  return (
    <div className="bg-surface-container-lowest text-on-surface antialiased min-h-screen selection:bg-primary-container selection:text-on-primary-container bg-grid-telemetry flex flex-col font-body-md overflow-x-hidden">
      <Cabecalho mundoAtual={mundoAtual} vistaAtual={vistaAtual} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto relative">
        <BarraLateral
          mundoAtual={mundoAtual}
          aoSelecionarMundo={aoSelecionarMundo}
          vistaAtual={vistaAtual}
          aoSelecionarVista={setVistaAtual}
        />

        <main className="flex-1 p-4 md:p-6 lg:p-8 flex flex-col gap-6 lg:gap-8">
          {vistaAtual === 'treino' ? (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8 items-start">
              <section className="xl:col-span-7 flex flex-col gap-6">
                <PrincipalMundo mundoAtual={mundoAtual} />
                <ConstelacaoNeural
                  noAtivo={noAtivo}
                  aoSelecionarNo={handleSelecionarNo}
                  nos={nosAtuais}
                />
              </section>

              <div className="xl:col-span-5 w-full">
                {eIntervaloMundo4 ? (
                  <PainelIntervalo
                    noAtivo={noAtivo as any}
                    mundoAtual={mundoAtual}
                    modoAcesso={modoAcesso}
                    aoBloquearEtapa={() => {
                      setMotivoModal('no-pago');
                      setModalAssinaturaAberto(true);
                    }}
                    aoConcluirEtapa={(noId, etapa) => {
                      console.log('[HOME] Registando conclusão de etapa via PainelIntervalo:', { noId, etapa });
                      registrarConclusaoEtapaEspecifica(noId, etapa);
                    }}
                  />
                ) : mundoAtual === 'mundo4' || mundoAtual === 'mundo5' ? (
                  <div className="w-full bg-surface-container/70 border border-outline-variant/40 rounded-xl p-8 text-center flex flex-col items-center justify-center gap-4 min-h-[400px]">
                    <div className="w-14 h-14 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-primary text-2xl">
                      🚧
                    </div>
                    <div className="flex flex-col gap-1">
                      <h2 className="text-title-md font-bold text-on-surface">Módulo em Construção</h2>
                      <p className="text-body-sm text-on-surface-variant max-w-sm">
                        Os exercícios interativos para este mundo estão a ser arquitetados. Podes explorar os nós na constelação e voltar em breve!
                      </p>
                    </div>
                  </div>
                ) : (
                  <PainelExercicio
                    noAtivo={noAtivo as any}
                    mundoAtual={mundoAtual}
                    aoConcluirEtapa={(noId, etapa) => {
                      console.log('[HOME] Registando conclusão de etapa via Painel:', { noId, etapa });
                      registrarConclusaoEtapaEspecifica(noId, etapa);
                    }}
                  />
                )}
              </div>
            </div>
          ) : vistaAtual === 'rankings' ? (
            <div className="w-full max-w-4xl mx-auto">
              <RankingsView
                xpUsuario={250}
                ofensivaUsuario={5}
                isPro={isPro}
                onAbrirAssinatura={() => {
                  setMotivoModal('cabecalho');
                  setModalAssinaturaAberto(true);
                }}
              />
            </div>
          ) : vistaAtual === 'configuracoes' ? (
            <div className="w-full max-w-3xl mx-auto">
              <ConfiguracoesView
                isPro={isPro}
                onAbrirAssinatura={() => {
                  setMotivoModal('cabecalho');
                  setModalAssinaturaAberto(true);
                }}
                onResetarProgressoLocal={() => {
                  Object.keys(localStorage)
                    .filter((k) => k.startsWith('anticifras'))
                    .forEach((k) => localStorage.removeItem(k));
                }}
              />
            </div>
          ) : (
            <div className="w-full max-w-3xl mx-auto">
              <PainelAfinador />
            </div>
          )}
        </main>
      </div>

      <ModalAssinatura
        isOpen={modalAssinaturaAberto}
        onClose={() => setModalAssinaturaAberto(false)}
        motivo={motivoModal}
      />

      <BotaoWhatsAppPro
        plano={modoAcesso}
        numeroWhatsApp={process.env.NEXT_PUBLIC_WHATSAPP_SUPORTE}
      />
    </div>
  );
}
