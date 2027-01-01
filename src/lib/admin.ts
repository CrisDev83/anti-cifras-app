import { auth } from "@/auth";

function getAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS ?? "";
  return raw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return getAdminEmails().includes(email.trim().toLowerCase());
}

export async function requireAdmin() {
  const session = await auth();
  const email = session?.user?.email;

  if (!session?.user || !isAdminEmail(email)) {
    throw new Error("Acesso negado: permissão de administrador necessária.");
  }

  return session;
}
