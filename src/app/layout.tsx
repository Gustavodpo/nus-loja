import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Fraunces, Geist, Geist_Mono } from "next/font/google";
import { CartDrawer } from "@/components/CartDrawer";
import { CartProvider } from "@/components/CartProvider";
import { RastreioOrigem } from "@/components/Rastreio";
import { getProductsCompra } from "@/lib/catalog";
import { env } from "@/lib/env";
import { toView } from "@/lib/pricing";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-bricolage" });
// Fonte de acento (itálicos): Fraunces, escolhida pelo Gusta em 14/12 no lugar da Instrument Serif.
const accent = Fraunces({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-accent" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

/** Recarrega o catálogo do Supabase a cada 5 min (ISR). */
export const revalidate = 60; // estoque atualizado a cada minuto

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: "NUS · Óculos de sol", template: "%s · NUS" },
  description: "Óculos de sol com propósito. Seja luz. Seja entrega. Seja NUS! Frete grátis pra todo o Brasil, Pix ou cartão.",
  openGraph: { type: "website", locale: "pt_BR", siteName: "NUS" },
};

export const viewport: Viewport = { themeColor: "#121212", viewportFit: "cover" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const catalog = (await getProductsCompra()).map(toView);
  return (
    <html lang="pt-BR" className={`${bricolage.variable} ${accent.variable} ${geist.variable} ${geistMono.variable}`}>
      <body>
        <CartProvider catalog={catalog}>
          {children}
          <CartDrawer />
          <RastreioOrigem />
        </CartProvider>
      </body>
    </html>
  );
}
