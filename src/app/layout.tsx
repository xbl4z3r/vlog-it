import type { Metadata } from "next";
import {
  Finger_Paint,
  Geist,
  Geist_Mono,
  Montserrat,
  Montserrat_Alternates,
} from "next/font/google";
import "./globals.css";
import Header from "@/components/header";
import GlobalBackground from "@/components/background";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const montserrat = Montserrat({
  weight: "400",
  variable: "--font-montserrat",
  subsets: ["latin"],
});

const montserratAlternates = Montserrat_Alternates({
  weight: "400",
  variable: "--font-montserrat-alternates",
  subsets: ["latin"],
});

const fingerPaint = Finger_Paint({
  weight: "400",
  variable: "--font-montserrat",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vlog IT",
  description: "IT Department contest 2026",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${montserrat} ${montserratAlternates.variable} ${fingerPaint} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Header />
        <GlobalBackground />
        {children}
      </body>
    </html>
  );
}
