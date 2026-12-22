import { obterRotuloAlvo } from '@/utils/ajudaMundo1';
import { getWorld2TargetLabel } from '@/utils/ajudaMundo2';

export function calcularRotuloAlvo(
  exercicio: any, 
  noAtivo: string, 
  etapaSelecionada: number, 
  eMundoDois: boolean
) {
  const bruto = eMundoDois 
    ? getWorld2TargetLabel(exercicio, noAtivo) 
    : obterRotuloAlvo(exercicio, noAtivo);

  if (noAtivo.toLowerCase().includes('dura') && etapaSelecionada === 3 && typeof bruto === 'string') {
    return bruto
      .toUpperCase()
      .replace(/_/g, ' — ');
  }
  
  return bruto;
}