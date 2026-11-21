import type { Metadata } from "next";
import {
  Finger_Paint,
  Geist,
  Geist_Mono,
  Montserrat,
  Montserrat_Alternates,
} from "next/font/google";
import { headers } from "next/headers";
import { Suspense } from "react";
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
  variable: "--font-montserrat-brand",
  subsets: ["latin"],
});

const montserratAlternates = Montserrat_Alternates({
  weight: ["400", "600", "700", "800"],
  variable: "--font-montserrat-alternates-brand",
  subsets: ["latin"],
});

const fingerPaint = Finger_Paint({
  weight: "400",
  variable: "--font-finger-paint-brand",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vlog IT",
  description: "IT Department contest 2026",
};

async function AuthenticatedHeader() {
  const isLoggedIn = (await headers()).get("x-is-authenticated") === "1";
  return <Header isLoggedIn={isLoggedIn} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${montserrat.variable} ${montserratAlternates.variable} ${fingerPaint.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense
          fallback={
            <div className="h-18.75 w-full rounded-b-[24px] bg-[#2B4ED6] md:h-25" />
          }
        >
          <AuthenticatedHeader />
        </Suspense>
        <GlobalBackground />
        {children}
      </body>
    </html>
  );
}
