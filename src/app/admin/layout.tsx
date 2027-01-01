import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin";

async function AdminGuard({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session?.user || !isAdminEmail(session.user.email)) {
    redirect("/");
  }

  return <>{children}</>;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <Suspense fallback={<div className="p-6 text-sm opacity-70">Verificando acesso...</div>}>
        <AdminGuard>{children}</AdminGuard>
      </Suspense>
    </div>
  );
}
