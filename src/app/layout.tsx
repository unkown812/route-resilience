import type { Metadata } from "next";
import { Fira_Sans, Fira_Code } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import StatusBar from "@/components/layout/StatusBar";

const firaSans = Fira_Sans({
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-fira-sans",
  subsets: ["latin"],
});

const firaCode = Fira_Code({
  weight: ["400", "500", "600"],
  variable: "--font-fira-code",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Route Resilience | Geospatial Operations",
  description:
    "Road network extraction, topology healing, and disaster resilience analysis for urban infrastructure.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body
        className={`${firaSans.variable} ${firaCode.variable} flex h-full flex-col bg-background font-sans text-foreground antialiased`}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:text-[13px] focus:font-medium focus:text-foreground focus:shadow-lg"
        >
          Skip to content
        </a>

        <Navbar />

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
          <Sidebar />
          <main id="main" className="min-w-0 flex-1 overflow-y-auto">
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-5 sm:px-6 lg:px-8">
              {children}
            </div>
          </main>
        </div>

        <StatusBar />
      </body>
    </html>
  );
}
