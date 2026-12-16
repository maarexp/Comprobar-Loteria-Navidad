import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const texto = Inter({ subsets: ["latin"], variable: "--fuente-texto", display: "swap" });
const titulos = Playfair_Display({
  subsets: ["latin"],
  variable: "--fuente-titulos",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lotería de Navidad · Comprueba tu décimo",
  description:
    "Comprueba tus décimos de la Lotería de Navidad al instante y sigue el sorteo en directo con avisos cuando te toque.",
  applicationName: "Lotería de Navidad",
  openGraph: {
    title: "Lotería de Navidad · Comprueba tu décimo",
    description: "Comprueba tus décimos y sigue el sorteo en directo.",
    locale: "es_ES",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050b1a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${texto.variable} ${titulos.variable}`}>
      <body>{children}</body>
    </html>
  );
}
