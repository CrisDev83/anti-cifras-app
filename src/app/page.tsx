import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { HomeClient } from "@/components/HomeClient";

async function HomeGuarded() {
  await connection();
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const usuario = session.user as { plan?: string; plano?: string };
  const planoSessao =
    usuario.plan === "pro" || usuario.plano === "pro" ? "pro" : "free";

  return <HomeClient planoSessao={planoSessao} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <HomeGuarded />
    </Suspense>
  );
}
