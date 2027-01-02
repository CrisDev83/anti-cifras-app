"use server";

import { revalidatePath } from "next/cache";
import { Plan } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export async function toggleUserPlan(userId: string, nextPlan: Plan) {
  await requireAdmin();

  await prisma.user.update({
    where: { id: userId },
    data: { plan: nextPlan },
  });

  revalidatePath("/admin");
}

export async function resetUserProgress(userId: string) {
  await requireAdmin();

  await prisma.$transaction([
    prisma.completedExercise.deleteMany({ where: { userId } }),
    prisma.userProgress.updateMany({
      where: { userId },
      data: { xp: 250, streak: 0, hearts: 5, currentWorld: "mundo1" },
    }),
  ]);

  revalidatePath("/admin");
}
