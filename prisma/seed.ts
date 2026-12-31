import "dotenv/config";
import { PrismaClient, Plan } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL não definida no ambiente.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const users = [
    {
      email: "aluno.free@teste.local",
      name: "Aluno Free",
      plan: Plan.free,
      progress: { xp: 120, streak: 2, hearts: 5, currentWorld: "mundo1" },
      exercises: [
        { world: "mundo1", exerciseId: "ex-1" },
        { world: "mundo1", exerciseId: "ex-2" },
      ],
    },
    {
      email: "aluno.pro@teste.local",
      name: "Aluno Pro",
      plan: Plan.pro,
      progress: { xp: 980, streak: 9, hearts: 5, currentWorld: "mundo3" },
      exercises: [
        { world: "mundo1", exerciseId: "ex-1" },
        { world: "mundo1", exerciseId: "ex-2" },
        { world: "mundo2", exerciseId: "ex-1" },
        { world: "mundo3", exerciseId: "ex-1" },
      ],
    },
  ];

  for (const item of users) {
    const user = await prisma.user.upsert({
      where: { email: item.email },
      update: { name: item.name, plan: item.plan },
      create: {
        email: item.email,
        name: item.name,
        plan: item.plan,
      },
    });

    await prisma.userProgress.upsert({
      where: { userId: user.id },
      update: item.progress,
      create: {
        userId: user.id,
        ...item.progress,
      },
    });

    for (const ex of item.exercises) {
      await prisma.completedExercise.upsert({
        where: {
          userId_world_exerciseId: {
            userId: user.id,
            world: ex.world,
            exerciseId: ex.exerciseId,
          },
        },
        update: {},
        create: {
          userId: user.id,
          world: ex.world,
          exerciseId: ex.exerciseId,
        },
      });
    }
  }

  console.log("Seed concluído com sucesso.");
}

main()
  .catch((err) => {
    console.error("Erro no seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
