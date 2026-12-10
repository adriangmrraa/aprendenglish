import type { Metadata, Viewport } from "next";
import { type ReactNode } from "react";
import { siteUrl } from "../lib/site";
import "./globals.css";
import "./share-card.css";
import "./fieldbook.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
  title: "Lapacho Lab · Formosa.dev",
  description: "Jugá, construí y aprendé a explicar agentes de IA en inglés y español. Un laboratorio de Formosa.dev.",
  icons: { icon: "/formosa.webp" },
};
export const viewport: Viewport = { themeColor: "#17122d", viewportFit: "cover" };

export default function RootLayout({children}: {children:ReactNode}) {
  return <html lang="es-AR" suppressHydrationWarning><body>{children}</body></html>;
}
