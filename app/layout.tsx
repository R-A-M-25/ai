import "./globals.css";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

// ⛔ DO NOT import client components directly.
// Instead import them inside a wrapper.
import SidebarWrapper from "./components/SidebarWrapper";
import ReminderEngineWrapper from "./components/ReminderEngineWrapper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Anjali AI",
  description: "Your personal AI assistant",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex bg-gray-950 text-white`}
      >
        {/* Client-only components wrapped safely */}
        <ReminderEngineWrapper />
        <SidebarWrapper />

        {/* Main page content */}
        <main className="flex-1 min-h-screen">{children}</main>
      </body>
    </html>
  );
}
