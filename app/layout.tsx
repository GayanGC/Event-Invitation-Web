import type { Metadata, Viewport } from "next";
import {
  Inter,
  Great_Vibes,
  Cormorant_Garamond,
  Noto_Serif_Sinhala,
  Noto_Serif_Tamil,
} from "next/font/google";
import "./globals.css";
import AuthProvider from "@/components/providers/AuthProvider";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-script",
});

const cormorant = Cormorant_Garamond({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-serif-editorial",
});

const notoSinhala = Noto_Serif_Sinhala({
  weight: ["400", "600", "700"],
  subsets: ["sinhala"],
  display: "swap",
  variable: "--font-sinhala",
});

const notoTamil = Noto_Serif_Tamil({
  weight: ["400", "600", "700"],
  subsets: ["tamil"],
  display: "swap",
  variable: "--font-tamil",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "EventFlow — Beautiful Digital Event Invitations",
  description:
    "Create stunning digital event invitations, manage RSVPs effortlessly, and delight your guests. The modern platform for event creators.",
  keywords: [
    "event invitations",
    "RSVP management",
    "digital invites",
    "event planning",
    "online invitations",
    "event management SaaS",
  ],
  authors: [{ name: "EventFlow" }],
  metadataBase: new URL("https://eventflow.app"),
  openGraph: {
    title: "EventFlow — Beautiful Digital Event Invitations",
    description:
      "Create stunning digital event invitations, manage RSVPs effortlessly, and delight your guests.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "EventFlow — Beautiful Digital Event Invitations",
    description:
      "Create stunning digital event invitations, manage RSVPs effortlessly, and delight your guests.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${greatVibes.variable} ${cormorant.variable} ${notoSinhala.variable} ${notoTamil.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-slate-950 text-white font-sans antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
