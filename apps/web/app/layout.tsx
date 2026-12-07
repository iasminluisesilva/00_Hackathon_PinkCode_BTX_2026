import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Permanent_Marker } from "next/font/google";
import { Movimento } from "@/components/Movimento";
import { CapturaParceiro } from "@/components/Parceiro";
import { PreferenciasProvider } from "@/components/Preferencias";
import "./globals.css";

// Texto: Bricolage Grotesque (legível, com personalidade). Títulos: Permanent Marker (pincel, feito à mão).
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "latin-ext"],
});

const marker = Permanent_Marker({
  variable: "--font-marker",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Conectaê: reserve experiências com as mulheres de Salvador",
    template: "%s · Conectaê",
  },
  description:
    "Aulas de cozinha baiana, samba de roda, capoeira, tranças e turbantes com as mulheres negras que guardam a cultura de Salvador. Reserve e converse no seu idioma. Descubra a Bahia por quem faz a Bahia.",
};

export const viewport: Viewport = {
  themeColor: "#f4f1ec",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${bricolage.variable} ${marker.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-areia text-tinta">
        <PreferenciasProvider>
          <Movimento>{children}</Movimento>
        </PreferenciasProvider>
        {/* Link do QR de hotel, hostel ou Airbnb parceiro (?p=...), docs/PARCEIROS.md */}
        <CapturaParceiro />
      </body>
    </html>
  );
}
