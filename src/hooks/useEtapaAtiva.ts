import { useState, useEffect } from 'react';

export function useEtapaAtiva(noAtivo: string, mundoAtual?: 'mundo1' | 'mundo2' | 'mundo3' | 'mundo4') {
  // Estado para a etapa selecionada (E1, E2 ou E3)
  const [etapaSelecionada, setEtapaSelecionada] = useState<number>(1);

  // Redefine para a Etapa 1 sempre que o mundo ou o nó ativo mudar
  useEffect(() => {
    setEtapaSelecionada(1);
  }, [mundoAtual, noAtivo]);

  return {
    etapaSelecionada,
    setEtapaSelecionada,
  };
}
