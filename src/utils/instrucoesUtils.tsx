// src/utils/instrucoesUtils.tsx
import React from 'react';
import { COMPASSO_LABELS } from '@/data/mundo3/compasso';

const ROTULO_PADRAO_TEMPO: Record<string, string> = {
  '1f-1fr': '1 TEMPO FORTE E 1 FRACO',
  '1f-2fr': '1 TEMPO FORTE E 2 FRACOS',
  '1f-3fr': '1 TEMPO FORTE E 3 FRACOS',
};

const ROTULO_PADRAO_SWING: Record<string, string> = {
  RETO: 'RETO',
  SWING: 'SWING',
};

export function obterInstrucaoDinamica(
  exercicioAtual: any,
  etapaSelecionada: number,
  noAtivo: string,
  rotuloAlvo: string,
  eMundoDois: boolean = false
) {
  const noLower = (noAtivo || '').toLowerCase();

  // Mundo 4: Intervalos (instrução simples, sem nomenclatura)
  if (noLower.includes('intervalo')) {
    return (
      <>
        Ouça a referência do intervalo acima. Qual dos sons abaixo parece o{' '}
        <span className="text-primary font-bold">início da referência</span>?
      </>
    );
  }

  // 0. Regras para o Mundo 3 (Pulsação, Compasso, Duração de Figuras, Grooves/Estilos)
  if (noLower.includes('pulsacao')) {
    if (etapaSelecionada === 1) {
      const pergunta =
        exercicioAtual?.pergunta === 'MAIS_LENTO'
          ? 'ANDAMENTO MAIS LENTO'
          : 'ANDAMENTO MAIS RÁPIDO';
      return (
        <>
          Ouça os dois trechos e identifique qual tem o{' '}
          <span className="text-primary font-bold">{pergunta}</span>.
        </>
      );
    }
    if (etapaSelecionada === 2) {
      return (
        <>
          Ouça os dois trechos e identifique qual deles traz a{' '}
          <span className="text-primary font-bold">MARCAÇÃO DA PULSAÇÃO APARENTE</span>.
        </>
      );
    }
    return <>Nenhum exercício configurado para esta etapa.</>;
  }

  if (noLower.includes('tempo')) {
    if (etapaSelecionada === 1) {
      const pulso = exercicioAtual?.target ?? rotuloAlvo;
      return (
        <>
          Ouça os dois sons. Qual deles tem o{' '}
          <span className="text-primary font-bold">TEMPO FORTE NO {pulso}</span>?
        </>
      );
    }
    if (etapaSelecionada === 2) {
      if (exercicioAtual?.correctAnswer === 'EQUAL') {
        return (
          <>
            Ouça os dois sons. Eles têm a{' '}
            <span className="text-primary font-bold">MESMA CONTAGEM DE FORTE E FRACOS</span>?
          </>
        );
      }
      const chaveAlvo = String(exercicioAtual?.target ?? rotuloAlvo);
      const alvoTexto = ROTULO_PADRAO_TEMPO[chaveAlvo] ?? chaveAlvo.toUpperCase();
      return (
        <>
          Ouça os dois sons. Qual deles tem{' '}
          <span className="text-primary font-bold">{alvoTexto}</span>?
        </>
      );
    }
    return <>Nenhum exercício configurado para esta etapa.</>;
  }

  if (noLower.includes('swing') || noLower.includes('straight')) {
    if (
      etapaSelecionada !== 1 &&
      etapaSelecionada !== 2 &&
      etapaSelecionada !== 3
    ) {
      return <>Nenhum exercício configurado para esta etapa.</>;
    }

    const contexto =
      etapaSelecionada === 1
        ? 'o chimbal nos dois trechos'
        : etapaSelecionada === 2
          ? 'os dois grooves de bateria'
          : 'os dois trechos musicais';

    const chaveAlvo = String(exercicioAtual?.target ?? rotuloAlvo ?? '')
      .trim()
      .toUpperCase();
    const feelTexto = ROTULO_PADRAO_SWING[chaveAlvo] ?? chaveAlvo;

    return (
      <>
        Ouça {contexto}. Qual deles tem a sensação{' '}
        <span className="text-primary font-bold">{feelTexto}</span>?
      </>
    );
  }

  if (noLower.includes('compasso')) {
    if (etapaSelecionada !== 1 && etapaSelecionada !== 2) {
      return <>Nenhum exercício configurado para esta etapa.</>;
    }

    if (exercicioAtual?.correctAnswer === 'EQUAL') {
      return (
        <>
          Ouça os dois trechos. Eles têm o{' '}
          <span className="text-primary font-bold">MESMO COMPASSO</span>?
        </>
      );
    }

    const contexto =
      etapaSelecionada === 1
        ? 'os dois trechos'
        : 'os dois grooves de bateria';

    const chaveAlvo = String(exercicioAtual?.target ?? rotuloAlvo ?? '')
      .trim()
      .toUpperCase();
    const formulaTexto =
      COMPASSO_LABELS[chaveAlvo as keyof typeof COMPASSO_LABELS] ?? chaveAlvo;

    return (
      <>
        Ouça {contexto}. Qual deles tem compasso{' '}
        <span className="text-primary font-bold">{formulaTexto.toUpperCase()}</span>?
      </>
    );
  }

  // 1. Instrução específica para a Etapa 3 de Altura (Mundo 1 / Geral)
  if (noLower.includes('altura') && etapaSelecionada === 3 && !eMundoDois) {
    const direcaoTexto =
      exercicioAtual?.alvo === 'AGUDA' || exercicioAtual?.alvo === 'ASCENDENTE'
        ? 'GRAVE -> AGUDO'
        : 'AGUDO -> GRAVE';

    return (
      <>
        Ouça os dois sons. Qual deles faz o movimento{' '}
        <span className="text-primary font-bold">{direcaoTexto}</span>?
      </>
    );
  }

  // 2. Instrução específica para a Etapa 3 de Duração (Sequência Rítmica)
  if (noLower.includes('dura') && etapaSelecionada === 3 && !eMundoDois) {
    return (
      <>
        Ouça os dois sons. Qual deles possui a sequência{' '}
        <span className="text-primary font-bold">{rotuloAlvo}</span>?
      </>
    );
  }

  // 3. Instrução específica para a Etapa 3 de Intensidade, Timbre e Densidade
  if (
    (noLower.includes('intensidade') ||
      noLower.includes('timbre') ||
      noLower.includes('densidade')) &&
    etapaSelecionada === 3 &&
    !eMundoDois
  ) {
    return (
      <>
        Ouça os dois sons. Qual deles corresponde a{' '}
        <span className="text-primary font-bold">{rotuloAlvo}</span>?
      </>
    );
  }

  // 4. Regras específicas para o Mundo 2
  if (eMundoDois) {
    switch (noLower) {
      case 'ritmo':
        if (etapaSelecionada === 2) {
          return (
            <>
              Ouça os dois sons. Qual deles representa o elemento{' '}
              <span className="text-primary font-bold">RITMO</span>?
            </>
          );
        }
        if (etapaSelecionada === 3) {
          return (
            <>
              Ouça os dois sons. Qual deles{' '}
              <span className="text-primary font-bold">NÃO TEM O PRINCIPAL ELEMENTO RÍTMICO</span>?
            </>
          );
        }
        return (
          <>
            Ouça os dois sons. Qual deles é um{' '}
            <span className="text-primary font-bold">SOM PERCUSSIVO</span>?
          </>
        );
      case 'melodia':
        if (etapaSelecionada === 2) {
          return (
            <>
              Ouça os dois sons. Qual deles representa o elemento{' '}
              <span className="text-primary font-bold">MELODIA</span>?
            </>
          );
        }
        if (etapaSelecionada === 3) {
          return (
            <>
              Ouça os dois sons. Qual deles{' '}
              <span className="text-primary font-bold">NÃO TEM O PRINCIPAL ELEMENTO MELÓDICO</span>?
            </>
          );
        }
        return (
          <>
            Ouça os dois sons. Qual deles é uma{' '}
            <span className="text-primary font-bold">NOTA SÓ</span>?
          </>
        );
      case 'harmonia':
        if (etapaSelecionada === 2) {
          return (
            <>
              Ouça os dois sons. Qual deles representa o elemento{' '}
              <span className="text-primary font-bold">HARMONIA</span>?
            </>
          );
        }
        if (etapaSelecionada === 3) {
          return (
            <>
              Ouça os dois sons. Qual deles{' '}
              <span className="text-primary font-bold">NÃO TEM O PRINCIPAL ELEMENTO HARMÔNICO</span>?
            </>
          );
        }
        return (
          <>
            Ouça os dois sons. Qual deles traz{' '}
            <span className="text-primary font-bold">VÁRIAS NOTAS JUNTAS</span>?
          </>
        );
      default:
        return <>Ouça os dois sons e escolha a resposta correta.</>;
    }
  }

  // 5. Regra geral para Altura, Duração e Intensidade nas etapas 2 ou 3
  if (
    (noLower.includes('altura') ||
      noLower.includes('dura') ||
      noLower.includes('intensidade')) &&
    (etapaSelecionada === 2 || etapaSelecionada === 3)
  ) {
    return (
      <>
        Ouça os dois sons. Qual deles possui o som mais{' '}
        <span className="text-primary font-bold">{rotuloAlvo}</span>?
      </>
    );
  }

  // 6. Fallback final / Instrução padrão
  return (
    <>
      Ouça os dois sons. Qual deles{' '}
      {noLower.includes('timbre') || noLower.includes('densidade')
        ? 'é o som'
        : 'possui o som mais'}{' '}
      <span className="text-primary font-bold">{rotuloAlvo}</span>?
    </>
  );
}
