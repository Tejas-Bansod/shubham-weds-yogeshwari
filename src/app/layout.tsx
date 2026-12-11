import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Noto_Sans_Devanagari,
  Plus_Jakarta_Sans,
  Rozha_One,
  Tiro_Devanagari_Marathi,
} from "next/font/google";
import "./globals.css";

const rozhaOne = Rozha_One({
  variable: "--font-rozha",
  subsets: ["devanagari", "latin"],
  weight: "400",
});

const tiroMarathi = Tiro_Devanagari_Marathi({
  variable: "--font-tiro-marathi",
  subsets: ["devanagari", "latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "शुभ विवाह • Shubham & Yogeshwari",
  description:
    "You are cordially invited to celebrate the auspicious wedding of Yogeshwari Ashok Bansod & Shubham Bhaurao Nanote on 27 January 2027.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${rozhaOne.variable} ${tiroMarathi.variable} ${cormorant.variable} ${jakarta.variable} ${notoDevanagari.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-background text-foreground font-sans"
      >
        {children}
      </body>
    </html>
  );
}
