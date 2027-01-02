import { Plan } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export function isTesterEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const testers = new Set(
    (process.env.TESTER_EMAILS ?? "")
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean)
  );
  return testers.has(email.trim().toLowerCase());
}

export async function getUserPlanFromDb(userId: string): Promise<Plan> {
  const now = new Date();

  const [user, activeSubscription] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, plan: true },
    }),
    prisma.subscription.findFirst({
      where: {
        userId,
        status: { in: ["active", "trialing"] },
        OR: [{ currentPeriodEnd: null }, { currentPeriodEnd: { gt: now } }],
      },
      select: { id: true },
    }),
  ]);

  if (!user) return "free";
  if (isTesterEmail(user.email)) return "pro";
  if (activeSubscription) return "pro";
  return user.plan;
}

export async function isUserProFromDb(userId: string): Promise<boolean> {
  return (await getUserPlanFromDb(userId)) === "pro";
}
