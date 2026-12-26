import { obterRotuloAlvo } from '@/utils/ajudaMundo1';
import { getWorld2TargetLabel } from '@/utils/ajudaMundo2';
import { getWorld3TargetLabel } from '@/utils/ajudaMundo3';

export function calcularRotuloAlvo(
  exercicio: any,
  noAtivo: string,
  etapaSelecionada: number,
  eMundoDois: boolean,
  eMundoTres: boolean = false
) {
  const noLower = noAtivo.toLowerCase();
  const isMundo3 =
    eMundoTres ||
    noLower.includes('pulsacao') ||
    noLower.includes('tempo') ||
    noLower.includes('swing') ||
    noLower.includes('straight');

  const bruto = isMundo3
    ? getWorld3TargetLabel(exercicio, noAtivo)
    : eMundoDois
      ? getWorld2TargetLabel(exercicio, noAtivo)
      : obterRotuloAlvo(exercicio, noAtivo);

  if (noLower.includes('dura') && etapaSelecionada === 3 && typeof bruto === 'string') {
    return bruto.toUpperCase().replace(/_/g, ' — ');
  }

  return bruto;
}
