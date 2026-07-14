import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const metadataBase = new URL(`${protocol}://${host}`);

  return {
    metadataBase,
    title: "SolFlow — Solana Para Akışı Radarı",
    description: "Solana tokenlerinde hacim, net para akışı ve likidite artışını canlı takip et. Düşük likiditeli ve şüpheli tokenleri otomatik filtrele.",
    openGraph: {
      title: "SolFlow — Para nereye akıyor?",
      description: "Solana hacim, net alış ve likidite radarını tek ekranda izle.",
      type: "website",
      locale: "tr_TR",
      images: [{ url: "/og.png", width: 1536, height: 1024, alt: "SolFlow Solana piyasa radarı" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "SolFlow — Solana Para Akışı Radarı",
      description: "Akışı gör. Gürültüyü filtrele.",
      images: ["/og.png"],
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
