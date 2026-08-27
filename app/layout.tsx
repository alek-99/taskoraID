import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import InstallPWA from "@/components/InstallPWA"; 
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "Taskora - Kelola Tugas & Proyek Anda",
    template: "%s | Taskora",
  },
  description: "Taskora adalah web app pengelola tugas kuliah Anda dengan notifikasi realtime.",
  manifest: "/manifest.json",
  icons: {
    icon: "/images/logo.png",
    shortcut: "/images/logo.png",
    apple: "/images/logo.png", 
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Taskora",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "https://taskora.vercel.app", 
    title: "Taskora - Kelola Tugas & Proyek Anda",
    description: "Web App kelola tugas kuliah Anda dengan notifikasi realtime.",
    siteName: "Taskora",
  },
  twitter: {
    card: "summary_large_image",
    title: "Taskora - Kelola Tugas & Proyek Anda",
    description: "Web App kelola tugas kuliah Anda dengan notifikasi realtime.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
        <InstallPWA />
        {children}
      </body>
    </html>
  );
}