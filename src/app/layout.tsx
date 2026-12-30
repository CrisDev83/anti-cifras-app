import type { Metadata } from "next";
import "./globals.css";
import { BotaoWhatsAppPro } from "@/components/BotaoWhatsAppPro";

export const metadata: Metadata = {
  title: "Anti-Cifras - Terminal Sonoro & Treino Auditivo",
  description: "Duolingo para Percepção Musical e Treino Auditivo",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Temporário: quando o Auth.js estiver ligado, virá da sessão no servidor.
  // Por enquanto, pode testar trocando para "gratuito" ou "pro".
  const planoAtual: "gratuito" | "pro" | "admin" = "gratuito";

  return (
    <html lang="pt-BR" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Syne:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="bg-surface-container-lowest text-on-surface antialiased min-h-screen"
        suppressHydrationWarning
      >
        {children}

        <BotaoWhatsAppPro
          plano={planoAtual}
          numeroWhatsApp={process.env.NEXT_PUBLIC_WHATSAPP_SUPORTE}
        />
      </body>
    </html>
  );
}
