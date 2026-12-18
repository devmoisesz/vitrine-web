import type { Metadata } from "next";
import "@/styles/globals.css";
import { Providers } from "@/app/providers";
import { bodoniModa, inter, lato } from "@/app/fonts";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";

export const metadata: Metadata = {
  title: "Vitrine Web",
  description: "Uma vitrine online para sua loja divulgar produtos e receber clientes.",
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${bodoniModa.variable} ${inter.variable} ${lato.variable} font-sans antialiased pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0`}
      >
        <Providers>
          {children}
          <MobileBottomNav />
        </Providers>
      </body>
    </html>
  );
}
