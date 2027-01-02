import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const FALLBACK_PROGRESS = {
  xp: 0,
  streak: 0,
  hearts: 5,
  heartsMax: 5,
  currentWorld: "mundo1",
};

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
    },
  });

  if (!progress) {
    return NextResponse.json(
      { authenticated: true, ...FALLBACK_PROGRESS },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      xp: progress.xp ?? 0,
      streak: progress.streak ?? 0,
      hearts: progress.hearts ?? 5,
      heartsMax: 5,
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
    },
  });

  const novoXp = Math.max(0, (atual?.xp ?? 0) + xpDelta);

  const salvo = await prisma.userProgress.upsert({
    where: { userId },
    create: {
      userId,
      xp: novoXp,
      streak: atual?.streak ?? 0,
      hearts: 3,
      currentWorld: atual?.currentWorld ?? "mundo1",
    },
    update: {
      xp: novoXp,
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
      xp: salvo.xp ?? 0,
      streak: salvo.streak ?? 0,
      hearts: salvo.hearts ?? 3,
      heartsMax: 3,
      currentWorld: salvo.currentWorld ?? "mundo1",
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
