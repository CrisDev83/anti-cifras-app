import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import {
  VIDAS_MAXIMAS_FREE,
  aplicarErroVida,
  avaliarEstadoVidas,
  type EstadoVidas,
  type TipoPlanoVidas,
} from '@/lib/vidas';

function resolverPlanoVidas(user: {
  plan: 'free' | 'pro';
  subscriptions: Array<{ status: string; currentPeriodEnd: Date | null }>;
}): TipoPlanoVidas {
  if (user.plan === 'pro') return 'pro';

  const agora = Date.now();
  const temAssinaturaValida = user.subscriptions.some((sub) => {
    const statusOk = sub.status === 'active' || sub.status === 'trialing';
    const periodoOk = !sub.currentPeriodEnd || sub.currentPeriodEnd.getTime() > agora;
    return statusOk && periodoOk;
  });

  return temAssinaturaValida ? 'pro' : 'free';
}

async function carregarEstadoVidasUsuario(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      plan: true,
      progress: {
        select: {
          hearts: true,
          blockedUntil: true,
        },
      },
      subscriptions: {
        where: { status: { in: ['active', 'trialing'] } },
        orderBy: { currentPeriodEnd: 'desc' },
        take: 1,
        select: { status: true, currentPeriodEnd: true },
      },
    },
  });

  if (!user) return null;

  const progress =
    user.progress ??
    (await prisma.userProgress.create({
      data: {
        userId: user.id,
        hearts: VIDAS_MAXIMAS_FREE,
      },
      select: { hearts: true, blockedUntil: true },
    }));

  const estado: EstadoVidas = {
    plano: resolverPlanoVidas(user),
    vidas: progress.hearts,
    bloqueadoAte: progress.blockedUntil ? progress.blockedUntil.toISOString() : null,
  };

  return { userId: user.id, estado };
}

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
  }

  const dados = await carregarEstadoVidasUsuario(userId);
  if (!dados) {
    return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
  }

  const agoraMs = Date.now();
  const avaliacao = avaliarEstadoVidas(dados.estado, agoraMs);

  if (!avaliacao.ilimitado && avaliacao.restaurouPorTempo) {
    await prisma.userProgress.update({
      where: { userId: dados.userId },
      data: {
        hearts: avaliacao.vidasAtualizadas,
        blockedUntil: null,
      },
    });
  }

  return NextResponse.json(avaliacao);
}

export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
  }

  let body: { action?: string } = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const action = body.action === 'error' ? 'error' : 'sync';

  const dados = await carregarEstadoVidasUsuario(userId);
  if (!dados) {
    return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
  }

  const agoraMs = Date.now();
  const resultado =
    action === 'error'
      ? aplicarErroVida(dados.estado, agoraMs)
      : avaliarEstadoVidas(dados.estado, agoraMs);

  if (!resultado.ilimitado) {
    const mudouVidas = resultado.vidasAtualizadas !== dados.estado.vidas;
    const mudouBloqueio = resultado.bloqueadoAteAtualizado !== dados.estado.bloqueadoAte;

    if (mudouVidas || mudouBloqueio || resultado.restaurouPorTempo) {
      await prisma.userProgress.update({
        where: { userId: dados.userId },
        data: {
          hearts: resultado.vidasAtualizadas,
          blockedUntil: resultado.bloqueadoAteAtualizado
            ? new Date(resultado.bloqueadoAteAtualizado)
            : null,
        },
      });
    }
  }

  return NextResponse.json(resultado);
}
