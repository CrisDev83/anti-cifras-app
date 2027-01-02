import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const FALLBACK_PROGRESS = {
  xp: 250,
  streak: 0,
  hearts: 3,
  heartsMax: 3,
  currentWorld: "mundo1",
};

const TIMEZONE = "America/Sao_Paulo";

function obterDataLocalISO(data: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(data);
}

function diferencaEmDias(dataAnterior: Date, dataAtual: Date): number {
  const [anoA, mesA, diaA] = obterDataLocalISO(dataAnterior).split("-").map(Number);
  const [anoB, mesB, diaB] = obterDataLocalISO(dataAtual).split("-").map(Number);

  const utcA = Date.UTC(anoA, mesA - 1, diaA);
  const utcB = Date.UTC(anoB, mesB - 1, diaB);

  return Math.round((utcB - utcA) / (1000 * 60 * 60 * 24));
}

export async function GET() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return NextResponse.json(
      { authenticated: false, ...FALLBACK_PROGRESS },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  const progress = await prisma.userProgress.findUnique({
    where: { userId },
    select: {
      xp: true,
      streak: true,
      hearts: true,
      currentWorld: true,
      updatedAt: true,
    },
  });

  if (!progress) {
    return NextResponse.json(
      { authenticated: true, ...FALLBACK_PROGRESS },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  const diffDias = diferencaEmDias(progress.updatedAt, new Date());
  const streakAtivo = diffDias > 1 ? 0 : (progress.streak ?? 0);

  return NextResponse.json(
    {
      authenticated: true,
      xp: progress.xp ?? 250,
      streak: streakAtivo,
      hearts: Math.min(progress.hearts ?? 3, 3),
      heartsMax: 3,
      currentWorld: progress.currentWorld ?? "mundo1",
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const xpDelta = Number(body.xpDelta ?? 0);

  const atual = await prisma.userProgress.findUnique({
    where: { userId },
    select: {
      xp: true,
      streak: true,
      hearts: true,
      currentWorld: true,
      updatedAt: true,
    },
  });

  const agora = new Date();
  const novoXp = Math.max(0, (atual?.xp ?? 250) + xpDelta);

  let novoStreak = atual?.streak ?? 0;

  if (!atual || novoStreak <= 0) {
    novoStreak = 1;
  } else {
    const diffDias = diferencaEmDias(atual.updatedAt, agora);
    if (diffDias === 1) {
      novoStreak = novoStreak + 1;
    } else if (diffDias > 1) {
      novoStreak = 1;
    }
    // Se diffDias === 0 (mesmo dia), mantém o streak atual
  }

  const salvo = await prisma.userProgress.upsert({
    where: { userId },
    create: {
      userId,
      xp: novoXp,
      streak: novoStreak,
      hearts: 3,
      currentWorld: atual?.currentWorld ?? "mundo1",
    },
    update: {
      xp: novoXp,
      streak: novoStreak,
    },
    select: {
      xp: true,
      streak: true,
      hearts: true,
      currentWorld: true,
    },
  });

  return NextResponse.json(
    {
      authenticated: true,
      xp: salvo.xp ?? 250,
      streak: salvo.streak ?? 0,
      hearts: Math.min(salvo.hearts ?? 3, 3),
      heartsMax: 3,
      currentWorld: salvo.currentWorld ?? "mundo1",
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}