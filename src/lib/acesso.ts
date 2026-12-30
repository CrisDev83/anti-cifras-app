// src/lib/acesso.ts

export type ModoAcesso = 'gratuito' | 'pro' | 'admin';

export const CHAVE_MODO_TESTE = 'anticifras:modo_acesso_dev';

export function modoTesteHabilitado(): boolean {
  // Em desenvolvimento fica liberado; em produção só se você ligar explicitamente
  if (process.env.NODE_ENV !== 'production') return true;
  return process.env.NEXT_PUBLIC_MODO_DEV === 'true';
}

export function lerModoAcessoInicial(): ModoAcesso {
  if (typeof window === 'undefined') return 'gratuito';
  if (!modoTesteHabilitado()) return 'gratuito';

  const salvo = window.localStorage.getItem(CHAVE_MODO_TESTE);
  if (salvo === 'admin' || salvo === 'pro' || salvo === 'gratuito') {
    return salvo;
  }
  return 'gratuito';
}

export function salvarModoAcesso(modo: ModoAcesso): void {
  if (typeof window === 'undefined') return;
  if (!modoTesteHabilitado()) return;
  window.localStorage.setItem(CHAVE_MODO_TESTE, modo);
}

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
  if (modo === 'admin' || modo === 'pro') return true;
  return noEhGratuito(mundoAtual, noId);
}

export function podeAcessarEtapa(
  mundoAtual: string,
  noId: string,
  etapa: number,
  modo: ModoAcesso
): boolean {
  if (modo === 'admin' || modo === 'pro') return true;

  const id = (noId || '').toLowerCase();

  // Mundo 4, nó Intervalos: somente a etapa 1 é gratuita
  if (mundoAtual === 'mundo4' && id.includes('intervalo')) {
    return etapa === 1;
  }

  return noEhGratuito(mundoAtual, noId);
}
