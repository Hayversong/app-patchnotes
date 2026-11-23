import type { Metadata } from "next";
import localFont from "next/font/local";
import { headers } from "next/headers";
import "./globals.css";
import { AppProviders } from "@/providers/app-providers";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
// Pixelify Sans (SIL Open Font License): fonte de títulos e números, a cara de jogo do app.
const pixel = localFont({
  src: "./fonts/PixelifySans.woff2",
  variable: "--font-pixel",
  weight: "400 700",
  display: "swap",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Patchnotes",
  description: "Documente progresso, explore mecânicas e acompanhe as metas do seu jogo.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Ler os cabeçalhos torna a renderização dinâmica: cada resposta recebe o nonce novo da CSP (middleware.ts).
  // Páginas pré-renderizadas no build teriam scripts sem nonce, bloqueados pela política.
  await headers();
  return (
    <html lang="pt-BR" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${pixel.variable} antialiased`}
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
