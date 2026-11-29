import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { getSiteUrl } from "@/lib/constants";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bdca-sans",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-bdca-mono",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "BDCA Core — Direktori Anggota Inti",
    template: "%s | BDCA Core",
  },
  description:
    "Direktori resmi dan profil digital anggota inti Bina Darma Cyber Army (BDCA).",
  icons: {
    icon: "/logo-mark.jpg",
    apple: "/logo-mark.jpg",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "BDCA Core",
    title: "BDCA Core — Direktori Anggota Inti",
    description:
      "Direktori resmi dan profil digital anggota inti Bina Darma Cyber Army (BDCA).",
    images: [
      {
        url: "/logo-full.jpg",
        alt: "Bina Darma Cyber Army",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7faff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabaseOrigin = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();

  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
    >
      <head>
        {supabaseOrigin ? (
          <link rel="preconnect" href={supabaseOrigin} crossOrigin="anonymous" />
        ) : null}
      </head>
      <body className="bg-canvas text-ink antialiased">{children}</body>
    </html>
  );
}
