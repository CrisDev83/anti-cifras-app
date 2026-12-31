// src/lib/acesso.ts

export type ModoAcesso = 'gratuito' | 'pro';

export function noEhGratuito(mundoAtual: string, noId: string): boolean {
  const id = (noId || '').toLowerCase();

  // Mundo 1 e Mundo 2: tudo liberado no gratuito
  if (mundoAtual === 'mundo1' || mundoAtual === 'mundo2') {
    return true;
  }

  // Mundo 3: somente o nó Swing
  if (mundoAtual === 'mundo3') {
    return id.includes('swing');
  }

  // Mundo 4: somente o nó Intervalos (etapa 1 gratuita; trava de etapas faremos depois)
  if (mundoAtual === 'mundo4') {
    return id.includes('intervalo');
  }

  // Mundo 5: inteiro Pro
  return false;
}

export function podeAcessarNo(
  mundoAtual: string,
  noId: string,
  modo: ModoAcesso
): boolean {
  if (modo === 'pro') return true;
  return noEhGratuito(mundoAtual, noId);
}

export function podeAcessarEtapa(
  mundoAtual: string,
  noId: string,
  etapa: number,
  modo: ModoAcesso
): boolean {
  if (modo === 'pro') return true;

  const id = (noId || '').toLowerCase();

  // Mundo 4, nó Intervalos: somente a etapa 1 é gratuita
  if (mundoAtual === 'mundo4' && id.includes('intervalo')) {
    return etapa === 1;
  }

  return noEhGratuito(mundoAtual, noId);
}
