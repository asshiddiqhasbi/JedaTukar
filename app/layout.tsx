import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JedaTukar - Intervensi Cepat Berbasis Waktu & Aksi Mikro",
  description:
    "Bantu putus kebiasaan doom scrolling, game berlebih, pemicu PMO, dan menunda tugas dengan jeda terukur.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col selection:bg-teal-500/30 selection:text-teal-200">
        {children}
      </body>
    </html>
  );
}
